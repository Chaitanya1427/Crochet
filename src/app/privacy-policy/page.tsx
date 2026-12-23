import React from "react";
import type { Metadata } from "next";
import { getNavigationData } from "@/lib/store-data";
import { buildPublicMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPublicMetadata({
  title: "Privacy Policy",
  description: "How CuratedByPoosha protects and handles your personal and order information.",
  path: "/privacy-policy",
});

export default async function PrivacyPolicyPage() {
  const { settings } = await getNavigationData();

  return (
    <div className="bg-[#FFFDF8] py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="border-b border-[#F3E8FA] pb-6 space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
            Legal & Trust
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A]">
            Privacy Policy
          </h1>
        </div>
        <div className="bg-white rounded-2xl border border-[#F3E8FA] p-7 sm:p-9 space-y-4 text-sm text-[#6F4B86] leading-relaxed whitespace-pre-line">
          {settings.privacyPolicy}
        </div>
      </div>
    </div>
  );
}
