import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { CatalogBrowser } from "@/components/store/CatalogBrowser";
import { buildPublicMetadata, getSiteUrl, safeJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug } });
  if (!category) return { title: "Collection Not Found" };
  return buildPublicMetadata({
    title: category.name,
    description: category.description,
    path: `/category/${category.slug}`,
    image: category.bannerImage,
  });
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

  const siteUrl = getSiteUrl();
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: category.name,
        item: `${siteUrl}/category/${category.slug}`,
      },
    ],
  };

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    description: category.description,
    url: `${siteUrl}/category/${category.slug}`,
    numberOfItems: products.length,
  };

  return (
    <div className="bg-[#FFFDF8]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(collectionLd) }}
      />
      {/* Category Editorial Banner */}
      <section className="relative border-b border-[#F3E8FA] bg-white/60">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.25em] text-[#8A65A3]">
                Curated Collection · {products.length} {products.length === 1 ? "Piece" : "Pieces"}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A]">
                {category.name}
              </h1>
              <p className="text-sm sm:text-base text-[#6F4B86] leading-relaxed max-w-2xl">
                {category.description}
              </p>

              {category.subcategories.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  <Link
                    href={`/category/${category.slug}`}
                    className={`px-3.5 py-1.5 rounded-full text-xs transition-colors ${
                      !sp.subcategory
                        ? "bg-[#5E2B7A] text-[#FFFDF8]"
                        : "bg-[#F3E8FA]/70 text-[#5E2B7A] hover:bg-[#D8B8EB]/70"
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
                          ? "bg-[#5E2B7A] text-[#FFFDF8]"
                          : sub.slug === "customize-crochet"
                          ? "bg-[#E7CFF2]/60 text-[#5E2B7A] font-semibold hover:bg-[#E7CFF2]"
                          : "bg-[#F3E8FA]/70 text-[#5E2B7A] hover:bg-[#D8B8EB]/70"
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
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#4A1F63] transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#D8B8EB]" />
                    <span>Upload Photo to Customize Crochet</span>
                  </Link>
                </div>
              )}
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#D8B8EB]/50 bg-[#F3E8FA]">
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
