import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/Providers";
import { Header } from "@/components/store/Header";
import { Footer } from "@/components/store/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";
import { getNavigationData } from "@/lib/store-data";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CuratedByPoosha | Crochet Items, Artificial Jewellery, Home Decor & Candles",
    template: "%s | CuratedByPoosha",
  },
  description:
    "Discover handcrafted crochet items, timeless artificial jewellery, home decor and scented candles that make everyday living beautiful.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "CuratedByPoosha",
    title: "CuratedByPoosha — Beautiful Finds. Thoughtfully Curated.",
    description:
      "Handcrafted crochet jewellery & decor, contemporary artificial jewellery, home decor, and hand-poured candles curated in India.",
    images: [{ url: "/images/hero-editorial.jpg", width: 1200, height: 675 }],
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { categories, announcements, settings } = await getNavigationData();

  const organizationLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.businessName,
    url: siteUrl,
    email: settings.businessEmail,
    telephone: settings.supportPhone,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.businessAddress,
      addressCountry: "IN",
    },
    sameAs: [settings.instagramUrl, settings.pinterestUrl, settings.facebookUrl].filter(Boolean),
  };

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#FFFDF8] text-[#5E2B7A]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
        <StoreProvider>
          <Header categories={categories} announcements={announcements} />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <Footer categories={categories} settings={settings} />
        </StoreProvider>
      </body>
    </html>
  );
}
