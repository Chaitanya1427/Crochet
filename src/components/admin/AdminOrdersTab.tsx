"use client";

import React, { useState } from "react";
import { useStore } from "@/components/Providers";
import { formatINR } from "@/lib/format";

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingLine1: string;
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
  items: Array<{ id: string; productTitle: string; quantity: number; lineTotal: number }>;
}

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
];

const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"];

export function AdminOrdersTab({
  orders,
  onReload,
}: {
  orders: AdminOrder[];
  onReload: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [editingOrder, setEditingOrder] = useState<AdminOrder | null>(null);
  const [saving, setSaving] = useState(false);
  const [patchForm, setPatchForm] = useState({
    status: "CONFIRMED",
    paymentStatus: "PAID",
    trackingCarrier: "",
    trackingNumber: "",
    trackingUrl: "",
  });

  const startEdit = (order: AdminOrder) => {
    setEditingOrder(order);
    setPatchForm({
      status: order.status,
      paymentStatus: order.paymentStatus,
      trackingCarrier: order.trackingCarrier || "",
      trackingNumber: order.trackingNumber || "",
      trackingUrl: order.trackingUrl || "",
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${editingOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patchForm),
      });
      if (res.ok) {
        showToast(`Order ${editingOrder.orderNumber} updated`);
        setEditingOrder(null);
        await onReload();
      } else {
        showToast("Failed to update order", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-[#F3E8FA] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FFFDF8] border-b border-[#F3E8FA] text-xs uppercase tracking-wider text-[#8A65A3]">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Order Status</th>
              <th className="px-4 py-3 text-right">Manage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3E8FA]">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#8A65A3]">
                  No orders placed yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FFFDF8]/50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#5E2B7A]">{order.orderNumber}</p>
                    <p className="text-xs text-[#8A65A3]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-medium text-[#5E2B7A]">{order.customerName}</p>
                    <p className="text-[#8A65A3]">{order.customerEmail}</p>
                    <p className="text-[#8A65A3]">
                      {order.shippingCity}, {order.shippingState} - {order.shippingPincode}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6F4B86]">
                    {order.items.map((i) => `${i.productTitle} × ${i.quantity}`).join(", ")}
                  </td>
                  <td className="px-4 py-3 font-semibold">{formatINR(order.totalAmount)}</td>
                  <td className="px-4 py-3 text-xs">
                    <span className="font-medium">{order.paymentMethod}</span>
                    <span className="block text-[#8A65A3]">{order.paymentStatus}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-1 rounded-full bg-[#F3E8FA] text-xs font-semibold text-[#5E2B7A]">
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => startEdit(order)}
                      className="px-3 py-1.5 rounded-md border border-[#D8B8EB] text-xs hover:bg-[#5E2B7A] hover:text-[#FFFDF8] transition-colors"
                    >
                      Update
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {editingOrder && (
        <div className="fixed inset-0 z-50 bg-[#5E2B7A]/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-[#FFFDF8] w-full max-w-lg rounded-2xl border border-[#D8B8EB] p-6 space-y-4"
          >
            <h3 className="font-serif text-3xl text-[#5E2B7A]">
              Manage {editingOrder.orderNumber}
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Order Status</label>
                <select
                  value={patchForm.status}
                  onChange={(e) => setPatchForm({ ...patchForm, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Payment Status</label>
                <select
                  value={patchForm.paymentStatus}
                  onChange={(e) =>
                    setPatchForm({ ...patchForm, paymentStatus: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                >
                  {PAYMENT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Courier Partner</label>
                <input
                  type="text"
                  value={patchForm.trackingCarrier}
                  onChange={(e) =>
                    setPatchForm({ ...patchForm, trackingCarrier: e.target.value })
                  }
                  placeholder="Delhivery / BlueDart"
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Tracking / AWB Number</label>
                <input
                  type="text"
                  value={patchForm.trackingNumber}
                  onChange={(e) =>
                    setPatchForm({ ...patchForm, trackingNumber: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#6F4B86] mb-1">Tracking Link (Optional)</label>
              <input
                type="url"
                value={patchForm.trackingUrl}
                onChange={(e) => setPatchForm({ ...patchForm, trackingUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingOrder(null)}
                className="px-4 py-2 rounded-md border border-[#D8B8EB] text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-semibold"
              >
                {saving ? "Saving..." : "Save Order"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
