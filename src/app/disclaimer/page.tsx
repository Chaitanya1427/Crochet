import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { getNavigationData } from "@/lib/store-data";
import { buildPublicMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPublicMetadata({
  title: "Disclaimer",
  description:
    "Product variation, candle safety, artificial jewellery care, photography, and website information disclaimer for CuratedByPoosha.",
  path: "/disclaimer",
});

export default async function DisclaimerPage() {
  const { settings } = await getNavigationData();

  const sections = [
    {
      title: "1. Handcrafted & Small-Batch Craft Variations",
      body: "Many pieces at CuratedByPoosha—including crochet jewellery, bags, garlands, waist belts, home accents, and hand-poured candles—are crafted in small batches or finished by hand. Subtle variations in stitch tension, petal shape, dye lot, mirror placement, and wax texture are natural hallmarks of authentic artisanal work and are not defects.",
    },
    {
      title: "2. Colour, Lighting & Display Accuracy",
      body: "We photograph our products carefully to represent their true tones and textures. However, colours may appear slightly different depending on studio or natural daylight conditions and individual smartphone, tablet, or monitor colour calibration.",
    },
    {
      title: "3. Artificial Jewellery & Sensitivity Notice",
      body: "Our artificial jewellery and crochet jewellery use fashion alloys, stainless steel, gold/silver-tone plating, brass findings, glass kundan, mirrors, faux pearls, and cotton or silk threads—not solid gold or fine gemstones unless explicitly stated. Please store pieces dry and away from perfumes, sanitizers, or water, and discontinue use if you experience skin sensitivity.",
    },
    {
      title: "4. Candle Safety & Non-Edible Notice",
      body: "Always burn candles within sight on a heat-resistant, stable surface away from drafts, flammable decor, children, and pets. Trim cotton wicks to 5 mm before every lighting and never move a hot glass or brass container while wax is liquid. Festive sweet-inspired candles (such as laddoo, gujiya, cake, or dry-fruit designs) are decorative wax items only and are strictly non-edible.",
    },
    {
      title: "5. Pricing, Availability & Website Information",
      body: "All information on this website is provided in good faith for general shopping and informational purposes. While we strive for complete accuracy across descriptions, dimensions, stock counts, and Indian Rupee (INR) prices, we reserve the right to correct typographical errors, update availability, or adjust custom-order quotes prior to dispatch.",
    },
    {
      title: "6. External Links & Courier Timelines",
      body: "External links (such as our Instagram profile or courier tracking portals) lead to third-party services outside our direct control. Estimated delivery windows depend on serviceable PIN codes, artisan lead times for bespoke crochet orders, and third-party logistics schedules.",
    },
  ];

  return (
    <div className="bg-[#FFFDF8] py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="border-b border-[#F3E8FA] pb-6 space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
            Legal &amp; Safety Notice
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A]">
            Disclaimer
          </h1>
          <p className="text-xs sm:text-sm text-[#6F4B86]">
            Important product, safety, and general information notices for {settings.businessName}.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#F3E8FA] p-7 sm:p-9 space-y-6 text-sm text-[#6F4B86] leading-relaxed">
          {sections.map((section) => (
            <div key={section.title} className="space-y-1.5">
              <h2 className="font-serif text-xl sm:text-2xl text-[#5E2B7A]">
                {section.title}
              </h2>
              <p>{section.body}</p>
            </div>
          ))}

          <div className="pt-4 border-t border-[#F3E8FA] text-xs text-[#8A65A3]">
            Questions regarding product materials, allergy care, or safety instructions?{" "}
            <Link
              href="/contact"
              className="text-[#5E2B7A] font-semibold underline underline-offset-4 hover:text-[#9E58B8]"
            >
              Contact {settings.businessName}
            </Link>{" "}
            or email {settings.businessEmail}.
          </div>
        </div>
      </div>
    </div>
  );
}
