import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2, "Review title is required"),
  comment: z.string().trim().min(5, "Please share a few words about your experience"),
  authorName: z.string().trim().min(2).optional(),
  authorEmail: z.string().trim().email().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const parsed = reviewSchema.safeParse({
      ...body,
      rating: Number(body.rating),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review submission" },
        { status: 400 }
      );
    }

    const { productId, rating, title, comment, authorName, authorEmail } = parsed.data;
    const finalName = user?.name || authorName;
    if (!finalName) {
      return NextResponse.json({ error: "Your name is required" }, { status: 400 });
    }

    let isVerifiedPurchase = false;
    if (user) {
      const orderMatch = await prisma.order.findFirst({
        where: {
          userId: user.id,
          status: { in: ["CONFIRMED", "SHIPPED", "DELIVERED"] },
          items: { some: { productId } },
        },
      });
      isVerifiedPurchase = Boolean(orderMatch);
    }

    const review = await prisma.review.create({
      data: {
        productId,
        userId: user?.id ?? null,
        authorName: finalName,
        authorEmail: user?.email || authorEmail || null,
        rating,
        title,
        comment,
        isVerifiedPurchase,
        isPublished: false, // Held for admin moderation before publishing
      },
    });

    return NextResponse.json(
      {
        review,
        message: "Thank you! Your review has been submitted and is awaiting moderation.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
