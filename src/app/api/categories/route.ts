import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    const categories = await prisma.category.findMany({
      where: includeInactive ? {} : { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        subcategories: {
          where: includeInactive ? {} : { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
        _count: {
          select: { products: { where: { isActive: true } } },
        },
      },
    });
    return NextResponse.json({ categories });
  } catch (err) {
    console.error("GET /api/categories error:", err);
    return NextResponse.json({ error: "Failed to load categories" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();

    if (body.type === "subcategory") {
      const name = String(body.name || "").trim();
      const categoryId = String(body.categoryId || "");
      if (!name || !categoryId) {
        return NextResponse.json({ error: "Subcategory name and categoryId required" }, { status: 400 });
      }
      const baseSlug = slugify(body.slug || name);
      const existing = await prisma.subcategory.findUnique({ where: { slug: baseSlug } });
      const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-3)}` : baseSlug;

      const subcategory = await prisma.subcategory.create({
        data: {
          name,
          slug,
          categoryId,
          description: body.description ? String(body.description) : null,
          sortOrder: Number(body.sortOrder ?? 0),
          isActive: body.isActive ?? true,
        },
      });
      return NextResponse.json({ subcategory }, { status: 201 });
    }

    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Category name is required" }, { status: 400 });
    }
    const baseSlug = slugify(body.slug || name);
    const existing = await prisma.category.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-3)}` : baseSlug;

    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description: String(body.description || ""),
        bannerImage: String(body.bannerImage || "/images/categories/crochet-jewelry.jpg"),
        cardImage: String(body.cardImage || body.bannerImage || "/images/categories/crochet-jewelry.jpg"),
        sortOrder: Number(body.sortOrder ?? 0),
        isActive: body.isActive ?? true,
      },
      include: { subcategories: true },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("POST /api/categories error:", err);
    return NextResponse.json({ error: "Failed to create category" }, { status: 500 });
  }
}
