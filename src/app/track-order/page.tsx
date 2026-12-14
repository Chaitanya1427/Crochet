"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PackageCheck, Truck, Clock, CheckCircle2, Search } from "lucide-react";
import { formatINR } from "@/lib/format";

interface TrackedOrder {
  orderNumber: string;
  customerName: string;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  trackingNumber: string | null;
  trackingCarrier: string | null;
  trackingUrl: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productTitle: string;
    variantName: string | null;
    quantity: number;
    lineTotal: number;
    productImage: string;
  }>;
}

const STAGES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

function TrackOrderInner() {
  const sp = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(sp.get("orderNumber") || "");
  const [contact, setContact] = useState(sp.get("contact") || "");
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const performLookup = async (num: string, cont: string) => {
    if (!num.trim() || !cont.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(num.trim())}&contact=${encodeURIComponent(
          cont.trim()
        )}`
      );
      const data = await res.json();
      if (res.ok) {
        setOrder(data.order);
      } else {
        setOrder(null);
        setError(data.error || "Order not found");
      }
    } catch {
      setError("Network error while looking up order");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const num = sp.get("orderNumber");
    const cont = sp.get("contact");
    if (num && cont) {
      performLookup(num, cont);
    }
  }, [sp]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderNumber, contact);
  };

  const currentStageIndex = order ? STAGES.indexOf(order.status) : -1;

  return (
    <div className="bg-[#FAF8FC] min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
            Live Parcel Status
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#2E1A47]">
            Track Your Order
          </h1>
          <p className="text-sm text-[#4D3A66]">
            Enter your Order ID (e.g. CBP-2026-1001) and the email or mobile number used at checkout.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-[#EAE2F3] p-6 grid grid-cols-1 sm:grid-cols-12 gap-3"
        >
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order ID (CBP-...)"
            className="sm:col-span-5 px-3.5 py-3 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm uppercase"
          />
          <input
            type="text"
            required
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Email or Mobile Number"
            className="sm:col-span-5 px-3.5 py-3 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-2 py-3 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            {loading ? "..." : "Track"}
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800 text-center">
            {error}
          </div>
        )}

        {order && (
          <div className="bg-white rounded-2xl border border-[#C7B1DF] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EAE2F3]">
              <div>
                <h2 className="font-serif text-3xl text-[#2E1A47]">{order.orderNumber}</h2>
                <p className="text-xs text-[#735F8C]">
                  Delivering to {order.customerName} · {order.shippingCity}, {order.shippingState} - {order.shippingPincode}
                </p>
              </div>
              <span className="px-3.5 py-1.5 rounded-full bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-wider font-semibold">
                {order.status}
              </span>
            </div>

            {order.status !== "CANCELLED" && order.status !== "REFUNDED" && (
              <div className="grid grid-cols-5 gap-2 text-center pt-2">
                {[
                  { label: "Placed", icon: Clock },
                  { label: "Confirmed", icon: CheckCircle2 },
                  { label: "Packing", icon: PackageCheck },
                  { label: "Shipped", icon: Truck },
                  { label: "Delivered", icon: CheckCircle2 },
                ].map((st, idx) => {
                  const done = idx <= currentStageIndex;
                  return (
                    <div key={st.label} className="space-y-2">
                      <div
                        className={`w-9 h-9 rounded-full mx-auto flex items-center justify-center border ${
                          done
                            ? "bg-[#2E1A47] text-[#FAF8FC] border-[#2E1A47]"
                            : "bg-[#FAF8FC] text-[#735F8C] border-[#EAE2F3]"
                        }`}
                      >
                        <st.icon className="w-4 h-4" />
                      </div>
                      <p
                        className={`text-[11px] ${
                          done ? "font-semibold text-[#2E1A47]" : "text-[#735F8C]"
                        }`}
                      >
                        {st.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {order.trackingNumber && (
              <div className="p-4 rounded-lg bg-[#FAF8FC] border border-[#EAE2F3] flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <span className="text-[#735F8C]">Courier:</span>{" "}
                  <strong className="text-[#2E1A47]">{order.trackingCarrier || "Partner Courier"}</strong> ·{" "}
                  <span className="text-[#735F8C]">AWB:</span>{" "}
                  <strong className="text-[#2E1A47]">{order.trackingNumber}</strong>
                </div>
                {order.trackingUrl && (
                  <a
                    href={order.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-xs font-semibold text-[#2E1A47]"
                  >
                    Open Courier Tracking
                  </a>
                )}
              </div>
            )}

            <div className="space-y-3 pt-2 border-t border-[#EAE2F3]">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-sm">
                  <img
                    src={item.productImage}
                    alt={item.productTitle}
                    className="w-12 h-14 object-cover rounded bg-[#EAE2F3]"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-[#2E1A47]">{item.productTitle}</p>
                    <p className="text-xs text-[#735F8C]">Qty {item.quantity}</p>
                  </div>
                  <span className="font-medium">{formatINR(item.lineTotal)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-3 border-t border-[#EAE2F3] font-semibold text-[#2E1A47]">
                <span>Total ({order.paymentMethod})</span>
                <span>{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] bg-[#FAF8FC]" />}>
      <TrackOrderInner />
    </Suspense>
  );
}
