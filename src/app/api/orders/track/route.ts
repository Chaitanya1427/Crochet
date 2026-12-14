import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get("orderNumber")?.trim().toUpperCase();
    const contact = searchParams.get("contact")?.trim().toLowerCase();

    if (!orderNumber || !contact) {
      return NextResponse.json(
        { error: "Please enter both your Order ID and email address or phone number." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: {
        items: true,
        payments: {
          select: { provider: true, status: true, amount: true, createdAt: true },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found. Please check your Order Number." }, { status: 404 });
    }

    const emailMatch = order.customerEmail.toLowerCase() === contact;
    const phoneDigits = order.customerPhone.replace(/\D/g, "");
    const contactDigits = contact.replace(/\D/g, "");
    const phoneMatch = Boolean(contactDigits) && phoneDigits.endsWith(contactDigits.slice(-10));

    if (!emailMatch && !phoneMatch) {
      return NextResponse.json(
        { error: "Order details do not match the provided email or mobile number." },
        { status: 403 }
      );
    }

    return NextResponse.json({ order });
  } catch (err) {
    console.error("GET /api/orders/track error:", err);
    return NextResponse.json({ error: "Unable to track order" }, { status: 500 });
  }
}
