"use client";

import React from "react";
import Link from "next/link";
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useStore } from "@/components/Providers";
import { formatINR } from "@/lib/format";

export function CartDrawer() {
  const {
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
  } = useStore();

  if (!cartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#2E1A47]/40 backdrop-blur-xs"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside className="relative w-full max-w-md bg-[#FAF8FC] h-full shadow-2xl flex flex-col border-l border-[#C7B1DF]/50">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#EAE2F3]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#2E1A47]" />
            <h2 className="font-serif text-2xl text-[#2E1A47]">
              Your Bag ({cart.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            className="p-1.5 text-[#735F8C] hover:text-[#2E1A47] rounded-full"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {cart.items.length > 0 && (
          <div className="px-6 py-3 bg-[#EAE2F3]/50 border-b border-[#EAE2F3] text-xs text-[#2E1A47]">
            {cart.amountToFreeShipping === 0 ? (
              <p className="font-medium">
                You have unlocked complimentary Pan-India shipping!
              </p>
            ) : (
              <p>
                Add <span className="font-semibold">{formatINR(cart.amountToFreeShipping)}</span> more
                for complimentary shipping.
              </p>
            )}
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#EAE2F3] flex items-center justify-center text-[#2E1A47]">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="font-serif text-2xl text-[#2E1A47]">Your bag is empty</p>
                <p className="text-sm text-[#735F8C] max-w-xs">
                  Explore our handcrafted crochet items, contemporary jewellery, decor, and candles.
                </p>
              </div>
              <Link
                href="/shop"
                onClick={() => setCartDrawerOpen(false)}
                className="px-6 py-3 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.16em] font-medium hover:bg-[#3F2561] transition-colors"
              >
                Explore Collections
              </Link>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 pb-5 border-b border-[#EAE2F3] last:border-b-0"
              >
                <Link
                  href={`/product/${item.slug}`}
                  onClick={() => setCartDrawerOpen(false)}
                  className="w-20 h-24 rounded-md overflow-hidden bg-[#EAE2F3] shrink-0"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setCartDrawerOpen(false)}
                        className="font-serif text-base text-[#2E1A47] leading-snug hover:underline"
                      >
                        {item.title}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-[#735F8C] hover:text-[#2E1A47] p-1"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {item.variantName && (
                      <p className="text-xs text-[#735F8C] mt-0.5">{item.variantName}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#C7B1DF] rounded-md bg-white">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 text-[#2E1A47] hover:bg-[#EAE2F3]/50"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-medium text-[#2E1A47]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.maxStock}
                        className="p-1.5 text-[#2E1A47] hover:bg-[#EAE2F3]/50 disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-[#2E1A47]">
                      {formatINR(item.lineTotal)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <div className="p-6 bg-white border-t border-[#EAE2F3] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#4D3A66]">
                <span>Subtotal</span>
                <span>{formatINR(cart.subtotal)}</span>
              </div>
              {cart.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({cart.couponCode})</span>
                  <span>-{formatINR(cart.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4D3A66]">
                <span>Shipping</span>
                <span>
                  {cart.shippingCharge === 0 ? "Complimentary" : formatINR(cart.shippingCharge)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#2E1A47] pt-2 border-t border-[#EAE2F3]">
                <span>Total</span>
                <span>{formatINR(cart.total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={() => setCartDrawerOpen(false)}
                className="py-3 text-center rounded-md border border-[#2E1A47] text-[#2E1A47] text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#EAE2F3]/50 transition-colors"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartDrawerOpen(false)}
                className="py-3 text-center rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.14em] font-semibold hover:bg-[#3F2561] transition-colors inline-flex items-center justify-center gap-1.5"
              >
                Checkout
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
