import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getNavigationData } from "@/lib/store-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the story, philosophy, and artisanal craft behind CuratedByPoosha — an Indian luxury lifestyle boutique.",
};

export default async function AboutPage() {
  const { settings } = await getNavigationData();

  return (
    <div className="bg-[#FAF8FC]">
      <section className="py-16 sm:py-20 border-b border-[#EAE2F3] bg-white/60">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[#735F8C]">
            Our Atelier & Philosophy
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl text-[#2E1A47]">
            Curated With Love, Chosen For You.
          </h1>
          <p className="text-base sm:text-lg text-[#4D3A66] leading-relaxed">
            CuratedByPoosha was founded in India with a simple belief: everyday objects and personal
            adornments should feel thoughtful, tactile, and quietly timeless.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#C7B1DF]/60">
            <img
              src="/images/brand-story.jpg"
              alt="CuratedByPoosha craft studio"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-6 space-y-5">
          <h2 className="font-serif text-3xl sm:text-4xl text-[#2E1A47]">
            Four Distinct Worlds Under One Roof
          </h2>
          <p className="text-sm sm:text-base text-[#4D3A66] leading-relaxed">
            From delicate crochet jewellery, fashion accessories and handmade crochet home decor, to
            champagne-gold artificial jewellery, natural travertine and stoneware decor, and small-batch
            hand-poured soy candles — every piece at {settings.businessName} is crafted or curated with
            editorial restraint.
          </p>
          <p className="text-sm sm:text-base text-[#4D3A66] leading-relaxed">
            We partner with independent Indian artisans and pour our signature candle batches in
            Bengaluru, ensuring every parcel arrives wrapped with warmth and ready for gifting.
          </p>
          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.18em] font-semibold"
            >
              <span>Explore Our Collections</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
