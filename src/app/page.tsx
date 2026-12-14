import React from "react";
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
import { ProductCard } from "@/components/store/ProductCard";
import { NewsletterSection } from "@/components/store/NewsletterSection";
import { HeroCategoryStrip, type QuickStripCard } from "@/components/store/HeroCategoryStrip";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { sectionMap, categories, newArrivals, bestSellers, reviews } =
    await getHomepageData();

  const hero = sectionMap.hero;
  const brandStory = sectionMap.brand_story;
  const featuredBanner = sectionMap.featured_banner;
  const instaSection = sectionMap.instagram_gallery;
  const instaImages =
    (instaSection?.parsedMeta?.images as Array<{ src: string; caption: string }>) || [];

  const quickStripCards: QuickStripCard[] = [
    {
      label: "Crochet Items",
      href: "/category/crochet-items",
      image: "/images/categories/crochet-jewelry.jpg",
    },
    {
      label: "Crochet Jewellery",
      href: "/category/crochet-items?subcategory=crochet-jewellery",
      image: "/images/products/crochet-daisy-earrings.jpg",
    },
    {
      label: "Crochet Accessories",
      href: "/category/crochet-items?subcategory=crochet-fashion-accessories",
      image: "/images/products/crochet-rose-necklace.jpg",
    },
    {
      label: "Customize Crochet",
      href: "/customize-crochet",
      image: "/images/products/crochet-pearl-set.jpg",
      badge: "Custom",
    },
    {
      label: "Artificial Jewellery",
      href: "/category/artificial-jewellery",
      image: "/images/categories/artificial-jewelry.jpg",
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
    {
      label: "Scented Jars",
      href: "/category/candles?subcategory=scented-candles",
      image: "/images/products/rose-oud-jar-candle.jpg",
    },
    {
      label: "Table Decor",
      href: "/category/home-decor?subcategory=table-decor",
      image: "/images/products/fluted-ceramic-vase.jpg",
    },
  ];

  return (
    <div className="bg-[#FAF8FC]">
      {/* C. Full-Width Editorial Hero Banner + Visual Quick-Category Strip */}
      <section className="border-b border-[#EAE2F3] bg-[#FAF8FC]">
        <div className="relative overflow-hidden bg-[#2E1A47] text-[#FAF8FC]">
          {/* Right-aligned editorial photograph blended seamlessly into deep espresso */}
          <div className="absolute inset-0">
            <img
              src={hero?.imageUrl || "/images/hero-editorial.jpg"}
              alt="CuratedByPoosha editorial collection"
              className="w-full h-full object-cover object-center lg:object-right opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2E1A47] via-[#2E1A47]/88 to-[#2E1A47]/20" />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#C7B1DF]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{hero?.subtitle || "CROCHET ITEMS · ARTIFICIAL JEWELLERY · HOME DECOR · CANDLES"}</span>
                </div>

                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[56px] text-[#FAF8FC] leading-[1.06] tracking-tight max-w-2xl">
                  {hero?.title || "Beautiful Finds. Thoughtfully Curated."}
                </h1>

                <p className="text-sm sm:text-base text-[#EAE2F3]/90 leading-relaxed max-w-xl">
                  {hero?.description ||
                    "Discover handcrafted crochet details, timeless jewellery, tactile home decor and little things that make everyday living beautiful."}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link
                    href={hero?.ctaLink || "/shop"}
                    className="px-6 py-3.5 rounded-full bg-[#C7B1DF] text-[#2E1A47] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#FAF8FC] transition-colors inline-flex items-center gap-2"
                  >
                    <span>{hero?.ctaText || "Explore Collections"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={hero?.secondaryCtaLink || "/customize-crochet"}
                    className="px-6 py-3.5 rounded-full border border-[#C7B1DF]/70 text-[#FAF8FC] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#FAF8FC]/10 transition-colors"
                  >
                    {hero?.secondaryCtaText || "Customize Crochet"}
                  </Link>
                </div>
              </div>

              {/* Boutique Offer Seal */}
              <div className="lg:col-span-5 hidden lg:flex justify-end items-center pr-6">
                <Link
                  href="/shop"
                  className="w-36 h-36 rounded-full border border-[#C7B1DF]/70 bg-[#2E1A47]/75 backdrop-blur-md flex flex-col items-center justify-center text-center p-4 shadow-2xl hover:scale-105 transition-transform"
                >
                  <span className="text-[9px] uppercase tracking-[0.22em] text-[#C7B1DF]">
                    First Order
                  </span>
                  <span className="font-serif text-3xl text-[#FAF8FC] leading-tight mt-0.5">
                    10% Off
                  </span>
                  <span className="text-[10px] tracking-[0.16em] text-[#EAE2F3] mt-1">
                    WELCOME10
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Horizontal Scrollable Collection Strip (below hero banner) */}
        <HeroCategoryStrip cards={quickStripCards} />
      </section>

      {/* D. Shop by Category (4 Separate Curated Worlds) */}
      <section className="py-16 sm:py-22 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
              Curated Worlds
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2E1A47]">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-xs uppercase tracking-[0.18em] font-semibold text-[#2E1A47] border-b border-[#2E1A47] pb-1 self-start sm:self-auto hover:text-[#735F8C]"
          >
            View All Pieces
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group bg-white rounded-xl overflow-hidden border border-[#EAE2F3] hover:border-[#C7B1DF] transition-all flex flex-col"
            >
              <div className="aspect-[4/3] overflow-hidden bg-[#EAE2F3]">
                <img
                  src={cat.cardImage}
                  alt={cat.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-1.5">
                  <h3 className="font-serif text-2xl text-[#2E1A47]">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-[#4D3A66] leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#2E1A47] group-hover:gap-2.5 transition-all">
                  Explore Collection
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* E. New Arrivals */}
      <section className="py-16 bg-white/70 border-y border-[#EAE2F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
                Fresh From The Atelier
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#2E1A47]">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/shop?newArrivals=true"
              className="text-xs uppercase tracking-[0.18em] font-semibold text-[#2E1A47] border-b border-[#2E1A47] pb-1 self-start sm:self-auto hover:text-[#735F8C]"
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
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#C7B1DF]/50 bg-[#EAE2F3]">
              <img
                src={brandStory?.imageUrl || "/images/brand-story.jpg"}
                alt="CuratedByPoosha studio craftsmanship"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
              {brandStory?.subtitle || "THE CURATEDBYPOOSHA PHILOSOPHY"}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#2E1A47] leading-tight">
              {brandStory?.title || "Curated With Love, Chosen For You."}
            </h2>
            <p className="text-sm sm:text-base text-[#4D3A66] leading-relaxed">
              {brandStory?.description}
            </p>
            <div className="pt-2">
              <Link
                href={brandStory?.ctaLink || "/about"}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md border border-[#2E1A47] text-[#2E1A47] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#2E1A47] hover:text-[#FAF8FC] transition-colors"
              >
                <span>{brandStory?.ctaText || "Read Our Story"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* F. Best Sellers */}
      <section className="py-16 bg-white/70 border-y border-[#EAE2F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
                Most Loved Pieces
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#2E1A47]">
                Best Sellers
              </h2>
            </div>
            <Link
              href="/shop?bestSellers=true"
              className="text-xs uppercase tracking-[0.18em] font-semibold text-[#2E1A47] border-b border-[#2E1A47] pb-1 self-start sm:self-auto hover:text-[#735F8C]"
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
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl overflow-hidden bg-[#2E1A47] text-[#FAF8FC] grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#C7B1DF]">
              {featuredBanner?.subtitle || "LIMITED SEASONAL CURATION"}
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#FAF8FC] leading-tight">
              {featuredBanner?.title || "The Gifting & Festive Edit"}
            </h2>
            <p className="text-sm sm:text-base text-[#EAE2F3]/85 leading-relaxed">
              {featuredBanner?.description}
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={featuredBanner?.ctaLink || "/shop?featured=true"}
                className="px-6 py-3.5 rounded-md bg-[#C7B1DF] text-[#2E1A47] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#FAF8FC] transition-colors inline-flex items-center gap-2"
              >
                <span>{featuredBanner?.ctaText || "Shop Featured Edit"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              {featuredBanner?.secondaryCtaText && (
                <Link
                  href={featuredBanner.secondaryCtaLink || "/category/candles"}
                  className="px-6 py-3.5 rounded-md border border-[#C7B1DF]/50 text-[#FAF8FC] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#FAF8FC]/10 transition-colors"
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
      <section className="py-16 bg-[#EAE2F3]/40 border-y border-[#EAE2F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
              The Boutique Promise
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#2E1A47]">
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
                className="bg-[#FAF8FC] p-6 rounded-xl border border-[#EAE2F3] space-y-3"
              >
                <div className="w-10 h-10 rounded-full bg-[#EAE2F3] flex items-center justify-center text-[#2E1A47]">
                  <item.icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-xl text-[#2E1A47]">{item.title}</h3>
                <p className="text-xs text-[#4D3A66] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* J. Genuine Customer Reviews (Database-backed, no fake testimonials) */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
            Community Notes
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#2E1A47]">
            Customer Reviews
          </h2>
        </div>

        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white p-6 rounded-xl border border-[#EAE2F3] space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < rev.rating
                            ? "fill-[#C7B1DF] text-[#C7B1DF]"
                            : "text-[#EAE2F3]"
                        }`}
                      />
                    ))}
                  </div>
                  <h3 className="font-serif text-xl text-[#2E1A47]">{rev.title}</h3>
                  <p className="text-sm text-[#4D3A66] leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-[#EAE2F3] flex items-center justify-between text-xs text-[#735F8C]">
                  <span className="font-medium text-[#2E1A47]">{rev.authorName}</span>
                  <Link
                    href={`/product/${rev.product.slug}`}
                    className="underline underline-offset-2 hover:text-[#2E1A47]"
                  >
                    {rev.product.title}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-[#EAE2F3] p-8 sm:p-10 text-center max-w-2xl mx-auto space-y-3">
            <p className="font-serif text-2xl text-[#2E1A47]">
              Verified Buyer Stories Live Here
            </p>
            <p className="text-sm text-[#4D3A66] leading-relaxed">
              We only publish genuine, unedited customer reviews submitted on our product pages
              and approved by our studio team. Purchased a piece? Share your experience on any
              product page.
            </p>
            <Link
              href="/shop"
              className="inline-block mt-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#2E1A47] border-b border-[#2E1A47] pb-1"
            >
              Browse Collections
            </Link>
          </div>
        )}
      </section>

      {/* K. Instagram / Social Media Gallery */}
      <section className="py-16 bg-white/70 border-t border-[#EAE2F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
                {instaSection?.subtitle || "EDITORIAL MOMENTS"}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#2E1A47]">
                {instaSection?.title || "Inside Our World @curatedbypoosha"}
              </h2>
            </div>
            <a
              href={instaSection?.ctaLink || "https://instagram.com/curatedbypoosha"}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold text-[#2E1A47] border-b border-[#2E1A47] pb-1 self-start sm:self-auto"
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
                className="group relative aspect-square rounded-xl overflow-hidden bg-[#EAE2F3] border border-[#EAE2F3]"
              >
                <img
                  src={img.src}
                  alt={img.caption}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-[#2E1A47]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                  <span className="text-xs text-[#FAF8FC] font-medium">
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
