import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    const [sections, announcements] = await Promise.all([
      prisma.homepageSection.findMany(),
      prisma.announcement.findMany({ orderBy: { sortOrder: "asc" } }),
    ]);
    return NextResponse.json({ sections, announcements });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Failed to load homepage content" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();

    if (body.type === "announcement") {
      if (body.action === "delete" && body.id) {
        await prisma.announcement.delete({ where: { id: String(body.id) } });
        return NextResponse.json({ deleted: true });
      }
      if (body.id) {
        const announcement = await prisma.announcement.update({
          where: { id: String(body.id) },
          data: {
            text: String(body.text || ""),
            linkUrl: body.linkUrl || null,
            linkText: body.linkText || null,
            sortOrder: Number(body.sortOrder ?? 0),
            isActive: Boolean(body.isActive ?? true),
          },
        });
        return NextResponse.json({ announcement });
      }
      const announcement = await prisma.announcement.create({
        data: {
          text: String(body.text || ""),
          linkUrl: body.linkUrl || null,
          linkText: body.linkText || null,
          sortOrder: Number(body.sortOrder ?? 0),
          isActive: Boolean(body.isActive ?? true),
        },
      });
      return NextResponse.json({ announcement });
    }

    const key = String(body.key || "");
    if (!key) {
      return NextResponse.json({ error: "Section key is required" }, { status: 400 });
    }

    const section = await prisma.homepageSection.upsert({
      where: { key },
      update: {
        title: String(body.title || ""),
        subtitle: body.subtitle ?? null,
        description: body.description ?? null,
        imageUrl: body.imageUrl ?? null,
        ctaText: body.ctaText ?? null,
        ctaLink: body.ctaLink ?? null,
        secondaryCtaText: body.secondaryCtaText ?? null,
        secondaryCtaLink: body.secondaryCtaLink ?? null,
        metadata:
          typeof body.metadata === "string"
            ? body.metadata
            : JSON.stringify(body.metadata || {}),
      },
      create: {
        key,
        title: String(body.title || ""),
        subtitle: body.subtitle ?? null,
        description: body.description ?? null,
        imageUrl: body.imageUrl ?? null,
        ctaText: body.ctaText ?? null,
        ctaLink: body.ctaLink ?? null,
        secondaryCtaText: body.secondaryCtaText ?? null,
        secondaryCtaLink: body.secondaryCtaLink ?? null,
        metadata:
          typeof body.metadata === "string"
            ? body.metadata
            : JSON.stringify(body.metadata || {}),
      },
    });

    return NextResponse.json({ section });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("PUT /api/admin/homepage error:", err);
    return NextResponse.json({ error: "Failed to save homepage section" }, { status: 500 });
  }
}
