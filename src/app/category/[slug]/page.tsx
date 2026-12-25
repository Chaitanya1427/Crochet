import React from "react";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CatalogBrowser } from "@/components/store/CatalogBrowser";
import { CategoryHeroBanner } from "@/components/store/CategoryHeroBanner";
import { CategoryBottomGuide } from "@/components/store/CategoryBottomGuide";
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
      {/* Distinct Per-Category Editorial Hero */}
      <CategoryHeroBanner
        slug={category.slug}
        name={category.name}
        bannerImage={category.bannerImage}
        productCount={products.length}
      />

      <CatalogBrowser
        initialProducts={products}
        categories={allCategories}
        activeCategorySlug={category.slug}
        initialSubcategorySlug={sp.subcategory || ""}
      />

      {/* Distinct Per-Category Useful Care, Pairing & Guide Section */}
      <CategoryBottomGuide slug={category.slug} />
    </div>
  );
}
