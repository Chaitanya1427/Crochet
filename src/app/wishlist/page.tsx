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
    <div className="bg-[#FFFDF8] min-h-[70vh] py-12 sm:py-16">
      <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
        <div className="border-b border-[#F3E8FA] pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
              Saved For Later
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A]">
              Your Wishlist
            </h1>
          </div>
          <p className="text-sm text-[#6F4B86]">
            {products.length} {products.length === 1 ? "saved piece" : "saved pieces"}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] rounded-xl bg-[#F3E8FA]/60 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#F3E8FA] p-12 text-center max-w-xl mx-auto space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#F3E8FA] flex items-center justify-center mx-auto text-[#5E2B7A]">
              <Heart className="w-6 h-6" />
            </div>
            <h2 className="font-serif text-3xl text-[#5E2B7A]">
              Your wishlist is waiting
            </h2>
            <p className="text-sm text-[#6F4B86]">
              Tap the heart icon on any crochet piece, jewelry set, decor accent, or scented candle to save it here.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.18em] font-semibold"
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
