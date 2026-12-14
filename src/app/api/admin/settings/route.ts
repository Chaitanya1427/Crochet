import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });
    return NextResponse.json({ settings });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();

    const settings = await prisma.siteSetting.upsert({
      where: { id: "default" },
      update: {
        businessName: body.businessName,
        businessEmail: body.businessEmail,
        supportPhone: body.supportPhone,
        businessAddress: body.businessAddress,
        gstNumber: body.gstNumber,
        shippingFlatRate: Number(body.shippingFlatRate ?? 99),
        freeShippingThreshold: Number(body.freeShippingThreshold ?? 1499),
        codEnabled: Boolean(body.codEnabled),
        codFee: Number(body.codFee ?? 49),
        instagramUrl: body.instagramUrl,
        pinterestUrl: body.pinterestUrl,
        facebookUrl: body.facebookUrl,
        whatsappNumber: body.whatsappNumber,
        privacyPolicy: body.privacyPolicy,
        termsConditions: body.termsConditions,
        shippingPolicy: body.shippingPolicy,
        returnPolicy: body.returnPolicy,
        faqJson:
          typeof body.faqJson === "string"
            ? body.faqJson
            : JSON.stringify(body.faqJson || []),
      },
      create: {
        id: "default",
        businessName: body.businessName || "CuratedByPoosha",
      },
    });

    return NextResponse.json({ settings });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("PUT /api/admin/settings error:", err);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}
