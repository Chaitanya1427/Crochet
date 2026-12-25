import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    const [customers, messages, subscribers] = await Promise.all([
      prisma.user.findMany({
        where: { role: "CUSTOMER" },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          createdAt: true,
          addresses: {
            select: {
              id: true,
              label: true,
              fullName: true,
              phone: true,
              line1: true,
              city: true,
              state: true,
              pincode: true,
              isDefault: true,
            },
          },
          orders: {
            select: {
              id: true,
              orderNumber: true,
              totalAmount: true,
              status: true,
              paymentStatus: true,
              createdAt: true,
            },
            orderBy: { createdAt: "desc" },
          },
        },
      }),
      prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.newsletterSubscriber.findMany({
        orderBy: { createdAt: "desc" },
        take: 500,
      }),
    ]);

    return NextResponse.json({ customers, messages, subscribers });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load customers" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const type = String(body.type || "message");
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    if (type === "subscriber") {
      const subscriber = await prisma.newsletterSubscriber.update({
        where: { id },
        data: { isActive: Boolean(body.isActive) },
      });
      return NextResponse.json({ subscriber });
    }

    const message = await prisma.contactMessage.update({
      where: { id },
      data: { status: String(body.status || "READ") },
    });
    return NextResponse.json({ message });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update record" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const type = searchParams.get("type") || "message";
    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    if (type === "subscriber") {
      await prisma.newsletterSubscriber.delete({ where: { id } });
    } else {
      await prisma.contactMessage.delete({ where: { id } });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to delete record" }, { status: 500 });
  }
}
