import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { computeCouponDiscount, getCartSummary, resolveCart } from "@/lib/cart";
import { createRazorpayOrder, getRazorpayPublicKey, isRazorpayConfigured } from "@/lib/razorpay";

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required"),
  customerEmail: z.string().trim().email("Valid email is required").toLowerCase(),
  customerPhone: z.string().trim().min(10, "Valid 10-digit mobile number is required"),
  shippingLine1: z.string().trim().min(4, "Complete delivery address is required"),
  shippingLine2: z.string().trim().optional(),
  shippingCity: z.string().trim().min(2, "City is required"),
  shippingState: z.string().trim().min(2, "State is required"),
  shippingPincode: z.string().trim().regex(/^[1-9][0-9]{5}$/, "Valid 6-digit Indian PIN code required"),
  paymentMethod: z.enum(["RAZORPAY", "UPI", "CARD", "NETBANKING", "COD"]),
  notes: z.string().trim().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please complete all required checkout fields." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const user = await getCurrentUser();
    const cartSummary = await getCartSummary();
    const cart = await resolveCart(false);

    if (!cart || cartSummary.items.length === 0) {
      return NextResponse.json({ error: "Your shopping bag is empty." }, { status: 400 });
    }

    const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
    const codEnabled = settings?.codEnabled ?? true;
    const codFee = settings?.codFee ?? 49;

    if (data.paymentMethod === "COD" && !codEnabled) {
      return NextResponse.json({ error: "Cash on Delivery is currently disabled." }, { status: 400 });
    }

    const isCod = data.paymentMethod === "COD";
    const extraCodFee = isCod ? codFee : 0;

    // Validate live stock & compute authoritative order amounts inside transaction
    const result = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const lineItems: Array<{
        productId: string;
        variantId: string | null;
        productTitle: string;
        variantName: string | null;
        productImage: string;
        unitPrice: number;
        quantity: number;
        lineTotal: number;
      }> = [];

      for (const item of cartSummary.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: {
            images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
            variants: true,
          },
        });
        if (!product || !product.isActive) {
          throw new Error(`${item.title} is no longer available.`);
        }

        if (item.variantId) {
          const variant = product.variants.find((v) => v.id === item.variantId);
          if (!variant || !variant.isActive || variant.stock < item.quantity) {
            throw new Error(`Insufficient stock for ${product.title} (${item.variantName}).`);
          }
          await tx.productVariant.update({
            where: { id: variant.id },
            data: { stock: { decrement: item.quantity } },
          });
          const unitPrice = product.price + variant.priceDelta;
          const lineTotal = unitPrice * item.quantity;
          subtotal += lineTotal;
          lineItems.push({
            productId: product.id,
            variantId: variant.id,
            productTitle: product.title,
            variantName: variant.name,
            productImage: product.images[0]?.url || "/images/categories/crochet-jewelry.jpg",
            unitPrice,
            quantity: item.quantity,
            lineTotal,
          });
        } else {
          if (product.stock < item.quantity) {
            throw new Error(`Insufficient stock for ${product.title}.`);
          }
          await tx.product.update({
            where: { id: product.id },
            data: { stock: { decrement: item.quantity } },
          });
          const unitPrice = product.price;
          const lineTotal = unitPrice * item.quantity;
          subtotal += lineTotal;
          lineItems.push({
            productId: product.id,
            variantId: null,
            productTitle: product.title,
            variantName: null,
            productImage: product.images[0]?.url || "/images/categories/crochet-jewelry.jpg",
            unitPrice,
            quantity: item.quantity,
            lineTotal,
          });
        }
      }

      const couponCheck = await computeCouponDiscount(cart.couponCode, subtotal);
      const discountAmount = couponCheck.valid ? couponCheck.discount : 0;
      const discountedSubtotal = Math.max(0, subtotal - discountAmount);
      const freeThreshold = settings?.freeShippingThreshold ?? 1499;
      const flatRate = settings?.shippingFlatRate ?? 99;
      const shippingCharge = (discountedSubtotal >= freeThreshold ? 0 : flatRate) + extraCodFee;
      const totalAmount = discountedSubtotal + shippingCharge;

      if (couponCheck.valid && couponCheck.coupon) {
        await tx.coupon.update({
          where: { id: couponCheck.coupon.id },
          data: { usedCount: { increment: 1 } },
        });
      }

      const orderCount = await tx.order.count();
      const orderNumber = `CBP-${new Date().getFullYear()}-${String(orderCount + 1001)}`;

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: user?.id ?? null,
          customerName: data.customerName,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone,
          shippingLine1: data.shippingLine1,
          shippingLine2: data.shippingLine2 || null,
          shippingCity: data.shippingCity,
          shippingState: data.shippingState,
          shippingPincode: data.shippingPincode,
          subtotal,
          discountAmount,
          shippingCharge,
          totalAmount,
          couponCode: couponCheck.valid ? couponCheck.coupon?.code ?? null : null,
          status: isCod ? "CONFIRMED" : "PENDING",
          paymentMethod: data.paymentMethod,
          paymentStatus: "PENDING",
          notes: data.notes || null,
          items: {
            create: lineItems,
          },
        },
        include: { items: true },
      });

      if (isCod) {
        await tx.payment.create({
          data: {
            orderId: order.id,
            provider: "COD",
            amount: totalAmount,
            currency: "INR",
            status: "PENDING",
          },
        });
        await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        await tx.cart.update({ where: { id: cart.id }, data: { couponCode: null } });
      }

      return order;
    });

    if (isCod) {
      return NextResponse.json({
        order: result,
        paymentMode: "COD",
      });
    }

    // Online payment via Razorpay (or simulation mode when keys are unconfigured)
    const rzpOrder = await createRazorpayOrder(result.totalAmount, result.orderNumber);

    await prisma.payment.create({
      data: {
        orderId: result.id,
        provider: "RAZORPAY",
        razorpayOrderId: rzpOrder.id,
        amount: result.totalAmount,
        currency: "INR",
        status: "PENDING",
      },
    });

    return NextResponse.json({
      order: result,
      paymentMode: rzpOrder.configured ? "RAZORPAY_LIVE" : "RAZORPAY_SANDBOX_SIMULATION",
      razorpay: {
        keyId: getRazorpayPublicKey(),
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        configured: isRazorpayConfigured(),
      },
    });
  } catch (err) {
    console.error("POST /api/checkout error:", err);
    const message = err instanceof Error ? err.message : "Checkout failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
