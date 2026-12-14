import { prisma } from "./prisma";
import { getCartSessionToken, getOrCreateCartSessionToken, getSession } from "./auth";

export interface EnrichedCartItem {
  id: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  title: string;
  slug: string;
  categorySlug: string;
  categoryName: string;
  image: string;
  variantName: string | null;
  colorName: string | null;
  unitPrice: number;
  originalPrice: number | null;
  lineTotal: number;
  maxStock: number;
}

export interface CartSummary {
  cartId: string | null;
  items: EnrichedCartItem[];
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  shippingCharge: number;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
  total: number;
  couponCode: string | null;
  couponDescription: string | null;
  couponError: string | null;
}

export async function getSiteSettings() {
  let settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
  if (!settings) {
    settings = await prisma.siteSetting.create({
      data: { id: "default" },
    });
  }
  return settings;
}

export async function resolveCart(createIfMissing = false) {
  const session = await getSession();
  if (session?.userId) {
    let userCart = await prisma.cart.findUnique({
      where: { userId: session.userId },
    });
    if (!userCart && createIfMissing) {
      userCart = await prisma.cart.create({ data: { userId: session.userId } });
    }
    return userCart;
  }

  const sid = createIfMissing ? await getOrCreateCartSessionToken() : await getCartSessionToken();
  if (!sid) return null;

  let guestCart = await prisma.cart.findUnique({ where: { sessionToken: sid } });
  if (!guestCart && createIfMissing) {
    guestCart = await prisma.cart.create({ data: { sessionToken: sid } });
  }
  return guestCart;
}

export async function mergeGuestCartIntoUserCart(userId: string) {
  const sid = await getCartSessionToken();
  if (!sid) return;

  const guestCart = await prisma.cart.findUnique({
    where: { sessionToken: sid },
    include: { items: true },
  });
  if (!guestCart || guestCart.items.length === 0) return;

  let userCart = await prisma.cart.findUnique({
    where: { userId },
    include: { items: true },
  });

  if (!userCart) {
    await prisma.cart.update({
      where: { id: guestCart.id },
      data: { userId, sessionToken: null },
    });
    return;
  }

  for (const gItem of guestCart.items) {
    const existing = userCart.items.find(
      (i) => i.productId === gItem.productId && i.variantId === gItem.variantId
    );
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + gItem.quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: userCart.id,
          productId: gItem.productId,
          variantId: gItem.variantId,
          quantity: gItem.quantity,
        },
      });
    }
  }

  if (guestCart.couponCode && !userCart.couponCode) {
    await prisma.cart.update({
      where: { id: userCart.id },
      data: { couponCode: guestCart.couponCode },
    });
  }

  await prisma.cart.delete({ where: { id: guestCart.id } });
}

export async function computeCouponDiscount(code: string | null | undefined, subtotal: number) {
  if (!code) {
    return { valid: false, discount: 0, coupon: null, error: null as string | null };
  }
  const normalized = code.trim().toUpperCase();
  const coupon = await prisma.coupon.findUnique({ where: { code: normalized } });

  if (!coupon || !coupon.isActive) {
    return { valid: false, discount: 0, coupon: null, error: "Coupon code is invalid or inactive." };
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return { valid: false, discount: 0, coupon: null, error: "This coupon has expired." };
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, discount: 0, coupon: null, error: "This coupon has reached its usage limit." };
  }
  if (subtotal < coupon.minOrderValue) {
    return {
      valid: false,
      discount: 0,
      coupon: null,
      error: `Minimum order value of ₹${coupon.minOrderValue} required for ${coupon.code}.`,
    };
  }

  let discount =
    coupon.discountType === "PERCENTAGE"
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : coupon.discountValue;

  if (coupon.maxDiscount !== null && discount > coupon.maxDiscount) {
    discount = coupon.maxDiscount;
  }
  if (discount > subtotal) {
    discount = subtotal;
  }

  return { valid: true, discount, coupon, error: null as string | null };
}

export async function getCartSummary(): Promise<CartSummary> {
  const settings = await getSiteSettings();
  const cart = await resolveCart(false);

  if (!cart) {
    return {
      cartId: null,
      items: [],
      itemCount: 0,
      subtotal: 0,
      discountAmount: 0,
      shippingCharge: 0,
      freeShippingThreshold: settings.freeShippingThreshold,
      amountToFreeShipping: settings.freeShippingThreshold,
      total: 0,
      couponCode: null,
      couponDescription: null,
      couponError: null,
    };
  }

  const dbItems = await prisma.cartItem.findMany({
    where: { cartId: cart.id },
    include: {
      product: {
        include: {
          images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
          category: true,
        },
      },
      variant: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const items: EnrichedCartItem[] = [];
  for (const item of dbItems) {
    if (!item.product.isActive) continue;
    const unitPrice = item.product.price + (item.variant?.priceDelta ?? 0);
    const originalPrice = item.product.originalPrice
      ? item.product.originalPrice + (item.variant?.priceDelta ?? 0)
      : null;
    const maxStock = item.variant ? item.variant.stock : item.product.stock;

    items.push({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      title: item.product.title,
      slug: item.product.slug,
      categorySlug: item.product.category.slug,
      categoryName: item.product.category.name,
      image: item.product.images[0]?.url || "/images/categories/crochet-jewelry.png",
      variantName: item.variant?.name ?? null,
      colorName: item.variant?.colorName ?? null,
      unitPrice,
      originalPrice,
      lineTotal: unitPrice * item.quantity,
      maxStock,
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const couponResult = await computeCouponDiscount(cart.couponCode, subtotal);
  const discountAmount = couponResult.valid ? couponResult.discount : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);

  const shippingCharge =
    items.length === 0
      ? 0
      : discountedSubtotal >= settings.freeShippingThreshold
      ? 0
      : settings.shippingFlatRate;

  const amountToFreeShipping = Math.max(0, settings.freeShippingThreshold - discountedSubtotal);

  return {
    cartId: cart.id,
    items,
    itemCount,
    subtotal,
    discountAmount,
    shippingCharge,
    freeShippingThreshold: settings.freeShippingThreshold,
    amountToFreeShipping,
    total: discountedSubtotal + shippingCharge,
    couponCode: couponResult.valid ? couponResult.coupon?.code ?? null : cart.couponCode,
    couponDescription: couponResult.valid ? couponResult.coupon?.description ?? null : null,
    couponError: cart.couponCode && !couponResult.valid ? couponResult.error : null,
  };
}
