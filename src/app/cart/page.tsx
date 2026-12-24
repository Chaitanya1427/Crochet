"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Minus, Plus, Trash2, Tag, ArrowRight, ShoppingBag } from "lucide-react";
import { useStore } from "@/components/Providers";
import { formatINR } from "@/lib/format";

export default function CartPage() {
  const {
    cart,
    cartLoading,
    updateCartQuantity,
    removeFromCart,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState("");
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    setCouponMessage(null);
    const res = await applyCoupon(couponInput.trim());
    setApplying(false);
    if (!res.ok) {
      setCouponMessage(res.error || "Could not apply coupon");
    } else {
      setCouponInput("");
    }
  };

  return (
    <div className="bg-[#FFFDF8] min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
        <div className="border-b border-[#F3E8FA] pb-6 mb-10">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
            CuratedByPoosha Bag
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A] mt-1">
            Shopping Cart
          </h1>
        </div>

        {cartLoading ? (
          <div className="h-64 rounded-xl bg-[#F3E8FA]/40 animate-pulse" />
        ) : cart.items.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#F3E8FA] p-12 text-center max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#F3E8FA] flex items-center justify-center mx-auto text-[#5E2B7A]">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <h2 className="font-serif text-3xl text-[#5E2B7A]">
              Your shopping bag is empty
            </h2>
            <p className="text-sm text-[#6F4B86]">
              Explore handmade crochet items, contemporary artificial jewellery, home decor, and scented soy candles.
            </p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.18em] font-semibold"
            >
              <span>Shop All Collections</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Cart Items */}
            <div className="lg:col-span-8 space-y-4">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border border-[#F3E8FA] p-4 sm:p-5 flex gap-4 sm:gap-6"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    className="w-24 h-28 sm:w-28 sm:h-32 rounded-lg overflow-hidden bg-[#F3E8FA] shrink-0"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-[#8A65A3]">
                          {item.categoryName}
                        </p>
                        <Link
                          href={`/product/${item.slug}`}
                          className="font-serif text-xl text-[#5E2B7A] hover:underline"
                        >
                          {item.title}
                        </Link>
                        {item.variantName && (
                          <p className="text-xs text-[#6F4B86] mt-1">
                            Option: {item.variantName}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="p-1.5 text-[#8A65A3] hover:text-[#5E2B7A]"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
                      <div className="inline-flex items-center border border-[#D8B8EB] rounded-md bg-[#FFFDF8]">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          className="p-2 text-[#5E2B7A]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-4 text-sm font-medium text-[#5E2B7A]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="p-2 text-[#5E2B7A] disabled:opacity-40"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-base font-semibold text-[#5E2B7A]">
                          {formatINR(item.lineTotal)}
                        </p>
                        <p className="text-xs text-[#8A65A3]">
                          {formatINR(item.unitPrice)} each
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary & Coupon */}
            <div className="lg:col-span-4 space-y-5">
              <div className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-5">
                <h2 className="font-serif text-2xl text-[#5E2B7A]">Order Summary</h2>

                {/* Coupon Box */}
                <div className="space-y-2 pb-4 border-b border-[#F3E8FA]">
                  {cart.couponCode && cart.discountAmount > 0 ? (
                    <div className="flex items-center justify-between px-3.5 py-2.5 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                      <div className="flex items-center gap-2">
                        <Tag className="w-3.5 h-3.5" />
                        <span className="font-semibold">{cart.couponCode} applied</span>
                      </div>
                      <button
                        type="button"
                        onClick={removeCoupon}
                        className="underline hover:no-underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Coupon code (e.g. WELCOME10)"
                        className="flex-1 px-3 py-2 rounded-md border border-[#D8B8EB] text-xs uppercase bg-[#FFFDF8]"
                      />
                      <button
                        type="submit"
                        disabled={applying}
                        className="px-4 py-2 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-medium"
                      >
                        {applying ? "..." : "Apply"}
                      </button>
                    </form>
                  )}
                  {(couponMessage || cart.couponError) && (
                    <p className="text-xs text-red-700">
                      {couponMessage || cart.couponError}
                    </p>
                  )}
                </div>

                <div className="space-y-2.5 text-sm">
                  <div className="flex justify-between text-[#6F4B86]">
                    <span>Subtotal</span>
                    <span>{formatINR(cart.subtotal)}</span>
                  </div>
                  {cart.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Coupon Discount</span>
                      <span>-{formatINR(cart.discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#6F4B86]">
                    <span>Estimated Shipping</span>
                    <span>
                      {cart.shippingCharge === 0
                        ? "Complimentary"
                        : formatINR(cart.shippingCharge)}
                    </span>
                  </div>
                  {cart.amountToFreeShipping > 0 && (
                    <p className="text-xs text-[#8A65A3]">
                      Add {formatINR(cart.amountToFreeShipping)} more for free shipping.
                    </p>
                  )}
                  <div className="flex justify-between text-lg font-semibold text-[#5E2B7A] pt-3 border-t border-[#F3E8FA]">
                    <span>Payable Total</span>
                    <span>{formatINR(cart.total)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="w-full py-4 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#4A1F63] transition-colors flex items-center justify-center gap-2"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
