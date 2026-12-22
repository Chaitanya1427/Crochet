"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "CUSTOMER" | "ADMIN";
}

export interface CartItemUI {
  id: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  title: string;
  slug: string;
  categorySlug: string;
  categoryName: string;
  image: string;
  variantName: string | null;
  colorName: string | null;
  unitPrice: number;
  originalPrice: number | null;
  lineTotal: number;
  maxStock: number;
}

export interface CartSummaryUI {
  cartId: string | null;
  items: CartItemUI[];
  itemCount: number;
  subtotal: number;
  discountAmount: number;
  shippingCharge: number;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
  total: number;
  couponCode: string | null;
  couponDescription: string | null;
  couponError: string | null;
}

interface ToastItem {
  id: string;
  message: string;
  type: "success" | "error";
}

interface StoreContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  cart: CartSummaryUI;
  cartLoading: boolean;
  wishlistIds: string[];
  refreshAuth: () => Promise<void>;
  refreshCart: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  addToCart: (productId: string, quantity?: number, variantId?: string | null) => Promise<boolean>;
  updateCartQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  applyCoupon: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<void>;
  showToast: (message: string, type?: "success" | "error") => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
}

const EMPTY_CART: CartSummaryUI = {
  cartId: null,
  items: [],
  itemCount: 0,
  subtotal: 0,
  discountAmount: 0,
  shippingCharge: 0,
  freeShippingThreshold: 1499,
  amountToFreeShipping: 1499,
  total: 0,
  couponCode: null,
  couponDescription: null,
  couponError: null,
};

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartSummaryUI>(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const showToast = useCallback((message: string, type: "success" | "error" = "success") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const refreshCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCart(data);
      }
    } catch {
      // ignore transient error
    } finally {
      setCartLoading(false);
    }
  }, []);

  const refreshWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setWishlistIds((data.items || []).map((item: { productId: string }) => item.productId));
      } else {
        // Fallback to localStorage for guests
        const stored = typeof window !== "undefined" ? localStorage.getItem("cbp_guest_wishlist") : null;
        if (stored) {
          setWishlistIds(JSON.parse(stored));
        } else {
          setWishlistIds([]);
        }
      }
    } catch {
      setWishlistIds([]);
    }
  }, []);

  useEffect(() => {
    refreshAuth();
    refreshCart();
    refreshWishlist();
  }, [refreshAuth, refreshCart, refreshWishlist]);

  const addToCart = useCallback(
    async (productId: string, quantity = 1, variantId: string | null = null) => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, quantity, variantId }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not add item to bag", "error");
          return false;
        }
        setCart(data);
        showToast("Added to your shopping bag");
        return true;
      } catch {
        showToast("Network error while adding to bag", "error");
        return false;
      }
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      try {
        const res = await fetch("/api/cart", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId, quantity }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Could not update quantity", "error");
          return;
        }
        setCart(data);
      } catch {
        showToast("Could not update cart", "error");
      }
    },
    [showToast]
  );

  const removeFromCart = useCallback(
    async (itemId: string) => {
      try {
        const res = await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, {
          method: "DELETE",
        });
        const data = await res.json();
        if (res.ok) {
          setCart(data);
          showToast("Removed from your bag");
        }
      } catch {
        showToast("Could not remove item", "error");
      }
    },
    [showToast]
  );

  const applyCoupon = useCallback(
    async (code: string) => {
      try {
        const res = await fetch("/api/cart/coupon", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || "Invalid coupon code", "error");
          return { ok: false, error: data.error };
        }
        setCart(data);
        showToast(`Coupon ${code.toUpperCase()} applied`);
        return { ok: true };
      } catch {
        return { ok: false, error: "Network error" };
      }
    },
    [showToast]
  );

  const removeCoupon = useCallback(async () => {
    try {
      const res = await fetch("/api/cart/coupon", { method: "DELETE" });
      if (res.ok) {
        const data = await res.json();
        setCart(data);
        showToast("Coupon removed");
      }
    } catch {
      // ignore
    }
  }, [showToast]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (!user) {
        setWishlistIds((prev) => {
          const exists = prev.includes(productId);
          const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
          if (typeof window !== "undefined") {
            localStorage.setItem("cbp_guest_wishlist", JSON.stringify(next));
          }
          showToast(exists ? "Removed from wishlist" : "Saved to wishlist");
          return next;
        });
        return;
      }

      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        });
        const data = await res.json();
        if (res.ok) {
          setWishlistIds(data.wishlistIds);
          showToast(data.added ? "Saved to wishlist" : "Removed from wishlist");
        } else {
          showToast(data.error || "Could not update wishlist", "error");
        }
      } catch {
        showToast("Could not update wishlist", "error");
      }
    },
    [user, showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authLoading,
        cart,
        cartLoading,
        wishlistIds,
        refreshAuth,
        refreshCart,
        refreshWishlist,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        applyCoupon,
        removeCoupon,
        toggleWishlist,
        showToast,
        cartDrawerOpen,
        setCartDrawerOpen,
      }}
    >
      {children}

      {/* Editorial Toast Stack */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border text-sm transition-all ${
              toast.type === "error"
                ? "bg-[#5E2B7A] text-white border-[#E7CFF2]"
                : "bg-white text-[#5E2B7A] border-[#D8B8EB]"
            }`}
          >
            {toast.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-[#E7CFF2] shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#5E2B7A] shrink-0" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="opacity-60 hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
