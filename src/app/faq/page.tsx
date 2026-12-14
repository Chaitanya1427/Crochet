import React from "react";
import type { Metadata } from "next";
import { getNavigationData } from "@/lib/store-data";
import { safeJsonParse } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers on shipping across India, crochet jewelry care, candle safety, payments, and returns.",
};

export default async function FaqPage() {
  const { settings } = await getNavigationData();
  const faqs = safeJsonParse<Array<{ q: string; a: string }>>(settings.faqJson, []);

  return (
    <div className="bg-[#FAF8FC] py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="text-center space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
            Support & Guidance
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#2E1A47]">
            Frequently Asked Questions
          </h1>
        </div>

        <div className="space-y-4">
          {faqs.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-[#EAE2F3] p-6 space-y-2"
            >
              <h2 className="font-serif text-2xl text-[#2E1A47]">{item.q}</h2>
              <p className="text-sm text-[#4D3A66] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
