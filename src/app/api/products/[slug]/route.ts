import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AuthError, requireAdmin } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
      },
      include: {
        category: true,
        subcategory: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: { where: { isActive: true } },
        reviews: {
          where: { isPublished: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const related = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isActive: true,
      },
      take: 4,
      include: {
        category: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: { where: { isActive: true } },
      },
    });

    return NextResponse.json({ product, related });
  } catch (err) {
    console.error("GET /api/products/[slug] error:", err);
    return NextResponse.json({ error: "Failed to load product" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await requireAdmin();
    const { slug } = await context.params;
    const body = await req.json();

    const existing = await prisma.product.findFirst({
      where: { OR: [{ id: slug }, { slug }] },
    });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    const fields = [
      "title",
      "shortDescription",
      "description",
      "material",
      "color",
      "dimensions",
      "weight",
      "careInstructions",
      "videoUrl",
      "categoryId",
      "subcategoryId",
    ];
    for (const f of fields) {
      if (body[f] !== undefined) updateData[f] = body[f];
    }
    if (body.price !== undefined) updateData.price = Number(body.price);
    if (body.originalPrice !== undefined)
      updateData.originalPrice = body.originalPrice ? Number(body.originalPrice) : null;
    if (body.stock !== undefined) updateData.stock = Number(body.stock);
    if (body.lowStockThreshold !== undefined)
      updateData.lowStockThreshold = Number(body.lowStockThreshold);
    if (body.isFeatured !== undefined) updateData.isFeatured = Boolean(body.isFeatured);
    if (body.isBestSeller !== undefined) updateData.isBestSeller = Boolean(body.isBestSeller);
    if (body.isNewArrival !== undefined) updateData.isNewArrival = Boolean(body.isNewArrival);
    if (body.isActive !== undefined) updateData.isActive = Boolean(body.isActive);
    if (body.specifications !== undefined) {
      updateData.specifications =
        typeof body.specifications === "string"
          ? body.specifications
          : JSON.stringify(body.specifications);
    }

    await prisma.$transaction(async (tx) => {
      await tx.product.update({
        where: { id: existing.id },
        data: updateData,
      });

      if (Array.isArray(body.images)) {
        await tx.productImage.deleteMany({ where: { productId: existing.id } });
        await tx.productImage.createMany({
          data: body.images
            .filter((img: { url?: string }) => img.url)
            .map((img: { url: string; alt?: string; isPrimary?: boolean }, idx: number) => ({
              productId: existing.id,
              url: img.url,
              alt: img.alt || existing.title,
              sortOrder: idx,
              isPrimary: idx === 0 || Boolean(img.isPrimary),
            })),
        });
      }

      if (Array.isArray(body.variants)) {
        await tx.productVariant.deleteMany({ where: { productId: existing.id } });
        for (let idx = 0; idx < body.variants.length; idx++) {
          const v = body.variants[idx];
          if (!v.name) continue;
          await tx.productVariant.create({
            data: {
              productId: existing.id,
              name: v.name,
              colorName: v.colorName || null,
              colorHex: v.colorHex || null,
              imageUrl: v.imageUrl || null,
              sku: v.sku || `${existing.sku}-V${idx + 1}`,
              priceDelta: Number(v.priceDelta || 0),
              stock: Number(v.stock ?? 5),
              isActive: true,
            },
          });
        }
      }
    });

    const updated = await prisma.product.findUnique({
      where: { id: existing.id },
      include: {
        category: true,
        subcategory: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: true,
      },
    });

    return NextResponse.json({ product: updated });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("PATCH /api/products/[slug] error:", err);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await requireAdmin();
    const { slug } = await context.params;
    const existing = await prisma.product.findFirst({
      where: { OR: [{ id: slug }, { slug }] },
    });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const orderCount = await prisma.orderItem.count({ where: { productId: existing.id } });
    if (orderCount > 0) {
      await prisma.product.update({
        where: { id: existing.id },
        data: { isActive: false },
      });
      return NextResponse.json({ archived: true, message: "Product archived because it has existing orders." });
    }

    await prisma.product.delete({ where: { id: existing.id } });
    return NextResponse.json({ deleted: true });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("DELETE /api/products/[slug] error:", err);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
