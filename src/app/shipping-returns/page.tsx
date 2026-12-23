import React from "react";
import type { Metadata } from "next";
import { getNavigationData } from "@/lib/store-data";
import { formatINR } from "@/lib/format";
import { buildPublicMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildPublicMetadata({
  title: "Shipping & Returns Policy",
  description: "Pan-India shipping timelines, rates, and 7-day return & exchange policy at CuratedByPoosha.",
  path: "/shipping-returns",
});

export default async function ShippingReturnsPage() {
  const { settings } = await getNavigationData();

  return (
    <div className="bg-[#FFFDF8] py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="border-b border-[#F3E8FA] pb-6 space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
            Delivery & Care
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A]">
            Shipping & Returns Policy
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
          <div className="bg-white rounded-xl border border-[#F3E8FA] p-4">
            <p className="text-xs text-[#8A65A3]">Standard Shipping</p>
            <p className="font-serif text-2xl text-[#5E2B7A] mt-1">
              {formatINR(settings.shippingFlatRate)}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-[#F3E8FA] p-4">
            <p className="text-xs text-[#8A65A3]">Free Shipping Above</p>
            <p className="font-serif text-2xl text-[#5E2B7A] mt-1">
              {formatINR(settings.freeShippingThreshold)}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-[#F3E8FA] p-4">
            <p className="text-xs text-[#8A65A3]">Cash on Delivery</p>
            <p className="font-serif text-2xl text-[#5E2B7A] mt-1">
              {settings.codEnabled ? formatINR(settings.codFee) : "Unavailable"}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#F3E8FA] p-7 sm:p-9 space-y-6 text-sm text-[#6F4B86] leading-relaxed">
          <div>
            <h2 className="font-serif text-2xl text-[#5E2B7A] mb-2">Shipping Policy</h2>
            <p className="whitespace-pre-line">{settings.shippingPolicy}</p>
          </div>
          <div className="pt-4 border-t border-[#F3E8FA]">
            <h2 className="font-serif text-2xl text-[#5E2B7A] mb-2">Return & Refund Policy</h2>
            <p className="whitespace-pre-line">{settings.returnPolicy}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
