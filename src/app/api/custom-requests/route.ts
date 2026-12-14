import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AuthError, getCurrentUser, requireAdmin } from "@/lib/auth";

const createSchema = z.object({
  customerName: z.string().trim().min(2, "Your full name is required"),
  customerEmail: z.string().trim().email("Valid email address is required").toLowerCase(),
  customerPhone: z.string().trim().min(10, "Valid mobile / WhatsApp number is required"),
  categoryType: z.string().trim().min(2, "Please select a crochet item type"),
  preferredColor: z.string().trim().optional(),
  preferredSize: z.string().trim().optional(),
  budgetRange: z.string().trim().optional(),
  quantity: z.number().int().min(1).max(100).default(1),
  referenceImage: z.string().trim().min(1, "Please upload a reference photo or screenshot"),
  referenceNotes: z.string().trim().min(5, "Please describe what you would like customized"),
});

export async function GET() {
  try {
    await requireAdmin();
    const requests = await prisma.customCrochetRequest.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ requests });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load custom requests" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    const body = await req.json();
    const parsed = createSchema.safeParse({
      ...body,
      quantity: Number(body.quantity || 1),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Please complete all required fields" },
        { status: 400 }
      );
    }

    const count = await prisma.customCrochetRequest.count();
    const requestNumber = `CBP-CUST-${1001 + count}`;

    const request = await prisma.customCrochetRequest.create({
      data: {
        requestNumber,
        userId: user?.id ?? null,
        customerName: parsed.data.customerName,
        customerEmail: parsed.data.customerEmail,
        customerPhone: parsed.data.customerPhone,
        categoryType: parsed.data.categoryType,
        preferredColor: parsed.data.preferredColor || null,
        preferredSize: parsed.data.preferredSize || null,
        budgetRange: parsed.data.budgetRange || null,
        quantity: parsed.data.quantity,
        referenceImage: parsed.data.referenceImage,
        referenceNotes: parsed.data.referenceNotes,
        status: "NEW",
      },
    });

    return NextResponse.json({ request }, { status: 201 });
  } catch (err) {
    console.error("POST /api/custom-requests error:", err);
    return NextResponse.json({ error: "Failed to submit custom request" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Request ID is required" }, { status: 400 });
    }

    const updated = await prisma.customCrochetRequest.update({
      where: { id },
      data: {
        ...(body.status !== undefined ? { status: String(body.status) } : {}),
        ...(body.adminQuote !== undefined
          ? { adminQuote: body.adminQuote ? Number(body.adminQuote) : null }
          : {}),
        ...(body.adminNotes !== undefined ? { adminNotes: body.adminNotes || null } : {}),
      },
    });

    return NextResponse.json({ request: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to update custom request" }, { status: 500 });
  }
}
