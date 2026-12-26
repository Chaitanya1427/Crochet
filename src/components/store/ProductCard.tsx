"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { useStore } from "@/components/Providers";
import { formatINR, getDiscountPercent, resolveVariantImageIndex } from "@/lib/format";

export interface ProductCardData {
  id: string;
  title: string;
  slug: string;
  price: number;
  originalPrice: number | null;
  stock: number;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isDemo?: boolean;
  category: { name: string; slug: string };
  subcategory?: { name: string; slug: string } | null;
  images: Array<{ url: string; alt: string }>;
  variants?: Array<{
    id: string;
    name: string;
    colorHex?: string | null;
    imageUrl?: string | null;
    priceDelta: number;
    stock: number;
  }>;
  reviews?: Array<{ rating: number }>;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addToCart, toggleWishlist, wishlistIds, setCartDrawerOpen } = useStore();
  const [adding, setAdding] = useState(false);
  const [previewVariantIdx, setPreviewVariantIdx] = useState(0);

  const isWishlisted = wishlistIds.includes(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const colorVariants =
    product.variants?.filter((v) => Boolean(v.colorHex)) ?? [];
  const activePreviewVariant = colorVariants[previewVariantIdx] ?? null;
  const resolvedPreviewIdx = resolveVariantImageIndex(
    activePreviewVariant,
    previewVariantIdx,
    colorVariants.length,
    product.images
  );
  const primaryImage =
    activePreviewVariant?.imageUrl ||
    (resolvedPreviewIdx >= 0 ? product.images[resolvedPreviewIdx]?.url : null) ||
    product.images[0]?.url ||
    "/images/categories/crochet-jewelry.jpg";
  const defaultVariant = activePreviewVariant ?? product.variants?.[0] ?? null;

  const avgRating =
    product.reviews && product.reviews.length > 0
      ? product.reviews.reduce((s, r) => s + r.rating, 0) / product.reviews.length
      : null;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    const ok = await addToCart(product.id, 1, defaultVariant?.id ?? null);
    setAdding(false);
    if (ok) {
      setCartDrawerOpen(true);
    }
  };

  return (
    <div className="group flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-[#F3E8FA]/50 border border-[#F3E8FA]">
        <Link href={`/product/${product.slug}`} className="block w-full h-full">
          <img
            src={primaryImage}
            alt={product.images[0]?.alt || product.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        {/* Top Left Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
          {discount > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#5E2B7A] text-[#FFFDF8] text-[10px] uppercase tracking-wider font-medium">
              {discount}% Off
            </span>
          )}
          {product.isNewArrival && discount === 0 && (
            <span className="px-2.5 py-1 rounded-full bg-[#FFFDF8]/90 text-[#5E2B7A] border border-[#D8B8EB] text-[10px] uppercase tracking-wider font-medium">
              New
            </span>
          )}
          {product.isBestSeller && (
            <span className="px-2.5 py-1 rounded-full bg-[#E7CFF2]/90 text-[#5E2B7A] text-[10px] uppercase tracking-wider font-medium">
              Best Seller
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-xs ${
            isWishlisted
              ? "bg-[#5E2B7A] text-[#E7CFF2]"
              : "bg-[#FFFDF8]/90 text-[#5E2B7A] hover:bg-white"
          }`}
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
        </button>

        {/* Quick Add Overlay (Desktop hover & always subtle on mobile) */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 lg:opacity-0 lg:translate-y-2 lg:group-hover:opacity-100 lg:group-hover:translate-y-0 transition-all duration-300">
          <button
            type="button"
            disabled={adding || product.stock <= 0}
            onClick={handleQuickAdd}
            className="pointer-events-auto w-full py-2.5 px-3 rounded-md bg-[#FFFDF8]/95 hover:bg-[#5E2B7A] text-[#5E2B7A] hover:text-[#FFFDF8] border border-[#D8B8EB] text-[11px] uppercase tracking-[0.14em] font-semibold flex items-center justify-center gap-1.5 backdrop-blur-xs transition-colors disabled:opacity-50"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {product.stock <= 0
              ? "Out of Stock"
              : adding
              ? "Adding..."
              : "Quick Add"}
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="pt-3.5 space-y-1 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#8A65A3]">
            <span className="truncate">{product.subcategory?.name || product.category.name}</span>
            {product.isDemo && (
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#F3E8FA] text-[#6F4B86] shrink-0">
                Sample
              </span>
            )}
          </div>
          <Link
            href={`/product/${product.slug}`}
            className="block mt-1 font-serif text-lg leading-snug text-[#5E2B7A] hover:text-[#8A65A3] transition-colors line-clamp-2"
          >
            {product.title}
          </Link>
          {colorVariants.length > 1 && (
            <div className="flex items-center gap-1.5 pt-1.5" aria-label="Available color options">
              {colorVariants.slice(0, 5).map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  title={v.name}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setPreviewVariantIdx(idx);
                  }}
                  className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                    idx === previewVariantIdx
                      ? "border-[#5E2B7A] ring-1 ring-[#5E2B7A] ring-offset-1 scale-110"
                      : "border-black/20 hover:scale-110"
                  }`}
                  style={{ backgroundColor: v.colorHex || "#5E2B7A" }}
                  aria-label={`Preview ${v.name}`}
                />
              ))}
              {colorVariants.length > 5 && (
                <span className="text-[10px] text-[#8A65A3]">
                  +{colorVariants.length - 5}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="pt-1 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-[#5E2B7A]">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-[#8A65A3] line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          {avgRating !== null && (
            <div className="flex items-center gap-1 text-xs text-[#6F4B86]">
              <Star className="w-3.5 h-3.5 fill-[#D8B8EB] text-[#D8B8EB]" />
              <span>{avgRating.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
