"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Truck,
  RotateCcw,
  ShieldCheck,
  ZoomIn,
  X,
  Star,
  MapPin,
} from "lucide-react";
import { useStore } from "@/components/Providers";
import {
  formatINR,
  getDiscountPercent,
  resolveVariantImageIndex,
  safeJsonParse,
} from "@/lib/format";
import { ProductCard, type ProductCardData } from "./ProductCard";

interface ProductDetailData extends ProductCardData {
  shortDescription: string;
  description: string;
  sku: string;
  material: string;
  color: string;
  dimensions: string | null;
  weight: string | null;
  careInstructions: string | null;
  specifications: string;
  videoUrl?: string | null;
  variants: Array<{
    id: string;
    name: string;
    colorName: string | null;
    colorHex: string | null;
    imageUrl?: string | null;
    sku: string;
    priceDelta: number;
    stock: number;
  }>;
  reviews: Array<{
    id: string;
    authorName: string;
    rating: number;
    title: string;
    comment: string;
    isVerifiedPurchase: boolean;
    createdAt: string | Date;
  }>;
}

export function ProductDetailClient({
  product,
  related,
}: {
  product: ProductDetailData;
  related: ProductCardData[];
}) {
  const router = useRouter();
  const { addToCart, toggleWishlist, wishlistIds, setCartDrawerOpen, showToast, user } =
    useStore();

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    product.variants[0]?.id ?? null
  );
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Delivery Pincode Checker
  const [pincode, setPincode] = useState("");
  const [pincodeResult, setPincodeResult] = useState<{
    valid: boolean;
    message: string;
    estimatedDays?: string;
  } | null>(null);
  const [checkingPincode, setCheckingPincode] = useState(false);

  // Review Form
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    title: "",
    comment: "",
    authorName: user?.name || "",
    authorEmail: user?.email || "",
  });
  const [submittingReview, setSubmittingReview] = useState(false);

  // Recently Viewed Products
  const [recentlyViewed, setRecentlyViewed] = useState<ProductCardData[]>([]);

  useEffect(() => {
    try {
      const key = "cbp_recently_viewed";
      const existing: string[] = JSON.parse(localStorage.getItem(key) || "[]");
      const next = [product.id, ...existing.filter((id) => id !== product.id)].slice(0, 6);
      localStorage.setItem(key, JSON.stringify(next));

      const others = next.filter((id) => id !== product.id).slice(0, 4);
      if (others.length > 0) {
        fetch(`/api/products?ids=${encodeURIComponent(others.join(","))}`)
          .then((r) => r.json())
          .then((data) => {
            if (Array.isArray(data.products)) {
              setRecentlyViewed(data.products);
            }
          })
          .catch(() => {});
      }
    } catch {
      // ignore localStorage errors
    }
  }, [product.id]);

  const selectedVariant = product.variants.find((v) => v.id === selectedVariantId) ?? null;
  const effectivePrice = product.price + (selectedVariant?.priceDelta ?? 0);
  const effectiveOriginalPrice = product.originalPrice
    ? product.originalPrice + (selectedVariant?.priceDelta ?? 0)
    : null;
  const discount = getDiscountPercent(effectivePrice, effectiveOriginalPrice);
  const availableStock = selectedVariant ? selectedVariant.stock : product.stock;
  const isWishlisted = wishlistIds.includes(product.id);
  const specs = safeJsonParse<Record<string, string>>(product.specifications, {});
  const images =
    product.images.length > 0
      ? product.images
      : [{ url: "/images/categories/crochet-jewelry.jpg", alt: product.title }];

  const selectImageIndex = (nextIdx: number) => {
    const normalized = (nextIdx + images.length) % images.length;
    setShowVideo(false);
    setActiveImageIdx(normalized);
    if (product.variants.length > 1) {
      const matchedVar = product.variants.find(
        (v, vIdx) =>
          resolveVariantImageIndex(v, vIdx, product.variants.length, images) ===
          normalized
      );
      if (matchedVar) {
        setSelectedVariantId(matchedVar.id);
      }
    }
  };

  const goPrevImage = () => selectImageIndex(activeImageIdx - 1);
  const goNextImage = () => selectImageIndex(activeImageIdx + 1);

  const handleAddToCart = async () => {
    setAdding(true);
    const ok = await addToCart(product.id, quantity, selectedVariantId);
    setAdding(false);
    if (ok) setCartDrawerOpen(true);
  };

  const handleBuyNow = async () => {
    setAdding(true);
    const ok = await addToCart(product.id, quantity, selectedVariantId);
    setAdding(false);
    if (ok) router.push("/checkout");
  };

  const handleCheckPincode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode.trim()) return;
    setCheckingPincode(true);
    try {
      const res = await fetch(`/api/pincode?pincode=${encodeURIComponent(pincode.trim())}`);
      const data = await res.json();
      setPincodeResult(data);
    } catch {
      setPincodeResult({ valid: false, message: "Could not verify pincode right now." });
    } finally {
      setCheckingPincode(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating: reviewForm.rating,
          title: reviewForm.title,
          comment: reviewForm.comment,
          authorName: reviewForm.authorName || user?.name,
          authorEmail: reviewForm.authorEmail || user?.email,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Review submitted for moderation");
        setReviewForm({
          rating: 5,
          title: "",
          comment: "",
          authorName: user?.name || "",
          authorEmail: user?.email || "",
        });
      } else {
        showToast(data.error || "Could not submit review", "error");
      }
    } catch {
      showToast("Network error while submitting review", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="bg-[#FFFDF8] pb-24 sm:pb-16">
      {/* Breadcrumb */}
      <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 pt-6 pb-4 text-xs text-[#8A65A3] flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-[#5E2B7A]">
          Home
        </Link>
        <span>/</span>
        <Link href={`/category/${product.category.slug}`} className="hover:text-[#5E2B7A]">
          {product.category.name}
        </Link>
        {product.subcategory && (
          <>
            <span>/</span>
            <Link
              href={`/category/${product.category.slug}?subcategory=${product.subcategory.slug}`}
              className="hover:text-[#5E2B7A]"
            >
              {product.subcategory.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-[#5E2B7A] font-medium truncate">{product.title}</span>
      </div>

      {/* Main Product Section */}
      <section className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-4 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Image & Video Gallery (Amazon-style slider + vertical thumbnail rail) */}
          <div className="lg:col-span-6">
            <div className="flex flex-col-reverse sm:flex-row gap-3.5">
              {(images.length > 1 || product.videoUrl) && (
                <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-y-auto sm:w-20 sm:max-h-[560px] shrink-0 pb-1 sm:pb-0">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onMouseEnter={() => selectImageIndex(idx)}
                      onClick={() => selectImageIndex(idx)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                        !showVideo && activeImageIdx === idx
                          ? "border-[#5E2B7A] ring-2 ring-[#E7CFF2]"
                          : "border-[#F3E8FA] opacity-75 hover:opacity-100"
                      }`}
                      aria-label={`View image ${idx + 1} of ${images.length}`}
                    >
                      <img
                        src={img.url}
                        alt={img.alt}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                  {product.videoUrl && (
                    <button
                      type="button"
                      onClick={() => setShowVideo(true)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-lg border-2 bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-semibold flex items-center justify-center ${
                        showVideo ? "border-[#D8B8EB] ring-2 ring-[#E7CFF2]" : "border-transparent opacity-85 hover:opacity-100"
                      }`}
                    >
                      Video
                    </button>
                  )}
                </div>
              )}

              <div
                className="relative flex-1 aspect-[3/4] rounded-xl overflow-hidden bg-[#F3E8FA]/60 border border-[#F3E8FA] group select-none"
                onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
                onTouchEnd={(e) => {
                  if (touchStartX === null || images.length <= 1 || showVideo) return;
                  const endX = e.changedTouches[0]?.clientX ?? touchStartX;
                  const diff = endX - touchStartX;
                  if (diff > 40) goPrevImage();
                  else if (diff < -40) goNextImage();
                  setTouchStartX(null);
                }}
              >
                {showVideo && product.videoUrl ? (
                  <video
                    src={product.videoUrl}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover bg-black"
                  />
                ) : (
                  <>
                    <div
                      className="flex w-full h-full transition-transform duration-300 ease-out"
                      style={{ transform: `translateX(-${activeImageIdx * 100}%)` }}
                    >
                      {images.map((img, idx) => (
                        <div key={idx} className="w-full h-full shrink-0">
                          <img
                            src={img.url}
                            alt={img.alt || product.title}
                            className="w-full h-full object-cover cursor-zoom-in transition-transform duration-500 group-hover:scale-105"
                            onClick={() => setZoomOpen(true)}
                          />
                        </div>
                      ))}
                    </div>

                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            goPrevImage();
                          }}
                          className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#FFFDF8]/90 hover:bg-white text-[#5E2B7A] border border-[#D8B8EB] shadow-sm flex items-center justify-center transition-all sm:opacity-0 sm:group-hover:opacity-100"
                          aria-label="Previous image"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            goNextImage();
                          }}
                          className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#FFFDF8]/90 hover:bg-white text-[#5E2B7A] border border-[#D8B8EB] shadow-sm flex items-center justify-center transition-all sm:opacity-0 sm:group-hover:opacity-100"
                          aria-label="Next image"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                        <span className="absolute top-3.5 right-3.5 px-2.5 py-1 rounded-full bg-[#5E2B7A]/80 text-[#FFFDF8] text-[11px] font-medium tracking-wide backdrop-blur-xs">
                          {activeImageIdx + 1} / {images.length}
                        </span>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex sm:hidden items-center gap-1.5 bg-[#FFFDF8]/85 px-2.5 py-1 rounded-full">
                          {images.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => selectImageIndex(idx)}
                              className={`h-1.5 rounded-full transition-all ${
                                idx === activeImageIdx ? "w-4 bg-[#5E2B7A]" : "w-1.5 bg-[#D8B8EB]"
                              }`}
                              aria-label={`Slide ${idx + 1}`}
                            />
                          ))}
                        </div>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => setZoomOpen(true)}
                      className="absolute bottom-4 right-4 p-2.5 rounded-full bg-[#FFFDF8]/90 text-[#5E2B7A] border border-[#D8B8EB] shadow-xs hover:bg-white"
                      aria-label="Zoom image"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Product Details & Purchase Controls */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2 border-b border-[#F3E8FA] pb-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.22em] text-[#8A65A3]">
                  {product.category.name}
                  {product.subcategory ? ` · ${product.subcategory.name}` : ""}
                </span>
                {product.isDemo && (
                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#F3E8FA] text-[#6F4B86]">
                    Demo Sample Product
                  </span>
                )}
              </div>

              <h1 className="font-serif text-3xl sm:text-4xl text-[#5E2B7A] leading-tight">
                {product.title}
              </h1>

              <p className="text-sm text-[#6F4B86]">{product.shortDescription}</p>

              <div className="flex items-baseline gap-3 pt-2">
                <span className="text-2xl font-semibold text-[#5E2B7A]">
                  {formatINR(effectivePrice)}
                </span>
                {effectiveOriginalPrice && effectiveOriginalPrice > effectivePrice && (
                  <>
                    <span className="text-base text-[#8A65A3] line-through">
                      {formatINR(effectiveOriginalPrice)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#E7CFF2]/60 text-[#5E2B7A] text-xs font-semibold">
                      Save {discount}%
                    </span>
                  </>
                )}
              </div>
              <p className="text-[11px] text-[#8A65A3]">
                Inclusive of all taxes · SKU: {selectedVariant?.sku || product.sku}
              </p>
            </div>

            {/* Color & Style Options */}
            {product.variants.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs uppercase tracking-[0.18em] text-[#5E2B7A] font-semibold">
                  {product.variants.length > 1 ? "Color / Style:" : "Option:"}{" "}
                  <span className="font-normal text-[#6F4B86]">
                    {selectedVariant?.colorName || selectedVariant?.name}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((v, vIdx) => {
                    const active = v.id === selectedVariantId;
                    const resolvedIdx = resolveVariantImageIndex(
                      v,
                      vIdx,
                      product.variants.length,
                      images
                    );
                    const thumbUrl =
                      v.imageUrl || (resolvedIdx >= 0 ? images[resolvedIdx]?.url : null);
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(v.id);
                          setQuantity(1);
                          if (resolvedIdx >= 0) {
                            setShowVideo(false);
                            setActiveImageIdx(resolvedIdx);
                          }
                        }}
                        className={`px-3.5 py-2 rounded-lg border text-xs font-medium flex items-center gap-2 transition-all ${
                          active
                            ? "border-[#5E2B7A] bg-[#5E2B7A] text-[#FFFDF8] shadow-xs"
                            : "border-[#D8B8EB] bg-white text-[#5E2B7A] hover:border-[#5E2B7A]"
                        }`}
                      >
                        {thumbUrl ? (
                          <img
                            src={thumbUrl}
                            alt={v.name}
                            className="w-6 h-6 rounded object-cover border border-black/15 shrink-0"
                          />
                        ) : v.colorHex ? (
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: v.colorHex }}
                          />
                        ) : null}
                        <span>{v.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Stock & Quantity */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="inline-flex items-center border border-[#D8B8EB] rounded-md bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 text-[#5E2B7A] hover:bg-[#F3E8FA]/40"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-5 text-sm font-medium text-[#5E2B7A]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(availableStock || 1, q + 1))}
                  disabled={quantity >= availableStock}
                  className="p-3 text-[#5E2B7A] hover:bg-[#F3E8FA]/40 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <span
                className={`text-xs font-medium px-3 py-1 rounded-full ${
                  availableStock > 5
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : availableStock > 0
                    ? "bg-amber-50 text-amber-800 border border-amber-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                {availableStock > 5
                  ? `In Stock (${availableStock} available)`
                  : availableStock > 0
                  ? `Only ${availableStock} left — handcrafted batch`
                  : "Currently Out of Stock"}
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                disabled={adding || availableStock <= 0}
                onClick={handleAddToCart}
                className="flex-1 py-4 px-6 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#4A1F63] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                {availableStock <= 0 ? "Out of Stock" : adding ? "Adding..." : "Add to Bag"}
              </button>

              <button
                type="button"
                disabled={adding || availableStock <= 0}
                onClick={handleBuyNow}
                className="flex-1 py-4 px-6 rounded-md bg-[#D8B8EB] text-[#5E2B7A] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#A864C4] transition-colors disabled:opacity-50"
              >
                Buy Now
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`p-4 rounded-md border flex items-center justify-center transition-colors ${
                  isWishlisted
                    ? "bg-[#5E2B7A] border-[#5E2B7A] text-[#E7CFF2]"
                    : "bg-white border-[#D8B8EB] text-[#5E2B7A] hover:border-[#5E2B7A]"
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? "fill-current" : ""}`} />
              </button>
            </div>

            {/* Delivery Pincode Checker */}
            <div className="bg-white rounded-xl border border-[#F3E8FA] p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-semibold text-[#5E2B7A]">
                <MapPin className="w-4 h-4 text-[#8A65A3]" />
                <span>Check Delivery & COD Availability</span>
              </div>
              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter 6-digit PIN code (e.g. 560038)"
                  className="flex-1 px-3.5 py-2 rounded-md border border-[#D8B8EB] text-sm bg-[#FFFDF8] focus:outline-none focus:border-[#5E2B7A]"
                />
                <button
                  type="submit"
                  disabled={checkingPincode}
                  className="px-4 py-2 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-medium"
                >
                  {checkingPincode ? "Checking..." : "Check"}
                </button>
              </form>
              {pincodeResult && (
                <p
                  className={`text-xs ${
                    pincodeResult.valid ? "text-emerald-800" : "text-red-700"
                  }`}
                >
                  {pincodeResult.message}
                </p>
              )}
            </div>

            {/* Description & Specifications */}
            <div className="space-y-4 pt-2 border-t border-[#F3E8FA]">
              <div>
                <h2 className="font-serif text-2xl text-[#5E2B7A] mb-2">
                  The Story & Craft
                </h2>
                <p className="text-sm text-[#6F4B86] leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="bg-white rounded-xl border border-[#F3E8FA] divide-y divide-[#F3E8FA] text-sm">
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-[#8A65A3]">Material</span>
                  <span className="font-medium text-[#5E2B7A] text-right">{product.material}</span>
                </div>
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-[#8A65A3]">Color Palette</span>
                  <span className="font-medium text-[#5E2B7A] text-right">{product.color}</span>
                </div>
                {product.dimensions && (
                  <div className="px-4 py-2.5 flex justify-between gap-4">
                    <span className="text-[#8A65A3]">Dimensions</span>
                    <span className="font-medium text-[#5E2B7A] text-right">{product.dimensions}</span>
                  </div>
                )}
                {Object.entries(specs)
                  .filter(([k]) => k.toLowerCase() !== "weight")
                  .map(([k, v]) => (
                  <div key={k} className="px-4 py-2.5 flex justify-between gap-4">
                    <span className="text-[#8A65A3]">{k}</span>
                    <span className="font-medium text-[#5E2B7A] text-right">{v}</span>
                  </div>
                ))}
              </div>

              {product.careInstructions && (
                <div className="p-4 rounded-lg bg-[#F3E8FA]/50 border border-[#D8B8EB]/50 text-xs text-[#6F4B86]">
                  <span className="font-semibold text-[#5E2B7A] uppercase tracking-wider mr-1.5">
                    Care Note:
                  </span>
                  {product.careInstructions}
                </div>
              )}

              <div className="grid grid-cols-3 gap-3 pt-2 text-center text-[11px] text-[#6F4B86]">
                <div className="p-3 rounded-lg bg-white border border-[#F3E8FA] space-y-1">
                  <Truck className="w-4 h-4 mx-auto text-[#5E2B7A]" />
                  <p>Free shipping ₹1,499+</p>
                </div>
                <div className="p-3 rounded-lg bg-white border border-[#F3E8FA] space-y-1">
                  <RotateCcw className="w-4 h-4 mx-auto text-[#5E2B7A]" />
                  <p>7-day eligible returns</p>
                </div>
                <div className="p-3 rounded-lg bg-white border border-[#F3E8FA] space-y-1">
                  <ShieldCheck className="w-4 h-4 mx-auto text-[#5E2B7A]" />
                  <p>Razorpay & COD</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews Section */}
      <section className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-12 border-t border-[#F3E8FA]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-serif text-3xl text-[#5E2B7A]">
              Customer Reviews ({product.reviews.length})
            </h2>

            {product.reviews.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#F3E8FA] p-6 text-sm text-[#6F4B86]">
                No published reviews for this piece yet. Be the first to share your thoughts!
              </div>
            ) : (
              <div className="space-y-4">
                {product.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-white rounded-xl border border-[#F3E8FA] p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? "fill-[#D8B8EB] text-[#D8B8EB]"
                                : "text-[#F3E8FA]"
                            }`}
                          />
                        ))}
                      </div>
                      {rev.isVerifiedPurchase && (
                        <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800">
                          Verified Buyer
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif text-xl text-[#5E2B7A]">{rev.title}</h3>
                    <p className="text-sm text-[#6F4B86]">{rev.comment}</p>
                    <p className="text-xs text-[#8A65A3]">— {rev.authorName}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <form
              onSubmit={handleReviewSubmit}
              className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-4"
            >
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D8B8EB]" />
                <h3 className="font-serif text-2xl text-[#5E2B7A]">Write a Review</h3>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-[#8A65A3] mb-1.5">
                  Rating
                </label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                      className="p-1"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewForm.rating
                            ? "fill-[#D8B8EB] text-[#D8B8EB]"
                            : "text-[#F3E8FA]"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {!user && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={reviewForm.authorName}
                    onChange={(e) =>
                      setReviewForm((f) => ({ ...f, authorName: e.target.value }))
                    }
                    placeholder="Your Name"
                    className="px-3.5 py-2.5 rounded-md border border-[#D8B8EB] text-sm bg-[#FFFDF8]"
                  />
                  <input
                    type="email"
                    value={reviewForm.authorEmail}
                    onChange={(e) =>
                      setReviewForm((f) => ({ ...f, authorEmail: e.target.value }))
                    }
                    placeholder="Email (optional)"
                    className="px-3.5 py-2.5 rounded-md border border-[#D8B8EB] text-sm bg-[#FFFDF8]"
                  />
                </div>
              )}

              <input
                type="text"
                required
                value={reviewForm.title}
                onChange={(e) => setReviewForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Review headline"
                className="w-full px-3.5 py-2.5 rounded-md border border-[#D8B8EB] text-sm bg-[#FFFDF8]"
              />

              <textarea
                required
                rows={3}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                placeholder="Share your thoughts on craftsmanship, finish, or gifting..."
                className="w-full px-3.5 py-2.5 rounded-md border border-[#D8B8EB] text-sm bg-[#FFFDF8]"
              />

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#4A1F63]"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-12 border-t border-[#F3E8FA]">
          <h2 className="font-serif text-3xl text-[#5E2B7A] mb-8">
            You May Also Love
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Products */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-12 border-t border-[#F3E8FA]">
          <h2 className="font-serif text-3xl text-[#5E2B7A] mb-8">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {recentlyViewed.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Add-to-Bag Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 sm:hidden bg-[#FFFDF8]/95 backdrop-blur-md border-t border-[#D8B8EB] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#8A65A3] truncate max-w-[140px]">{product.title}</p>
          <p className="text-sm font-semibold text-[#5E2B7A]">
            {formatINR(effectivePrice)}
          </p>
        </div>
        <button
          type="button"
          disabled={adding || availableStock <= 0}
          onClick={handleAddToCart}
          className="px-6 py-3 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.14em] font-semibold disabled:opacity-50"
        >
          {availableStock <= 0 ? "Out of Stock" : adding ? "Adding..." : "Add to Bag"}
        </button>
      </div>

      {/* Lightbox Zoom Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#5E2B7A]/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-5 right-5 p-2 rounded-full bg-white text-[#5E2B7A] z-10"
            aria-label="Close zoom"
          >
            <X className="w-5 h-5" />
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrevImage();
                }}
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/95 text-[#5E2B7A] shadow-lg z-10 hover:bg-white"
                aria-label="Previous image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNextImage();
                }}
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-white/95 text-[#5E2B7A] shadow-lg z-10 hover:bg-white"
                aria-label="Next image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
              <span className="absolute bottom-5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white/90 text-[#5E2B7A] text-xs font-semibold">
                {activeImageIdx + 1} / {images.length}
              </span>
            </>
          )}
          <img
            src={images[activeImageIdx]?.url}
            alt={images[activeImageIdx]?.alt || product.title}
            className="max-h-[88vh] max-w-[92vw] object-contain rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
