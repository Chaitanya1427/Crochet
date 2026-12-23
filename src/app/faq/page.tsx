import React from "react";
import type { Metadata } from "next";
import { getNavigationData } from "@/lib/store-data";
import { safeJsonParse } from "@/lib/format";
import { buildPublicMetadata, safeJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPublicMetadata({
  title: "Frequently Asked Questions",
  description: "Answers on shipping across India, crochet jewelry care, candle safety, payments, and returns.",
  path: "/faq",
});

export default async function FaqPage() {
  const { settings } = await getNavigationData();
  const faqs = safeJsonParse<Array<{ q: string; a: string }>>(settings.faqJson, []);

  const faqLd =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: item.a,
            },
          })),
        }
      : null;

  return (
    <div className="bg-[#FFFDF8] py-14 sm:py-20">
      {faqLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqLd) }}
        />
      )}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="text-center space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
            Support & Guidance
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A]">
            Frequently Asked Questions
          </h1>
        </div>

        <div className="space-y-4">
          {faqs.map((item, idx) => (
            <div
              key={idx}
              className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-2"
            >
              <h2 className="font-serif text-2xl text-[#5E2B7A]">{item.q}</h2>
              <p className="text-sm text-[#6F4B86] leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
