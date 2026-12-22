import { prisma } from "./prisma";
import { safeJsonParse } from "./format";

export async function getNavigationData() {
  const [categories, announcements, settings] = await Promise.all([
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
    prisma.announcement.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
  ]);

  return {
    categories,
    announcements,
    settings: settings ?? {
      id: "default",
      businessName: "CuratedByPoosha",
      businessEmail: "hello@curatedbypoosha.in",
      supportPhone: "+91 98765 43210",
      businessAddress: "Studio 14, Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038, India",
      gstNumber: "29AABCC1234D1Z5",
      shippingFlatRate: 99,
      freeShippingThreshold: 1499,
      codEnabled: true,
      codFee: 49,
      instagramUrl: "https://instagram.com/curatedbypoosha",
      pinterestUrl: "https://pinterest.com/curatedbypoosha",
      facebookUrl: "https://facebook.com/curatedbypoosha",
      whatsappNumber: "+91 98765 43210",
      privacyPolicy: "",
      termsConditions: "",
      shippingPolicy: "",
      returnPolicy: "",
      faqJson: "[]",
      updatedAt: new Date(),
    },
  };
}

export async function getHomepageData() {
  const [sections, categories, allProducts, newArrivals, bestSellers, featuredProducts, reviews] = await Promise.all([
    prisma.homepageSection.findMany(),
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        _count: { select: { products: { where: { isActive: true } } } },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ isDemo: "asc" }, { isFeatured: "desc" }, { createdAt: "desc" }],
      include: {
        category: true,
        subcategory: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: { where: { isActive: true } },
        reviews: { where: { isPublished: true }, select: { rating: true } },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true, isNewArrival: true },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        category: true,
        subcategory: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: { where: { isActive: true } },
        reviews: { where: { isPublished: true }, select: { rating: true } },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true, isBestSeller: true },
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        category: true,
        subcategory: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: { where: { isActive: true } },
        reviews: { where: { isPublished: true }, select: { rating: true } },
      },
    }),
    prisma.product.findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: { createdAt: "desc" },
      take: 4,
      include: {
        category: true,
        images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
        variants: { where: { isActive: true } },
        reviews: { where: { isPublished: true }, select: { rating: true } },
      },
    }),
    prisma.review.findMany({
      where: { isPublished: true },
      orderBy: { createdAt: "desc" },
      take: 6,
      include: {
        product: { select: { title: true, slug: true } },
      },
    }),
  ]);

  const sectionMap = Object.fromEntries(
    sections.map((s) => [
      s.key,
      {
        ...s,
        parsedMeta: safeJsonParse<Record<string, unknown>>(s.metadata, {}),
      },
    ])
  );

  return {
    sectionMap,
    categories,
    allProducts,
    newArrivals,
    bestSellers,
    featuredProducts,
    reviews,
  };
}
