import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getNavigationData } from "@/lib/store-data";
import { getSiteUrl } from "@/lib/seo";
import { formatINR } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = getSiteUrl();
  const [{ categories, settings }, featuredProducts] = await Promise.all([
    getNavigationData(),
    prisma.product.findMany({
      where: { isActive: true, OR: [{ isFeatured: true }, { isBestSeller: true }] },
      orderBy: [{ isDemo: "asc" }, { isBestSeller: "desc" }, { createdAt: "desc" }],
      take: 24,
      include: { category: true, subcategory: true },
    }),
  ]);

  const lines: string[] = [
    `# ${settings.businessName}`,
    "",
    `> CuratedByPoosha is an Indian luxury multi-category e-commerce boutique offering handcrafted crochet jewellery & decor, artificial jewellery, aesthetic home decor, and hand-poured scented candles.`,
    "",
    "## Store Overview",
    `- Website: ${siteUrl}`,
    `- Currency: INR (₹)`,
    `- Shipping: Flat ${formatINR(settings.shippingFlatRate)} Pan-India; complimentary shipping on orders above ${formatINR(settings.freeShippingThreshold)}`,
    `- Cash on Delivery: ${settings.codEnabled ? `Available (₹${settings.codFee} COD handling fee)` : "Disabled"}`,
    `- Contact Email: ${settings.businessEmail}`,
    `- Support Phone / WhatsApp: ${settings.supportPhone}`,
    `- Studio Address: ${settings.businessAddress}`,
    "",
    "## Collections & Categories",
    `- [Shop All Products](${siteUrl}/shop): Complete active storefront catalog`,
    `- [Customize Crochet Studio](${siteUrl}/customize-crochet): Upload reference photos and commission custom handmade crochet jewellery, accessories, or decor`,
  ];

  for (const cat of categories) {
    lines.push(`- [${cat.name}](${siteUrl}/category/${cat.slug}): ${cat.description}`);
    for (const sub of cat.subcategories) {
      const subHref =
        sub.slug === "customize-crochet"
          ? `${siteUrl}/customize-crochet`
          : `${siteUrl}/category/${cat.slug}?subcategory=${sub.slug}`;
      lines.push(`  - [${sub.name}](${subHref})`);
    }
  }

  lines.push(
    "",
    "## Customer Information & Policies",
    `- [About CuratedByPoosha](${siteUrl}/about): Brand story and craftsmanship philosophy`,
    `- [Frequently Asked Questions](${siteUrl}/faq): Care guides, shipping, payments, and returns`,
    `- [Shipping & Returns Policy](${siteUrl}/shipping-returns): Delivery timelines and 7-day return details`,
    `- [Track Order](${siteUrl}/track-order): Live order status lookup`,
    `- [Contact Us](${siteUrl}/contact): Boutique support inquiry form`,
    `- [Privacy Policy](${siteUrl}/privacy-policy)`,
    `- [Terms and Conditions](${siteUrl}/terms)`,
    `- [Disclaimer](${siteUrl}/disclaimer)`,
    "",
    "## Featured & Popular Products"
  );

  for (const p of featuredProducts) {
    lines.push(
      `- [${p.title}](${siteUrl}/product/${p.slug}) — ${formatINR(p.price)} (${p.category.name}${p.subcategory ? ` / ${p.subcategory.name}` : ""}): ${p.shortDescription}`
    );
  }

  lines.push(
    "",
    "## Machine-Readable & Extended Endpoints",
    `- [Full Catalog & Policy Details for LLMs](${siteUrl}/llms-full.txt)`,
    `- [XML Sitemap](${siteUrl}/sitemap.xml)`,
    `- [Robots Directives](${siteUrl}/robots.txt)`,
    ""
  );

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
