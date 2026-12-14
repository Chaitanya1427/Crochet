import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolveCart } from "@/lib/cart";
import { isRazorpayConfigured, verifyRazorpayPaymentSignature } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      orderId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      simulateAction,
    } = body;

    if (!orderId) {
      return NextResponse.json({ error: "Order ID is required" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: String(orderId) },
      include: { payments: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Real Razorpay cryptographic verification when keys are configured
    if (isRazorpayConfigured()) {
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return NextResponse.json(
          { error: "Missing Razorpay payment signature fields" },
          { status: 400 }
        );
      }

      const valid = verifyRazorpayPaymentSignature(
        String(razorpayOrderId),
        String(razorpayPaymentId),
        String(razorpaySignature)
      );

      if (!valid) {
        await prisma.payment.updateMany({
          where: { orderId: order.id, razorpayOrderId: String(razorpayOrderId) },
          data: { status: "FAILED" },
        });
        await prisma.order.update({
          where: { id: order.id },
          data: { paymentStatus: "FAILED" },
        });
        return NextResponse.json({ error: "Invalid payment signature" }, { status: 400 });
      }

      await prisma.$transaction(async (tx) => {
        await tx.payment.updateMany({
          where: { orderId: order.id },
          data: {
            razorpayOrderId: String(razorpayOrderId),
            razorpayPaymentId: String(razorpayPaymentId),
            razorpaySignature: String(razorpaySignature),
            status: "CAPTURED",
          },
        });
        await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "PAID",
            status: "CONFIRMED",
          },
        });
      });
    } else {
      // Explicit Test Simulation Mode (when RAZORPAY_KEY_ID/SECRET are not configured)
      if (simulateAction === "fail") {
        await prisma.payment.updateMany({
          where: { orderId: order.id },
          data: { status: "FAILED" },
        });
        await prisma.order.update({
          where: { id: order.id },
          data: { paymentStatus: "FAILED" },
        });
        return NextResponse.json(
          { error: "Simulated payment was declined." },
          { status: 400 }
        );
      }

      const simPayId = `sim_pay_${Date.now()}`;
      await prisma.$transaction(async (tx) => {
        await tx.payment.updateMany({
          where: { orderId: order.id },
          data: {
            razorpayPaymentId: simPayId,
            status: "CAPTURED",
            rawPayload: JSON.stringify({
              mode: "TEST_SIMULATION",
              note: "Razorpay keys not configured; verified via test checkout flow",
            }),
          },
        });
        await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "PAID",
            status: "CONFIRMED",
          },
        });
      });
    }

    // Clear customer cart after confirmed payment
    const cart = await resolveCart(false);
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
      await prisma.cart.update({ where: { id: cart.id }, data: { couponCode: null } });
    }

    const updatedOrder = await prisma.order.findUnique({
      where: { id: order.id },
      include: { items: true, payments: true },
    });

    return NextResponse.json({ verified: true, order: updatedOrder });
  } catch (err) {
    console.error("POST /api/payments/verify error:", err);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 });
  }
}
