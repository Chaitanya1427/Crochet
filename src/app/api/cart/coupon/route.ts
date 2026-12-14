import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeCouponDiscount, getCartSummary, resolveCart } from "@/lib/cart";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body.code || "").trim().toUpperCase();
    if (!code) {
      return NextResponse.json({ error: "Please enter a coupon code." }, { status: 400 });
    }

    const cart = await resolveCart(true);
    if (!cart) {
      return NextResponse.json({ error: "Cart unavailable" }, { status: 400 });
    }

    const currentSummary = await getCartSummary();
    const result = await computeCouponDiscount(code, currentSummary.subtotal);
    if (!result.valid) {
      return NextResponse.json({ error: result.error || "Invalid coupon code" }, { status: 400 });
    }

    await prisma.cart.update({
      where: { id: cart.id },
      data: { couponCode: code },
    });

    const updated = await getCartSummary();
    return NextResponse.json(updated);
  } catch (err) {
    console.error("POST /api/cart/coupon error:", err);
    return NextResponse.json({ error: "Failed to apply coupon" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const cart = await resolveCart(false);
    if (cart) {
      await prisma.cart.update({
        where: { id: cart.id },
        data: { couponCode: null },
      });
    }
    return NextResponse.json(await getCartSummary());
  } catch (err) {
    console.error("DELETE /api/cart/coupon error:", err);
    return NextResponse.json({ error: "Failed to remove coupon" }, { status: 500 });
  }
}
