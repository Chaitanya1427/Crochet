import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getNavigationData } from "@/lib/store-data";
import { getSiteUrl } from "@/lib/seo";
import { formatINR, safeJsonParse } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function GET() {
  const siteUrl = getSiteUrl();
  const [{ categories, settings }, products] = await Promise.all([
    getNavigationData(),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { isDemo: "asc" }, { createdAt: "desc" }],
      include: { category: true, subcategory: true },
    }),
  ]);

  const faqs = safeJsonParse<Array<{ q: string; a: string }>>(settings.faqJson, []);

  const lines: string[] = [
    `# ${settings.businessName} — Full Storefront Context`,
    "",
    `> Complete structured catalog, policies, and FAQ reference for ${settings.businessName} (${siteUrl}).`,
    "",
    "## Brand & Store Policies",
    `- Business Name: ${settings.businessName}`,
    `- Primary Market: India (Prices in INR)`,
    `- Email: ${settings.businessEmail}`,
    `- Phone / WhatsApp: ${settings.supportPhone}`,
    `- Studio Address: ${settings.businessAddress}`,
    `- GSTIN: ${settings.gstNumber}`,
    `- Standard Shipping: ${formatINR(settings.shippingFlatRate)} flat rate; Free above ${formatINR(settings.freeShippingThreshold)}`,
    `- COD: ${settings.codEnabled ? `Supported (${formatINR(settings.codFee)} fee)` : "Not enabled"}`,
    "",
    "### Shipping Policy Summary",
    settings.shippingPolicy || "Pan-India shipping on all orders.",
    "",
    "### Return & Refund Policy Summary",
    settings.returnPolicy || "7-day return & exchange policy for unused items.",
    "",
    "## Categories",
  ];

  for (const cat of categories) {
    lines.push(
      `### ${cat.name} (${siteUrl}/category/${cat.slug})`,
      cat.description,
      cat.subcategories.length > 0
        ? `Subcategories: ${cat.subcategories.map((s) => s.name).join(", ")}`
        : "Subcategories: None",
      ""
    );
  }

  lines.push("## Full Product Catalog");
  for (const p of products) {
    const compareText =
      p.originalPrice && p.originalPrice > p.price
        ? ` (Original: ${formatINR(p.originalPrice)})`
        : "";
    lines.push(
      `### ${p.title}`,
      `- URL: ${siteUrl}/product/${p.slug}`,
      `- SKU: ${p.sku}`,
      `- Category: ${p.category.name}${p.subcategory ? ` > ${p.subcategory.name}` : ""}`,
      `- Price: ${formatINR(p.price)}${compareText}`,
      `- Stock: ${p.stock > 0 ? `In stock (${p.stock})` : "Out of stock"}`,
      p.material ? `- Material: ${p.material}` : "",
      p.color ? `- Color: ${p.color}` : "",
      `- Summary: ${p.shortDescription}`,
      `- Details: ${p.description}`,
      ""
    );
  }

  if (faqs.length > 0) {
    lines.push("## Frequently Asked Questions");
    for (const item of faqs) {
      lines.push(`### ${item.q}`, item.a, "");
    }
  }

  return new NextResponse(lines.filter((l) => l !== null).join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  });
}
