import type { Metadata } from "next";

export const DEFAULT_OG_IMAGE = "/images/hero-curated-stars.jpg";

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function buildPublicMetadata(opts: {
  title: string;
  description: string;
  path: string;
  image?: string;
}): Metadata {
  const image = opts.image || DEFAULT_OG_IMAGE;
  return {
    title: opts.title,
    description: opts.description,
    alternates: {
      canonical: opts.path,
    },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "CuratedByPoosha",
      title: `${opts.title} | CuratedByPoosha`,
      description: opts.description,
      url: opts.path,
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${opts.title} | CuratedByPoosha`,
      description: opts.description,
      images: [image],
    },
  };
}

export function buildNoIndexMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
      },
    },
  };
}
