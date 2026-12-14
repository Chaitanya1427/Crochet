"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";
import { useStore } from "@/components/Providers";
import { ProductCard, type ProductCardData } from "@/components/store/ProductCard";

export default function WishlistPage() {
  const { wishlistIds } = useStore();
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (wishlistIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetch(`/api/products?ids=${encodeURIComponent(wishlistIds.join(","))}`)
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [wishlistIds]);

  return (
    <div className="bg-[#FAF8FC] min-h-[70vh] py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-b border-[#EAE2F3] pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
              Saved For Later
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#2E1A47]">
              Your Wishlist
            </h1>
          </div>
          <p className="text-sm text-[#4D3A66]">
            {products.length} {products.length === 1 ? "saved piece" : "saved pieces"}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] rounded-xl bg-[#EAE2F3]/60 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EAE2F3] p-12 text-center max-w-xl mx-auto space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#EAE2F3] flex items-center justify-center mx-auto text-[#2E1A47]">
              <Heart className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-3xl text-[#2E1A47]">
              Your wishlist is waiting
            </h2>
            <p className="text-sm text-[#4D3A66]">
              Tap the heart icon on any crochet piece, jewelry set, decor accent, or scented candle to save it here.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.18em] font-semibold"
            >
              <span>Discover Pieces</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-7">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
