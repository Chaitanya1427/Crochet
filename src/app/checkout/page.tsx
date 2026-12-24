"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  CreditCard,
  Smartphone,
  Landmark,
  Banknote,
  CheckCircle2,
  AlertTriangle,
  Lock,
} from "lucide-react";
import { useStore } from "@/components/Providers";
import { formatINR, INDIAN_STATES } from "@/lib/format";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, cart, refreshCart, showToast } = useStore();

  const [step, setStep] = useState<"details" | "simulate" | "success">("details");
  const [submitting, setSubmitting] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<
    "UPI" | "CARD" | "NETBANKING" | "COD"
  >("UPI");

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    shippingLine1: "",
    shippingLine2: "",
    shippingCity: "",
    shippingState: "Karnataka",
    shippingPincode: "",
    notes: "",
  });

  const [pendingOrder, setPendingOrder] = useState<{
    order: {
      id: string;
      orderNumber: string;
      totalAmount: number;
      customerEmail: string;
      paymentMethod: string;
      paymentStatus: string;
      status: string;
    };
    razorpay?: { orderId: string; amount: number; currency: string; configured: boolean; keyId: string | null };
  } | null>(null);

  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        customerName: f.customerName || user.name,
        customerEmail: f.customerEmail || user.email,
        customerPhone: f.customerPhone || user.phone || "",
      }));

      fetch("/api/account/addresses")
        .then((r) => (r.ok ? r.json() : { addresses: [] }))
        .then((data) => {
          const list: SavedAddress[] = data.addresses || [];
          setSavedAddresses(list);
          const def = list.find((a) => a.isDefault) || list[0];
          if (def) {
            setForm((f) => ({
              ...f,
              customerName: def.fullName,
              customerPhone: def.phone,
              shippingLine1: def.line1,
              shippingLine2: def.line2 || "",
              shippingCity: def.city,
              shippingState: def.state,
              shippingPincode: def.pincode,
            }));
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const codFee = paymentMethod === "COD" ? 49 : 0;
  const finalPayable = cart.total + codFee;

  const loadRazorpayScript = () =>
    new Promise<boolean>((resolve) => {
      if (typeof window !== "undefined" && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Please verify your checkout information", "error");
        setSubmitting(false);
        return;
      }

      if (data.paymentMode === "COD") {
        await refreshCart();
        setPendingOrder({ order: data.order });
        setStep("success");
        setSubmitting(false);
        return;
      }

      if (data.paymentMode === "RAZORPAY_LIVE" && data.razorpay?.keyId) {
        const loaded = await loadRazorpayScript();
        if (!loaded || !window.Razorpay) {
          showToast("Unable to load Razorpay payment widget.", "error");
          setSubmitting(false);
          return;
        }

        const rzp = new window.Razorpay({
          key: data.razorpay.keyId,
          amount: data.razorpay.amount,
          currency: data.razorpay.currency,
          name: "CuratedByPoosha",
          description: `Order ${data.order.orderNumber}`,
          order_id: data.razorpay.orderId,
          prefill: {
            name: form.customerName,
            email: form.customerEmail,
            contact: form.customerPhone,
          },
          theme: { color: "#5E2B7A" },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: data.order.id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok) {
              await refreshCart();
              setPendingOrder({ order: verifyData.order });
              setStep("success");
            } else {
              showToast(verifyData.error || "Payment verification failed", "error");
            }
          },
        });
        rzp.open();
        setSubmitting(false);
        return;
      }

      // Razorpay keys are not set in .env -> clear Test Simulation Mode
      setPendingOrder({ order: data.order, razorpay: data.razorpay });
      setStep("simulate");
    } catch {
      showToast("Network error during checkout", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulatedPayment = async (action: "success" | "fail") => {
    if (!pendingOrder) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: pendingOrder.order.id,
          simulateAction: action,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        await refreshCart();
        setPendingOrder({ order: data.order });
        setStep("success");
      } else {
        showToast(data.error || "Payment was declined", "error");
      }
    } catch {
      showToast("Verification error", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (step === "success" && pendingOrder) {
    return (
      <div className="bg-[#FFFDF8] min-h-[75vh] py-16 px-4">
        <div className="max-w-xl mx-auto bg-white rounded-2xl border border-[#D8B8EB] p-8 sm:p-10 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto text-emerald-700">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
            Thank You For Your Order
          </p>
          <h1 className="font-serif text-4xl text-[#5E2B7A]">
            Order Confirmed
          </h1>
          <p className="text-sm text-[#6F4B86]">
            Order Reference:{" "}
            <span className="font-semibold text-[#5E2B7A]">
              {pendingOrder.order.orderNumber}
            </span>
          </p>
          <div className="p-4 rounded-lg bg-[#FFFDF8] border border-[#F3E8FA] text-xs text-[#6F4B86] space-y-1">
            <p>
              Amount: <strong className="text-[#5E2B7A]">{formatINR(pendingOrder.order.totalAmount)}</strong>
            </p>
            <p>
              Payment Method: <strong className="text-[#5E2B7A]">{pendingOrder.order.paymentMethod}</strong> ({pendingOrder.order.paymentStatus})
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-3">
            <Link
              href={`/track-order?orderNumber=${encodeURIComponent(pendingOrder.order.orderNumber)}&contact=${encodeURIComponent(pendingOrder.order.customerEmail)}`}
              className="flex-1 py-3.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.16em] font-semibold"
            >
              Track Order
            </Link>
            <Link
              href="/shop"
              className="flex-1 py-3.5 rounded-md border border-[#D8B8EB] text-[#5E2B7A] text-xs uppercase tracking-[0.16em] font-semibold"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (step === "simulate" && pendingOrder) {
    return (
      <div className="bg-[#FFFDF8] min-h-[75vh] py-16 px-4">
        <div className="max-w-lg mx-auto bg-white rounded-2xl border border-[#D8B8EB] p-8 space-y-6">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <AlertTriangle className="w-5 h-5 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">Razorpay Sandbox Simulation Mode</p>
              <p className="mt-1 leading-relaxed">
                Live Razorpay API keys (<code>RAZORPAY_KEY_ID</code> and{" "}
                <code>RAZORPAY_KEY_SECRET</code>) are not configured in <code>.env</code> yet.
                You can test payment verification below without charging real funds.
              </p>
            </div>
          </div>

          <div className="space-y-1 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8A65A3]">
              Order {pendingOrder.order.orderNumber}
            </p>
            <h2 className="font-serif text-3xl text-[#5E2B7A]">
              Pay {formatINR(pendingOrder.order.totalAmount)}
            </h2>
            <p className="text-xs text-[#6F4B86]">
              Selected Mode: {paymentMethod} · Gateway Order: {pendingOrder.razorpay?.orderId}
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSimulatedPayment("success")}
              className="w-full py-3.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#4A1F63]"
            >
              {submitting ? "Verifying..." : "Simulate Successful Payment"}
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSimulatedPayment("fail")}
              className="w-full py-3 rounded-md border border-[#E7CFF2] text-[#5E2B7A] text-xs uppercase tracking-[0.18em]"
            >
              Simulate Failed Payment
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="bg-[#FFFDF8] min-h-[70vh] py-20 px-4 text-center space-y-4">
        <h1 className="font-serif text-4xl text-[#5E2B7A]">Your bag is empty</h1>
        <p className="text-sm text-[#6F4B86]">Add items to your bag before checking out.</p>
        <button
          type="button"
          onClick={() => router.push("/shop")}
          className="px-6 py-3 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.16em]"
        >
          Browse Collections
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFDF8] py-12 sm:py-16">
      <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
        <div className="border-b border-[#F3E8FA] pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
              Secure Checkout
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A] mt-1">
              Delivery & Payment
            </h1>
          </div>
          {!user && (
            <p className="text-xs text-[#6F4B86]">
              Checking out as Guest ·{" "}
              <Link href="/login" className="underline font-medium text-[#5E2B7A]">
                Sign in for saved addresses
              </Link>
            </p>
          )}
        </div>

        <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Form */}
          <div className="lg:col-span-7 space-y-8">
            {savedAddresses.length > 0 && (
              <div className="bg-white rounded-xl border border-[#F3E8FA] p-5 space-y-3">
                <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[#5E2B7A]">
                  Use Saved Address
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          customerName: addr.fullName,
                          customerPhone: addr.phone,
                          shippingLine1: addr.line1,
                          shippingLine2: addr.line2 || "",
                          shippingCity: addr.city,
                          shippingState: addr.state,
                          shippingPincode: addr.pincode,
                        }))
                      }
                      className="text-left p-3 rounded-lg border border-[#D8B8EB] hover:border-[#5E2B7A] text-xs space-y-1"
                    >
                      <p className="font-semibold text-[#5E2B7A]">{addr.label}</p>
                      <p className="text-[#6F4B86] truncate">{addr.line1}</p>
                      <p className="text-[#8A65A3]">
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-4">
              <h2 className="font-serif text-2xl text-[#5E2B7A]">
                1. Contact & Shipping Address
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6F4B86] mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6F4B86] mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={form.customerEmail}
                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6F4B86] mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6F4B86] mb-1">Postal PIN Code *</label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={form.shippingPincode}
                    onChange={(e) => setForm({ ...form, shippingPincode: e.target.value })}
                    placeholder="560038"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">
                  House / Flat / Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={form.shippingLine1}
                  onChange={(e) => setForm({ ...form, shippingLine1: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">
                  Landmark / Apartment Area (Optional)
                </label>
                <input
                  type="text"
                  value={form.shippingLine2}
                  onChange={(e) => setForm({ ...form, shippingLine2: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#6F4B86] mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={form.shippingCity}
                    onChange={(e) => setForm({ ...form, shippingCity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6F4B86] mb-1">State *</label>
                  <select
                    value={form.shippingState}
                    onChange={(e) => setForm({ ...form, shippingState: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">
                  Gift Note or Delivery Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Include a handwritten gift card message..."
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
                />
              </div>
            </div>

            {/* Payment Selection */}
            <div className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl text-[#5E2B7A]">
                  2. Payment Method
                </h2>
                <span className="inline-flex items-center gap-1 text-xs text-[#8A65A3]">
                  <Lock className="w-3.5 h-3.5" />
                  256-bit Encrypted
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: "UPI" as const,
                    label: "UPI (GPay, PhonePe, Paytm)",
                    sub: "Powered by Razorpay",
                    icon: Smartphone,
                  },
                  {
                    id: "CARD" as const,
                    label: "Credit / Debit Cards",
                    sub: "Visa, Mastercard, RuPay",
                    icon: CreditCard,
                  },
                  {
                    id: "NETBANKING" as const,
                    label: "Net Banking",
                    sub: "All major Indian banks",
                    icon: Landmark,
                  },
                  {
                    id: "COD" as const,
                    label: "Cash on Delivery (COD)",
                    sub: "+₹49 COD handling fee",
                    icon: Banknote,
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`p-4 rounded-xl border text-left flex items-start gap-3 transition-all ${
                      paymentMethod === opt.id
                        ? "border-[#5E2B7A] bg-[#FFFDF8] ring-1 ring-[#5E2B7A]"
                        : "border-[#F3E8FA] hover:border-[#D8B8EB]"
                    }`}
                  >
                    <opt.icon className="w-5 h-5 text-[#5E2B7A] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-[#5E2B7A]">{opt.label}</p>
                      <p className="text-xs text-[#8A65A3] mt-0.5">{opt.sub}</p>
                    </div>
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#8A65A3]">
                We never store raw card details. Online payments are verified server-side via Razorpay signatures and webhooks.
              </p>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-5 sticky top-28">
              <h2 className="font-serif text-2xl text-[#5E2B7A]">
                Order Summary ({cart.itemCount})
              </h2>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {cart.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-14 h-16 object-cover rounded bg-[#F3E8FA]"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#5E2B7A] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-[#8A65A3]">
                        Qty {item.quantity}
                        {item.variantName ? ` · ${item.variantName}` : ""}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-[#5E2B7A]">
                      {formatINR(item.lineTotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-4 border-t border-[#F3E8FA] text-sm">
                <div className="flex justify-between text-[#6F4B86]">
                  <span>Subtotal</span>
                  <span>{formatINR(cart.subtotal)}</span>
                </div>
                {cart.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({cart.couponCode})</span>
                    <span>-{formatINR(cart.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#6F4B86]">
                  <span>Shipping</span>
                  <span>
                    {cart.shippingCharge === 0
                      ? "Complimentary"
                      : formatINR(cart.shippingCharge)}
                  </span>
                </div>
                {codFee > 0 && (
                  <div className="flex justify-between text-[#6F4B86]">
                    <span>COD Handling Fee</span>
                    <span>{formatINR(codFee)}</span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-semibold text-[#5E2B7A] pt-3 border-t border-[#F3E8FA]">
                  <span>Total Payable</span>
                  <span>{formatINR(finalPayable)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#4A1F63] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <ShieldCheck className="w-4 h-4" />
                {submitting
                  ? "Creating Order..."
                  : paymentMethod === "COD"
                  ? `Place COD Order · ${formatINR(finalPayable)}`
                  : `Pay Securely · ${formatINR(finalPayable)}`}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
