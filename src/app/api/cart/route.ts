import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCartSummary, resolveCart } from "@/lib/cart";

export async function GET() {
  try {
    const summary = await getCartSummary();
    return NextResponse.json(summary);
  } catch (err) {
    console.error("GET /api/cart error:", err);
    return NextResponse.json({ error: "Failed to load bag" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const productId = String(body.productId || "");
    const variantId = body.variantId ? String(body.variantId) : null;
    const quantity = Math.max(1, Math.min(20, Number(body.quantity || 1)));

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { variants: true },
    });
    if (!product || !product.isActive) {
      return NextResponse.json({ error: "Product is unavailable" }, { status: 404 });
    }

    let availableStock = product.stock;
    if (variantId) {
      const variant = product.variants.find((v) => v.id === variantId && v.isActive);
      if (!variant) {
        return NextResponse.json({ error: "Selected variant is unavailable" }, { status: 400 });
      }
      availableStock = variant.stock;
    }

    if (availableStock <= 0) {
      return NextResponse.json({ error: "This item is currently out of stock" }, { status: 400 });
    }

    const cart = await resolveCart(true);
    if (!cart) {
      return NextResponse.json({ error: "Could not initialize cart" }, { status: 500 });
    }

    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
        variantId,
      },
    });

    const targetQty = (existingItem?.quantity || 0) + quantity;
    if (targetQty > availableStock) {
      return NextResponse.json(
        { error: `Only ${availableStock} unit(s) available in stock` },
        { status: 400 }
      );
    }

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: targetQty },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          variantId,
          quantity,
        },
      });
    }

    const summary = await getCartSummary();
    return NextResponse.json(summary);
  } catch (err) {
    console.error("POST /api/cart error:", err);
    return NextResponse.json({ error: "Failed to add item to bag" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const itemId = String(body.itemId || "");
    const quantity = Number(body.quantity);

    if (!itemId || Number.isNaN(quantity)) {
      return NextResponse.json({ error: "Valid itemId and quantity required" }, { status: 400 });
    }

    const cart = await resolveCart(false);
    if (!cart) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    const item = await prisma.cartItem.findFirst({
      where: { id: itemId, cartId: cart.id },
      include: { product: true, variant: true },
    });
    if (!item) {
      return NextResponse.json({ error: "Bag item not found" }, { status: 404 });
    }

    if (quantity <= 0) {
      await prisma.cartItem.delete({ where: { id: item.id } });
    } else {
      const maxStock = item.variant ? item.variant.stock : item.product.stock;
      if (quantity > maxStock) {
        return NextResponse.json(
          { error: `Only ${maxStock} unit(s) available in stock` },
          { status: 400 }
        );
      }
      await prisma.cartItem.update({
        where: { id: item.id },
        data: { quantity },
      });
    }

    const summary = await getCartSummary();
    return NextResponse.json(summary);
  } catch (err) {
    console.error("PATCH /api/cart error:", err);
    return NextResponse.json({ error: "Failed to update bag" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const itemId = searchParams.get("itemId");

    const cart = await resolveCart(false);
    if (!cart) {
      return NextResponse.json(await getCartSummary());
    }

    if (itemId) {
      await prisma.cartItem.deleteMany({
        where: { id: itemId, cartId: cart.id },
      });
    } else {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }

    return NextResponse.json(await getCartSummary());
  } catch (err) {
    console.error("DELETE /api/cart error:", err);
    return NextResponse.json({ error: "Failed to remove item" }, { status: 500 });
  }
}
