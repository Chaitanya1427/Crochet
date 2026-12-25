"use client";

import React, { useMemo, useState } from "react";
import { Download, Eye, Printer, Search, X } from "lucide-react";
import { useStore } from "@/components/Providers";
import { formatINR } from "@/lib/format";
import { downloadCsv } from "@/lib/csv";

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingLine1: string;
  shippingLine2?: string | null;
  shippingCity: string;
  shippingState: string;
  shippingPincode: string;
  subtotal?: number;
  discountAmount?: number;
  shippingCharge?: number;
  couponCode?: string | null;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  trackingNumber: string | null;
  trackingCarrier: string | null;
  trackingUrl: string | null;
  notes?: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productTitle: string;
    variantName?: string | null;
    unitPrice?: number;
    quantity: number;
    lineTotal: number;
  }>;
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
  gstNumber = "",
  businessAddress = "",
}: {
  orders: AdminOrder[];
  onReload: () => Promise<void>;
  gstNumber?: string;
  businessAddress?: string;
}) {
  const { showToast } = useStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [editingOrder, setEditingOrder] = useState<AdminOrder | null>(null);
  const [viewingOrder, setViewingOrder] = useState<AdminOrder | null>(null);
  const [saving, setSaving] = useState(false);
  const [patchForm, setPatchForm] = useState({
    status: "CONFIRMED",
    paymentStatus: "PAID",
    trackingCarrier: "",
    trackingNumber: "",
    trackingUrl: "",
    notes: "",
  });

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (paymentFilter !== "ALL" && o.paymentStatus !== paymentFilter) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerEmail.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.shippingCity.toLowerCase().includes(q) ||
        o.shippingPincode.includes(q)
      );
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const startEdit = (order: AdminOrder) => {
    setEditingOrder(order);
    setPatchForm({
      status: order.status,
      paymentStatus: order.paymentStatus,
      trackingCarrier: order.trackingCarrier || "",
      trackingNumber: order.trackingNumber || "",
      trackingUrl: order.trackingUrl || "",
      notes: order.notes || "",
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

  const handleCancelAndRefund = async (order: AdminOrder) => {
    if (
      !confirm(
        `Cancel order ${order.orderNumber}, mark payment REFUNDED, and restore product stock?`
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "CANCELLED",
          paymentStatus: "REFUNDED",
        }),
      });
      if (res.ok) {
        showToast(`Order ${order.orderNumber} cancelled & restocked`);
        setEditingOrder(null);
        setViewingOrder(null);
        await onReload();
      } else {
        showToast("Failed to cancel & refund order", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  const exportCsv = () => {
    downloadCsv(
      `curatedbypoosha-orders-${new Date().toISOString().slice(0, 10)}.csv`,
      [
        "Order Number",
        "Date",
        "Customer",
        "Email",
        "Phone",
        "City",
        "State",
        "Pincode",
        "Items",
        "Total INR",
        "Payment Method",
        "Payment Status",
        "Order Status",
        "Tracking Number",
      ],
      filteredOrders.map((o) => [
        o.orderNumber,
        new Date(o.createdAt).toISOString(),
        o.customerName,
        o.customerEmail,
        o.customerPhone,
        o.shippingCity,
        o.shippingState,
        o.shippingPincode,
        o.items.map((i) => `${i.productTitle} x${i.quantity}`).join("; "),
        o.totalAmount,
        o.paymentMethod,
        o.paymentStatus,
        o.status,
        o.trackingNumber || "",
      ])
    );
    showToast("Orders exported to CSV");
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#8A65A3] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Order #, name, phone, PIN..."
              className="w-full pl-9 pr-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-xs text-[#5E2B7A]"
          >
            <option value="ALL">All Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-xs text-[#5E2B7A]"
          >
            <option value="ALL">All Payments</option>
            {PAYMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                Payment: {s}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#D8B8EB] bg-white text-xs font-medium text-[#5E2B7A] hover:bg-[#F3E8FA]"
        >
          <Download className="w-3.5 h-3.5" />
          Export Orders CSV
        </button>
      </div>

      {/* Orders Table */}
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
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#8A65A3]">
                  No orders match your filter.
                </td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-[#FFFDF8]/50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#5E2B7A]">{order.orderNumber}</p>
                    <p className="text-xs text-[#8A65A3]">
                      {new Date(order.createdAt).toLocaleDateString("en-IN")}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-medium text-[#5E2B7A]">{order.customerName}</p>
                    <p className="text-[#8A65A3]">
                      {order.customerEmail} · {order.customerPhone}
                    </p>
                    <p className="text-[#8A65A3]">
                      {order.shippingCity}, {order.shippingState} - {order.shippingPincode}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#6F4B86] max-w-xs">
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
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setViewingOrder(order)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E7CFF2] text-xs text-[#5E2B7A] hover:bg-[#F3E8FA]"
                      title="View Invoice"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Invoice
                    </button>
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

      {/* GST Invoice & Order Breakdown Modal */}
      {viewingOrder && (
        <div className="fixed inset-0 z-50 bg-[#5E2B7A]/50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#D8B8EB] p-6 sm:p-8 space-y-5">
            <div className="flex items-start justify-between border-b border-[#F3E8FA] pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#8A65A3]">
                  CuratedByPoosha · Order Invoice
                </p>
                <h3 className="font-serif text-3xl text-[#5E2B7A]">{viewingOrder.orderNumber}</h3>
                {gstNumber && (
                  <p className="text-xs text-[#8A65A3] mt-0.5">Studio GSTIN: {gstNumber}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D8B8EB] text-xs font-medium text-[#5E2B7A] hover:bg-[#F3E8FA]"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setViewingOrder(null)}
                  className="p-1.5 rounded-full hover:bg-[#F3E8FA]"
                >
                  <X className="w-5 h-5 text-[#5E2B7A]" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#FFFDF8] p-4 rounded-xl border border-[#F3E8FA]">
              <div className="space-y-1">
                <p className="uppercase tracking-wider text-[#8A65A3] font-semibold">Bill & Ship To</p>
                <p className="font-semibold text-[#5E2B7A] text-sm">{viewingOrder.customerName}</p>
                <p>{viewingOrder.shippingLine1}</p>
                {viewingOrder.shippingLine2 && <p>{viewingOrder.shippingLine2}</p>}
                <p>
                  {viewingOrder.shippingCity}, {viewingOrder.shippingState} -{" "}
                  {viewingOrder.shippingPincode}
                </p>
                <p className="text-[#6F4B86]">
                  {viewingOrder.customerPhone} · {viewingOrder.customerEmail}
                </p>
              </div>
              <div className="space-y-1 sm:text-right">
                <p className="uppercase tracking-wider text-[#8A65A3] font-semibold">Order Summary</p>
                <p>Date: {new Date(viewingOrder.createdAt).toLocaleString("en-IN")}</p>
                <p>
                  Status: <span className="font-semibold text-[#5E2B7A]">{viewingOrder.status}</span>
                </p>
                <p>
                  Payment: {viewingOrder.paymentMethod} ({viewingOrder.paymentStatus})
                </p>
                {viewingOrder.trackingNumber && (
                  <p>
                    Tracking: {viewingOrder.trackingCarrier || "Courier"} #{viewingOrder.trackingNumber}
                  </p>
                )}
              </div>
            </div>

            <div className="border border-[#F3E8FA] rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF6FC] border-b border-[#F3E8FA] text-[#8A65A3] uppercase">
                  <tr>
                    <th className="px-4 py-2.5">Item</th>
                    <th className="px-4 py-2.5 text-center">Qty</th>
                    <th className="px-4 py-2.5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3E8FA]">
                  {viewingOrder.items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-4 py-2.5">
                        <span className="font-medium text-[#5E2B7A]">{item.productTitle}</span>
                        {item.variantName && (
                          <span className="block text-[#8A65A3]">{item.variantName}</span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-center">{item.quantity}</td>
                      <td className="px-4 py-2.5 text-right font-medium">
                        {formatINR(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-end space-y-1 text-xs border-t border-[#F3E8FA] pt-3">
              {typeof viewingOrder.subtotal === "number" && (
                <p>Subtotal: {formatINR(viewingOrder.subtotal)}</p>
              )}
              {typeof viewingOrder.discountAmount === "number" && viewingOrder.discountAmount > 0 && (
                <p className="text-emerald-700">
                  Discount {viewingOrder.couponCode ? `(${viewingOrder.couponCode})` : ""}: -
                  {formatINR(viewingOrder.discountAmount)}
                </p>
              )}
              {typeof viewingOrder.shippingCharge === "number" && (
                <p>
                  Shipping:{" "}
                  {viewingOrder.shippingCharge === 0
                    ? "FREE"
                    : formatINR(viewingOrder.shippingCharge)}
                </p>
              )}
              <p className="text-base font-serif font-semibold text-[#5E2B7A] pt-1">
                Grand Total: {formatINR(viewingOrder.totalAmount)}
              </p>
            </div>

            {businessAddress && (
              <p className="text-[11px] text-[#8A65A3] border-t border-[#F3E8FA] pt-3">
                Dispatched from: {businessAddress}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Update Order & Tracking Modal */}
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

            <div>
              <label className="block text-xs text-[#6F4B86] mb-1">Internal Studio Note</label>
              <input
                type="text"
                value={patchForm.notes}
                onChange={(e) => setPatchForm({ ...patchForm, notes: e.target.value })}
                placeholder="Gift note or dispatch memo..."
                className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              {editingOrder.status !== "CANCELLED" && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleCancelAndRefund(editingOrder)}
                  className="px-4 py-2 rounded-md border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50"
                >
                  Cancel &amp; Refund
                </button>
              )}
              <div className="flex items-center gap-3 ml-auto">
                <button
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="px-4 py-2 rounded-md border border-[#D8B8EB] text-xs uppercase tracking-wider"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-semibold"
                >
                  {saving ? "Saving..." : "Save Order"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
