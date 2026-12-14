import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get("x-razorpay-signature") || "";

    if (!process.env.RAZORPAY_WEBHOOK_SECRET) {
      return NextResponse.json(
        { error: "Webhook secret not configured" },
        { status: 503 }
      );
    }

    const valid = verifyRazorpayWebhookSignature(rawBody, signature);
    if (!valid) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }

    const event = JSON.parse(rawBody);
    const eventType = event.event;
    const entity = event.payload?.payment?.entity;

    if (entity?.order_id) {
      const payment = await prisma.payment.findFirst({
        where: { razorpayOrderId: entity.order_id },
      });

      if (payment) {
        if (eventType === "payment.captured") {
          await prisma.$transaction([
            prisma.payment.update({
              where: { id: payment.id },
              data: {
                razorpayPaymentId: entity.id,
                status: "CAPTURED",
                rawPayload: rawBody,
              },
            }),
            prisma.order.update({
              where: { id: payment.orderId },
              data: { paymentStatus: "PAID", status: "CONFIRMED" },
            }),
          ]);
        } else if (eventType === "payment.failed") {
          await prisma.$transaction([
            prisma.payment.update({
              where: { id: payment.id },
              data: {
                razorpayPaymentId: entity.id,
                status: "FAILED",
                rawPayload: rawBody,
              },
            }),
            prisma.order.update({
              where: { id: payment.orderId },
              data: { paymentStatus: "FAILED" },
            }),
          ]);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Razorpay webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
