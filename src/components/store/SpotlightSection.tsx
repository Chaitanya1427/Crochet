import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard, type ProductCardData } from "./ProductCard";

export function SpotlightSection({
  products,
}: {
  products: ProductCardData[];
}) {
  return (
    <section className="pt-4 sm:pt-5 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4 mb-4 sm:mb-5">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#5E2B7A] leading-none tracking-tight">
          In the Spotlight
        </h2>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.18em] font-semibold text-[#5E2B7A] border-b border-[#9E58B8] pb-0.5 hover:text-[#9E58B8] transition-colors shrink-0"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
