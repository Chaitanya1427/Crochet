import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const nextStatus = body.status ? String(body.status) : existing.status;

    // Restock items if cancelling an active order for the first time
    if (nextStatus === "CANCELLED" && existing.status !== "CANCELLED") {
      await prisma.$transaction(async (tx) => {
        for (const item of existing.items) {
          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
          } else {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }
      });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: String(body.status) } : {}),
        ...(body.paymentStatus !== undefined ? { paymentStatus: String(body.paymentStatus) } : {}),
        ...(body.trackingNumber !== undefined ? { trackingNumber: body.trackingNumber || null } : {}),
        ...(body.trackingCarrier !== undefined ? { trackingCarrier: body.trackingCarrier || null } : {}),
        ...(body.trackingUrl !== undefined ? { trackingUrl: body.trackingUrl || null } : {}),
        ...(body.notes !== undefined ? { notes: body.notes || null } : {}),
      },
      include: { items: true, payments: true },
    });

    if (body.paymentStatus === "REFUNDED") {
      await prisma.payment.updateMany({
        where: { orderId: id },
        data: { status: "REFUNDED" },
      });
    }

    return NextResponse.json({ order: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("PATCH /api/admin/orders/[id] error:", err);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
