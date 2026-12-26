import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const subcategory = searchParams.get("subcategory");
    const q = searchParams.get("q")?.trim();
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const color = searchParams.get("color");
    const material = searchParams.get("material");
    const inStock = searchParams.get("inStock");
    const newArrivals = searchParams.get("newArrivals");
    const bestSellers = searchParams.get("bestSellers");
    const featured = searchParams.get("featured");
    const sort = searchParams.get("sort") || "featured";
    const includeInactive = searchParams.get("includeInactive") === "true";
    const ids = searchParams.get("ids");

    const where: Record<string, unknown> = {};
    if (!includeInactive) {
      where.isActive = true;
    }
    if (ids) {
      where.id = { in: ids.split(",").filter(Boolean) };
    }
    if (category && category !== "all") {
      where.category = { slug: category };
    }
    if (subcategory) {
      where.subcategory = { slug: subcategory };
    }
    if (minPrice || maxPrice) {
      where.price = {
        ...(minPrice ? { gte: Number(minPrice) } : {}),
        ...(maxPrice ? { lte: Number(maxPrice) } : {}),
      };
    }
    if (color) {
      where.color = { contains: color };
    }
    if (material) {
      where.material = { contains: material };
    }
    if (inStock === "true") {
      where.stock = { gt: 0 };
    }
    if (newArrivals === "true") {
      where.isNewArrival = true;
    }
    if (bestSellers === "true") {
      where.isBestSeller = true;
    }
    if (featured === "true") {
      where.isFeatured = true;
    }

    let orderBy: Record<string, unknown>[] = [{ isFeatured: "desc" }, { createdAt: "desc" }];
    if (sort === "newest") {
      orderBy = [{ createdAt: "desc" }];
    } else if (sort === "price-asc") {
      orderBy = [{ price: "asc" }];
    } else if (sort === "price-desc") {
      orderBy = [{ price: "desc" }];
    } else if (sort === "best-selling") {
      orderBy = [{ isBestSeller: "desc" }, { createdAt: "desc" }];
    }

    let products = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        category: true,
        subcategory: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: { where: { isActive: true } },
        reviews: { where: { isPublished: true }, select: { rating: true } },
      },
    });

    if (q) {
      const needle = q.toLowerCase();
      products = products.filter(
        (p) =>
          p.title.toLowerCase().includes(needle) ||
          p.shortDescription.toLowerCase().includes(needle) ||
          p.description.toLowerCase().includes(needle) ||
          p.material.toLowerCase().includes(needle) ||
          p.color.toLowerCase().includes(needle) ||
          p.category.name.toLowerCase().includes(needle) ||
          (p.subcategory?.name.toLowerCase().includes(needle) ?? false)
      );
    }

    return NextResponse.json({ products, total: products.length });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = await req.json();

    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Product title is required" }, { status: 400 });
    }

    const baseSlug = slugify(body.slug || title);
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const sku =
      String(body.sku || "").trim() ||
      `CBP-${Date.now().toString().slice(-6)}`;

    const imagesInput: Array<{ url: string; alt?: string; isPrimary?: boolean }> =
      Array.isArray(body.images) ? body.images : [];
    const variantsInput: Array<{
      name: string;
      colorName?: string;
      colorHex?: string;
      imageUrl?: string;
      sku?: string;
      priceDelta?: number;
      stock?: number;
    }> = Array.isArray(body.variants) ? body.variants : [];

    const product = await prisma.product.create({
      data: {
        title,
        slug,
        shortDescription: String(body.shortDescription || ""),
        description: String(body.description || ""),
        price: Number(body.price || 0),
        originalPrice: body.originalPrice ? Number(body.originalPrice) : null,
        sku,
        material: String(body.material || "Handcrafted"),
        color: String(body.color || "Ivory"),
        dimensions: body.dimensions ? String(body.dimensions) : null,
        weight: body.weight ? String(body.weight) : null,
        careInstructions: body.careInstructions ? String(body.careInstructions) : null,
        specifications:
          typeof body.specifications === "string"
            ? body.specifications
            : JSON.stringify(body.specifications || {}),
        stock: Number(body.stock ?? 0),
        lowStockThreshold: Number(body.lowStockThreshold ?? 5),
        isFeatured: Boolean(body.isFeatured),
        isBestSeller: Boolean(body.isBestSeller),
        isNewArrival: Boolean(body.isNewArrival ?? true),
        isActive: Boolean(body.isActive ?? true),
        isDemo: Boolean(body.isDemo ?? false),
        videoUrl: body.videoUrl ? String(body.videoUrl) : null,
        categoryId: String(body.categoryId),
        subcategoryId: body.subcategoryId ? String(body.subcategoryId) : null,
        images: {
          create: imagesInput
            .filter((img) => img.url)
            .map((img, idx) => ({
              url: img.url,
              alt: img.alt || title,
              sortOrder: idx,
              isPrimary: idx === 0 || Boolean(img.isPrimary),
            })),
        },
        variants: {
          create: variantsInput
            .filter((v) => v.name)
            .map((v, idx) => ({
              name: v.name,
              colorName: v.colorName || null,
              colorHex: v.colorHex || null,
              imageUrl: v.imageUrl || null,
              sku: v.sku || `${sku}-V${idx + 1}`,
              priceDelta: Number(v.priceDelta || 0),
              stock: Number(v.stock ?? 5),
              isActive: true,
            })),
        },
      },
      include: {
        category: true,
        subcategory: true,
        images: true,
        variants: true,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("POST /api/products error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
