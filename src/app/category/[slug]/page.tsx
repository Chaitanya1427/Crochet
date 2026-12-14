import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CatalogBrowser } from "@/components/store/CatalogBrowser";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return { title: "Collection Not Found" };
  return {
    title: category.name,
    description: category.description,
    openGraph: {
      title: `${category.name} | CuratedByPoosha`,
      description: category.description,
      images: [{ url: category.bannerImage }],
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ subcategory?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;

  if (slug === "crochet-jewelry") {
    redirect("/category/crochet-items");
  }
  if (slug === "artificial-jewelry") {
    redirect("/category/artificial-jewellery");
  }
  if (sp.subcategory === "customize-crochet") {
    redirect("/customize-crochet");
  }

  const [category, allCategories] = await Promise.all([
    prisma.category.findUnique({
      where: { slug },
      include: {
        subcategories: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
        },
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

  if (!category || !category.isActive) {
    notFound();
  }

  // Strictly load products belonging to THIS category only
  const products = await prisma.product.findMany({
    where: {
      categoryId: category.id,
      isActive: true,
    },
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    include: {
      category: true,
      subcategory: true,
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      variants: { where: { isActive: true } },
      reviews: { where: { isPublished: true }, select: { rating: true } },
    },
  });

  return (
    <div className="bg-[#FAF8FC]">
      {/* Category Editorial Banner */}
      <section className="relative border-b border-[#EAE2F3] bg-white/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#735F8C]">
                Curated Collection · {products.length} {products.length === 1 ? "Piece" : "Pieces"}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl text-[#2E1A47]">
                {category.name}
              </h1>
              <p className="text-sm sm:text-base text-[#4D3A66] leading-relaxed max-w-2xl">
                {category.description}
              </p>

              {category.subcategories.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Link
                    href={`/category/${category.slug}`}
                    className={`px-3.5 py-1.5 rounded-full text-xs transition-colors ${
                      !sp.subcategory
                        ? "bg-[#2E1A47] text-[#FAF8FC]"
                        : "bg-[#EAE2F3]/70 text-[#2E1A47] hover:bg-[#C7B1DF]/70"
                    }`}
                  >
                    Shop All
                  </Link>
                  {category.subcategories.map((sub) => (
                    <Link
                      key={sub.id}
                      href={
                        sub.slug === "customize-crochet"
                          ? "/customize-crochet"
                          : `/category/${category.slug}?subcategory=${sub.slug}`
                      }
                      className={`px-3.5 py-1.5 rounded-full text-xs transition-colors ${
                        sp.subcategory === sub.slug
                          ? "bg-[#2E1A47] text-[#FAF8FC]"
                          : sub.slug === "customize-crochet"
                          ? "bg-[#DFC4E6]/60 text-[#2E1A47] font-semibold hover:bg-[#DFC4E6]"
                          : "bg-[#EAE2F3]/70 text-[#2E1A47] hover:bg-[#C7B1DF]/70"
                      }`}
                    >
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}

              {category.slug === "crochet-items" && (
                <div className="pt-2">
                  <Link
                    href="/customize-crochet"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#3F2561] transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#C7B1DF]" />
                    <span>Upload Photo to Customize Crochet</span>
                  </Link>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#C7B1DF]/50 bg-[#EAE2F3]">
                <img
                  src={category.bannerImage}
                  alt={category.name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <CatalogBrowser
        initialProducts={products}
        categories={allCategories}
        activeCategorySlug={category.slug}
        initialSubcategorySlug={sp.subcategory || ""}
      />
    </div>
  );
}
