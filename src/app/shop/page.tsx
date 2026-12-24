import React from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CatalogBrowser } from "@/components/store/CatalogBrowser";
import { buildPublicMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPublicMetadata({
  title: "Shop All Collections",
  description:
    "Explore the complete CuratedByPoosha catalog across handcrafted crochet items, artificial jewellery, home decor, and hand-poured candles.",
  path: "/shop",
});

export default async function ShopAllPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    newArrivals?: string;
    bestSellers?: string;
    featured?: string;
  }>;
}) {
  const sp = await searchParams;
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      include: {
        category: true,
        subcategory: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: { where: { isActive: true } },
        reviews: { where: { isPublished: true }, select: { rating: true } },
      },
    }),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        subcategories: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
  ]);

  return (
    <div className="bg-[#FFFDF8]">
      <section className="border-b border-[#F3E8FA] bg-white/60 py-12 sm:py-16">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 text-center space-y-3">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#8A65A3]">
            CuratedByPoosha Boutique
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A]">
            {sp.q ? `Search Results for "${sp.q}"` : "Shop All Collections"}
          </h1>
          <p className="text-sm sm:text-base text-[#6F4B86] max-w-2xl mx-auto">
            Handcrafted crochet jewellery, fashion accessories & decor, refined artificial jewellery, tactile decor, and botanical soy candles — thoughtfully curated in small batches.
          </p>
        </div>
      </section>

      <CatalogBrowser
        initialProducts={products}
        categories={categories}
        initialSearch={sp.q || ""}
        initialNewArrivals={sp.newArrivals === "true"}
        initialBestSellers={sp.bestSellers === "true"}
        initialFeatured={sp.featured === "true"}
      />
    </div>
  );
}
