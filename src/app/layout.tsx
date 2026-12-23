import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/components/Providers";
import { Header } from "@/components/store/Header";
import { Footer } from "@/components/store/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";
import { getNavigationData } from "@/lib/store-data";
import { DEFAULT_OG_IMAGE, getSiteUrl, safeJsonLd } from "@/lib/seo";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CuratedByPoosha | Crochet Items, Artificial Jewellery, Home Decor & Candles",
    template: "%s | CuratedByPoosha",
  },
  description:
    "Discover handcrafted crochet items, timeless artificial jewellery, home decor and scented candles that make everyday living beautiful.",
  keywords: [
    "CuratedByPoosha",
    "handmade crochet jewelry India",
    "crochet earrings",
    "artificial jewellery India",
    "handcrafted home decor",
    "scented soy candles India",
    "bespoke crochet",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "CuratedByPoosha",
    title: "CuratedByPoosha — Beautiful Finds. Thoughtfully Curated.",
    description:
      "Handcrafted crochet jewellery & decor, contemporary artificial jewellery, home decor, and hand-poured candles curated in India.",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 675, alt: "CuratedByPoosha Editorial Collection" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CuratedByPoosha — Beautiful Finds. Thoughtfully Curated.",
    description:
      "Handcrafted crochet jewellery & decor, contemporary artificial jewellery, home decor, and hand-poured candles curated in India.",
    images: [DEFAULT_OG_IMAGE],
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
    logo: `${siteUrl}/images/logo.jpeg`,
    email: settings.businessEmail,
    telephone: settings.supportPhone,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.businessAddress,
      addressCountry: "IN",
    },
    sameAs: [settings.instagramUrl, settings.pinterestUrl, settings.facebookUrl].filter(Boolean),
  };

  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.businessName,
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/shop?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#FFFDF8] text-[#5E2B7A]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(organizationLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(websiteLd) }}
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
