import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Sparkles,
  ShieldCheck,
  Truck,
  HeartHandshake,
  ArrowRight,
  Star,
  Instagram,
} from "lucide-react";
import { getHomepageData } from "@/lib/store-data";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import { ProductCard } from "@/components/store/ProductCard";
import { NewsletterSection } from "@/components/store/NewsletterSection";
import { HeroCategoryStrip, type QuickStripCard } from "@/components/store/HeroCategoryStrip";
import { SpotlightSection } from "@/components/store/SpotlightSection";
import {
  CelebrateInSection,
  CuratorsPicksSection,
  LuxeEditSection,
  ExploreMoreBubblesSection,
} from "@/components/store/CuratedDiscoverySections";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CuratedByPoosha | Handmade Crochet Jewellery, Artificial Jewellery, Home Decor & Candles",
  description:
    "Discover handcrafted crochet jewellery & decor, artificial jewellery, aesthetic home decor, and hand-poured scented candles thoughtfully curated in India.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "CuratedByPoosha",
    url: "/",
    title: "CuratedByPoosha — Beautiful Finds. Thoughtfully Curated.",
    description:
      "Handcrafted crochet jewellery & decor, artificial jewellery, home decor, and hand-poured candles curated in India.",
    images: [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 675 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CuratedByPoosha — Beautiful Finds. Thoughtfully Curated.",
    description:
      "Handcrafted crochet jewellery & decor, artificial jewellery, home decor, and hand-poured candles curated in India.",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default async function HomePage() {
  const { sectionMap, allProducts, newArrivals, bestSellers, reviews } =
    await getHomepageData();

  const hero = sectionMap.hero;
  const brandStory = sectionMap.brand_story;
  const featuredBanner = sectionMap.featured_banner;
  const instaSection = sectionMap.instagram_gallery;
  const instaImages =
    (instaSection?.parsedMeta?.images as Array<{ src: string; caption: string }>) || [];

  // Curated 10-card Spotlight highlight balanced across all 4 categories (2 rows × 5 cols)
  const takeFromCat = (slug: string, limit: number) =>
    allProducts.filter((p) => p.category.slug === slug).slice(0, limit);

  const spotlightProducts = [
    ...takeFromCat("crochet-items", 4),
    ...takeFromCat("artificial-jewellery", 3),
    ...takeFromCat("candles", 2),
    ...takeFromCat("home-decor", 1),
  ].slice(0, 10);

  const quickStripCards: QuickStripCard[] = [
    {
      label: "Crochet Items",
      href: "/category/crochet-items",
      image: "/images/categories/crochet-jewelry.jpg",
    },
    {
      label: "Customize Crochet",
      href: "/customize-crochet",
      image: "/images/products/crochet-pearl-set.jpg",
      badge: "Custom",
    },
    {
      label: "Earrings",
      href: "/category/artificial-jewellery?subcategory=earrings",
      image: "/images/products/poosha-floral-pearl-hoops.jpeg",
    },
    {
      label: "Necklaces",
      href: "/category/artificial-jewellery?subcategory=necklaces",
      image: "/images/products/poosha-sapphire-clover-necklace.jpeg",
    },
    {
      label: "Bracelets & Watches",
      href: "/category/artificial-jewellery?subcategory=fashion-accessories",
      image: "/images/products/poosha-pearl-toggle-bracelet.jpeg",
    },
    {
      label: "Pendant Sets",
      href: "/category/artificial-jewellery?subcategory=pendant-sets",
      image: "/images/products/poosha-rose-cameo-necklace.jpeg",
    },
    {
      label: "Home Decor",
      href: "/category/home-decor",
      image: "/images/categories/home-decor.jpg",
    },
    {
      label: "Candles",
      href: "/category/candles",
      image: "/images/categories/candles.jpg",
    },
  ];

  return (
    <div className="bg-[#FFFDF8]">
      {/* C. Full-Width Starlit Editorial Hero Banner + In-Frame Category Strip */}
      <section className="border-b border-[#F3E8FA] bg-[#FFFDF8]">
        <div
          className="relative overflow-hidden text-[#FFFDF8] min-h-[270px] sm:min-h-[295px] lg:h-[305px] flex items-center"
          style={{
            background: "linear-gradient(180deg, #8F4FA6 0%, #6D3781 52%, #3E214D 100%)",
          }}
        >
          {/* Left-side glowing starlight accents continuing the photo's stars */}
          <svg
            className="pointer-events-none absolute inset-0 w-full h-full opacity-70"
            viewBox="0 0 1200 340"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <circle cx="90" cy="70" r="1.5" fill="#F6E6FF" opacity="0.8" />
            <circle cx="210" cy="240" r="2" fill="#FFE8C2" opacity="0.6" />
            <circle cx="340" cy="55" r="1.5" fill="#F6E6FF" opacity="0.7" />
            <circle cx="480" cy="275" r="1.8" fill="#FFE8C2" opacity="0.65" />
            <path d="M140 125 L143 135 L153 138 L143 141 L140 151 L137 141 L127 138 L137 135 Z" fill="#FFE9C8" opacity="0.85" />
            <path d="M410 85 L412 92 L419 94 L412 96 L410 103 L408 96 L401 94 L408 92 Z" fill="#F8E7FF" opacity="0.8" />
            <path d="M270 285 L272 291 L278 293 L272 295 L270 301 L268 295 L262 293 L268 291 Z" fill="#FFE9C8" opacity="0.75" />
          </svg>

          {/* Right-aligned uncropped 16:9 visual panel — keeps full face, earrings, candle, vase & crochet intact */}
          <div
            className="hidden sm:block absolute inset-y-0 right-0 h-full aspect-[16/9] pointer-events-none"
            style={{
              WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 24%, black 100%)",
              maskImage: "linear-gradient(to right, transparent 0%, black 24%, black 100%)",
            }}
          >
            <img
              src={hero?.imageUrl || "/images/hero-curated-stars.jpg"}
              alt="CuratedByPoosha jewellery, handmade crochet, home decor and scented candle"
              className="w-full h-full object-contain object-right-bottom"
            />
          </div>

          <div className="relative z-10 w-full max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="sm:max-w-[54%] lg:col-span-6 lg:max-w-none space-y-3">
                <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#E7CFF2]">
                  <Sparkles className="w-3.5 h-3.5 text-[#D8B8EB]" />
                  <span>{hero?.subtitle || "CROCHET ITEMS · ARTIFICIAL JEWELLERY · HOME DECOR · CANDLES"}</span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl lg:text-[44px] text-[#FFFDF8] leading-[1.06] tracking-tight max-w-xl drop-shadow-xs">
                  {hero?.title || "Beautiful Finds. Thoughtfully Curated."}
                </h1>

                <p className="text-xs sm:text-sm text-[#F3E8FA] leading-relaxed max-w-md">
                  {hero?.description ||
                    "Discover handcrafted crochet details, timeless jewellery, tactile home decor and little things that make everyday living beautiful."}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={hero?.ctaLink || "/shop"}
                    className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-[#FFFDF8] text-[#4A1F63] text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-[#E7CFF2] transition-colors inline-flex items-center gap-2 shadow-sm"
                  >
                    <span>{hero?.ctaText || "Explore Collections"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href={hero?.secondaryCtaLink || "/customize-crochet"}
                    className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-full border border-[#E7CFF2]/80 bg-[#4A1F63]/40 text-[#FFFDF8] text-[11px] uppercase tracking-[0.16em] font-semibold hover:bg-[#FFFDF8]/15 transition-colors"
                  >
                    {hero?.secondaryCtaText || "Customize Crochet"}
                  </Link>
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#9E58B8]/80 border border-[#E7CFF2]/50 text-[10px] uppercase tracking-[0.14em] text-white font-semibold">
                    10% OFF · WELCOME10
                  </span>
                </div>

                {/* Mobile-only clean uncropped preview */}
                <div className="sm:hidden mt-3 rounded-xl overflow-hidden border border-[#E7CFF2]/40 aspect-[16/9]">
                  <img
                    src={hero?.imageUrl || "/images/hero-curated-stars.jpg"}
                    alt="CuratedByPoosha collection"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* In-Frame 8-Card Category Strip (fits cleanly inside viewport) */}
        <HeroCategoryStrip cards={quickStripCards} />
      </section>

      {/* D. In the Spotlight (Curated 10-Piece Highlight Grid Across All Categories) */}
      <SpotlightSection
        products={spotlightProducts}
        totalCount={allProducts.length}
      />

      {/* D2. Collections To Celebrate In (Circular Ring Cards) */}
      <CelebrateInSection />

      {/* D3. Curator's Picks (Editorial Trend Portrait Cards) */}
      <CuratorsPicksSection />

      {/* D4. The Luxe Edit (Royal Plum Split Feature + 2x2 Curated Mosaic) */}
      <LuxeEditSection />

      {/* D5. Explore More Category Bubbles */}
      <ExploreMoreBubblesSection />

      {/* E. New Arrivals */}
      <section className="py-16 bg-white/70 border-y border-[#F3E8FA]">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
                Fresh From The Atelier
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#5E2B7A]">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/shop?newArrivals=true"
              className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5E2B7A] border-b border-[#5E2B7A] pb-1 self-start sm:self-auto hover:text-[#8A65A3]"
            >
              Explore New In
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* G. Brand Story Section */}
      <section className="py-20 max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#D8B8EB]/50 bg-[#F3E8FA]">
              <img
                src={brandStory?.imageUrl || "/images/brand-story.jpg"}
                alt="CuratedByPoosha studio craftsmanship"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
              {brandStory?.subtitle || "THE CURATEDBYPOOSHA PHILOSOPHY"}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#5E2B7A] leading-tight">
              {brandStory?.title || "Curated With Love, Chosen For You."}
            </h2>
            <p className="text-sm sm:text-base text-[#6F4B86] leading-relaxed">
              {brandStory?.description}
            </p>
            <div className="pt-2">
              <Link
                href={brandStory?.ctaLink || "/about"}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md border border-[#5E2B7A] text-[#5E2B7A] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#5E2B7A] hover:text-[#FFFDF8] transition-colors"
              >
                <span>{brandStory?.ctaText || "Read Our Story"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* F. Best Sellers */}
      <section className="py-16 bg-white/70 border-y border-[#F3E8FA]">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
                Most Loved Pieces
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#5E2B7A]">
                Best Sellers
              </h2>
            </div>
            <Link
              href="/shop?bestSellers=true"
              className="text-xs uppercase tracking-[0.18em] font-semibold text-[#5E2B7A] border-b border-[#5E2B7A] pb-1 self-start sm:self-auto hover:text-[#8A65A3]"
            >
              Shop Best Sellers
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* H. Featured Collection Editorial Banner */}
      <section className="py-20 max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
        <div className="rounded-2xl overflow-hidden bg-[#5E2B7A] text-[#FFFDF8] grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#D8B8EB]">
              {featuredBanner?.subtitle || "LIMITED SEASONAL CURATION"}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#FFFDF8] leading-tight">
              {featuredBanner?.title || "The Gifting & Festive Edit"}
            </h2>
            <p className="text-sm sm:text-base text-[#F3E8FA]/85 leading-relaxed">
              {featuredBanner?.description}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={featuredBanner?.ctaLink || "/shop?featured=true"}
                className="px-6 py-3.5 rounded-md bg-[#D8B8EB] text-[#5E2B7A] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#FFFDF8] transition-colors inline-flex items-center gap-2"
              >
                <span>{featuredBanner?.ctaText || "Shop Featured Edit"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              {featuredBanner?.secondaryCtaText && (
                <Link
                  href={featuredBanner.secondaryCtaLink || "/category/candles"}
                  className="px-6 py-3.5 rounded-md border border-[#D8B8EB]/50 text-[#FFFDF8] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#FFFDF8]/10 transition-colors"
                >
                  {featuredBanner.secondaryCtaText}
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto">
            <img
              src={featuredBanner?.imageUrl || "/images/featured-collection.jpg"}
              alt="Featured Gifting Collection"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* I. Why Shop With Us */}
      <section className="py-16 bg-[#F3E8FA]/40 border-y border-[#F3E8FA]">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
              The Boutique Promise
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#5E2B7A]">
              Why Shop With CuratedByPoosha
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Sparkles,
                title: "Thoughtfully Curated Products",
                desc: "Every crochet stitch, stone tray, and candle batch is inspected for artisanal finish and lasting quality.",
              },
              {
                icon: ShieldCheck,
                title: "Secure Payments",
                desc: "Encrypted checkout supporting UPI, Cards, Net Banking via Razorpay, and verified Cash on Delivery.",
              },
              {
                icon: Truck,
                title: "Reliable Pan-India Shipping",
                desc: "Carefully cushioned gift-ready packaging dispatched from our Bengaluru studio with live order tracking.",
              },
              {
                icon: HeartHandshake,
                title: "Easy Customer Support",
                desc: "Direct studio concierge assistance for styling questions, gifting notes, and 7-day eligible returns.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-[#FFFDF8] p-6 rounded-xl border border-[#F3E8FA] space-y-3"
              >
                <div className="w-10 h-10 rounded-full bg-[#F3E8FA] flex items-center justify-center text-[#5E2B7A]">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl text-[#5E2B7A]">{item.title}</h3>
                <p className="text-xs text-[#6F4B86] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* J. Genuine Customer Reviews (Database-backed, no fake testimonials) */}
      <section className="py-16 max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
            Community Notes
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#5E2B7A]">
            Customer Reviews
          </h2>
        </div>

        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white p-6 rounded-xl border border-[#F3E8FA] space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating
                            ? "fill-[#D8B8EB] text-[#D8B8EB]"
                            : "text-[#F3E8FA]"
                        }`}
                      />
                    ))}
                  </div>
                  <h3 className="font-serif text-xl text-[#5E2B7A]">{rev.title}</h3>
                  <p className="text-sm text-[#6F4B86] leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-[#F3E8FA] flex items-center justify-between text-xs text-[#8A65A3]">
                  <span className="font-medium text-[#5E2B7A]">{rev.authorName}</span>
                  <Link
                    href={`/product/${rev.product.slug}`}
                    className="underline underline-offset-2 hover:text-[#5E2B7A]"
                  >
                    {rev.product.title}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-[#F3E8FA] p-8 sm:p-10 text-center max-w-2xl mx-auto space-y-3">
            <p className="font-serif text-2xl text-[#5E2B7A]">
              Verified Buyer Stories Live Here
            </p>
            <p className="text-sm text-[#6F4B86] leading-relaxed">
              We only publish genuine, unedited customer reviews submitted on our product pages
              and approved by our studio team. Purchased a piece? Share your experience on any
              product page.
            </p>
            <Link
              href="/shop"
              className="inline-block mt-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#5E2B7A] border-b border-[#5E2B7A] pb-1"
            >
              Browse Collections
            </Link>
          </div>
        )}
      </section>

      {/* K. Instagram / Social Media Gallery */}
      <section className="py-16 bg-white/70 border-t border-[#F3E8FA]">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
                {instaSection?.subtitle || "EDITORIAL MOMENTS"}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#5E2B7A]">
                {instaSection?.title || "Inside Our World @curatedbypoosha"}
              </h2>
            </div>
            <a
              href={instaSection?.ctaLink || "https://instagram.com/curatedbypoosha"}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#5E2B7A] border-b border-[#5E2B7A] pb-1 self-start sm:self-auto"
            >
              <Instagram className="w-3.5 h-3.5" />
              <span>{instaSection?.ctaText || "Follow @curatedbypoosha"}</span>
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {instaImages.map((img, i) => (
              <a
                key={i}
                href={instaSection?.ctaLink || "https://instagram.com/curatedbypoosha"}
                target="_blank"
                rel="noreferrer"
                className="group relative aspect-square rounded-xl overflow-hidden bg-[#F3E8FA] border border-[#F3E8FA]"
              >
                <img
                  src={img.src}
                  alt={img.caption}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-[#5E2B7A]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <span className="text-xs text-[#FFFDF8] font-medium">
                    {img.caption}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* L. Newsletter Subscription */}
      <NewsletterSection />
    </div>
  );
}
