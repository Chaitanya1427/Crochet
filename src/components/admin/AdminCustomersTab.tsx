"use client";

import React, { useState } from "react";
import { Download, Mail, MapPin, Trash2, UserCheck, X } from "lucide-react";
import { useStore } from "@/components/Providers";
import { formatINR } from "@/lib/format";
import { downloadCsv } from "@/lib/csv";

export interface AdminCustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  createdAt: string;
  addresses?: Array<{
    id: string;
    label: string;
    fullName: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    pincode: string;
    isDefault: boolean;
  }>;
  orders: Array<{
    id: string;
    orderNumber: string;
    totalAmount: number;
    status: string;
    paymentStatus?: string;
    createdAt?: string;
  }>;
}

export interface AdminContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface AdminSubscriber {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

export function AdminCustomersTab({
  customers,
  messages,
  subscribers,
  onReload,
}: {
  customers: AdminCustomerRecord[];
  messages: AdminContactMessage[];
  subscribers: AdminSubscriber[];
  onReload: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<AdminCustomerRecord | null>(null);

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.phone || "").includes(search)
  );

  const updateMessageStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "message", id, status }),
    });
    if (res.ok) {
      showToast("Inquiry status updated");
      await onReload();
    }
  };

  const deleteRecord = async (type: "message" | "subscriber", id: string) => {
    const res = await fetch(
      `/api/admin/customers?type=${type}&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      showToast(type === "subscriber" ? "Subscriber removed" : "Message deleted");
      await onReload();
    }
  };

  const exportSubscribers = () => {
    downloadCsv(
      `curatedbypoosha-subscribers-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Email", "Status", "Subscribed At"],
      subscribers.map((s) => [
        s.email,
        s.isActive ? "Active" : "Unsubscribed",
        new Date(s.createdAt).toISOString(),
      ])
    );
    showToast("Newsletter subscribers exported");
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Registered Customers Table */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#F3E8FA] overflow-hidden">
          <div className="p-4 border-b border-[#F3E8FA] flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl text-[#5E2B7A]">
              Customers ({filteredCustomers.length})
            </h2>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone..."
              className="w-full sm:w-56 px-3 py-1.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-xs"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFFDF8] border-b border-[#F3E8FA] text-xs uppercase text-[#8A65A3]">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Total Spent</th>
                  <th className="px-4 py-3 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3E8FA]">
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-xs text-[#8A65A3]">
                      No matching customers found.
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((c) => {
                    const total = c.orders.reduce((s, o) => s + o.totalAmount, 0);
                    return (
                      <tr key={c.id} className="hover:bg-[#FFFDF8]/60">
                        <td className="px-4 py-3">
                          <p className="font-medium text-[#5E2B7A]">{c.name}</p>
                          <p className="text-xs text-[#8A65A3]">
                            {c.email} {c.phone ? `· ${c.phone}` : ""}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs">{c.orders.length} order(s)</td>
                        <td className="px-4 py-3 font-medium">{formatINR(total)}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedCustomer(c)}
                            className="px-3 py-1 rounded border border-[#D8B8EB] text-xs hover:bg-[#5E2B7A] hover:text-[#FFFDF8] transition-colors"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Contact Inquiries & Newsletter Subscribers */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-[#F3E8FA] p-5 space-y-4">
            <h2 className="font-serif text-2xl text-[#5E2B7A]">
              Contact Inquiries ({messages.length})
            </h2>
            {messages.length === 0 ? (
              <p className="text-sm text-[#6F4B86]">No contact messages yet.</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className="p-3.5 rounded-lg bg-[#FFFDF8] border border-[#F3E8FA] text-xs space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#5E2B7A]">{m.subject}</p>
                        <p className="text-[#8A65A3]">
                          {m.name} ({m.email}) {m.phone ? `· ${m.phone}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <select
                          value={m.status}
                          onChange={(e) => updateMessageStatus(m.id, e.target.value)}
                          className="px-2 py-0.5 rounded border border-[#D8B8EB] bg-white text-[11px] font-medium text-[#5E2B7A]"
                        >
                          {["NEW", "READ", "REPLIED"].map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteRecord("message", m.id)}
                          className="p-1 text-red-700 hover:bg-red-50 rounded"
                          aria-label="Delete message"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[#6F4B86] leading-relaxed">{m.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-xl border border-[#F3E8FA] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl text-[#5E2B7A] flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#9E58B8]" />
                Newsletter ({subscribers.length})
              </h2>
              {subscribers.length > 0 && (
                <button
                  type="button"
                  onClick={exportSubscribers}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#D8B8EB] text-xs font-medium text-[#5E2B7A] hover:bg-[#F3E8FA]"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              )}
            </div>
            {subscribers.length === 0 ? (
              <p className="text-xs text-[#6F4B86]">No newsletter subscribers yet.</p>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1 text-xs">
                {subscribers.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between px-3 py-2 rounded bg-[#FFFDF8] border border-[#F3E8FA]"
                  >
                    <span className="font-medium text-[#5E2B7A] truncate">{s.email}</span>
                    <button
                      type="button"
                      onClick={() => deleteRecord("subscriber", s.id)}
                      className="text-red-700 hover:bg-red-50 p-1 rounded shrink-0"
                      aria-label="Remove subscriber"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Customer Detail Drawer/Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-[#5E2B7A]/50 flex items-center justify-center p-4">
          <div className="bg-[#FFFDF8] w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-[#D8B8EB] p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#F3E8FA] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#F3E8FA] flex items-center justify-center text-[#5E2B7A]">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif text-2xl text-[#5E2B7A]">{selectedCustomer.name}</h3>
                  <p className="text-xs text-[#8A65A3]">
                    {selectedCustomer.email}{" "}
                    {selectedCustomer.phone ? `· ${selectedCustomer.phone}` : ""}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-full hover:bg-[#F3E8FA]"
                aria-label="Close"
              >
                <X className="w-5 h-5 text-[#5E2B7A]" />
              </button>
            </div>

            {selectedCustomer.addresses && selectedCustomer.addresses.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs uppercase tracking-wider font-semibold text-[#8A65A3] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" /> Saved Addresses
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedCustomer.addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="p-3 rounded-lg bg-white border border-[#F3E8FA] text-xs space-y-0.5"
                    >
                      <p className="font-semibold text-[#5E2B7A]">
                        {addr.label} {addr.isDefault ? "(Default)" : ""}
                      </p>
                      <p>{addr.fullName} · {addr.phone}</p>
                      <p className="text-[#6F4B86]">
                        {addr.line1}, {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs uppercase tracking-wider font-semibold text-[#8A65A3]">
                Order History ({selectedCustomer.orders.length})
              </h4>
              {selectedCustomer.orders.length === 0 ? (
                <p className="text-xs text-[#6F4B86]">No orders placed yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedCustomer.orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-white border border-[#F3E8FA] text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#5E2B7A]">{ord.orderNumber}</p>
                        {ord.createdAt && (
                          <p className="text-[#8A65A3]">
                            {new Date(ord.createdAt).toLocaleDateString("en-IN")}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-[#5E2B7A]">{formatINR(ord.totalAmount)}</p>
                        <p className="text-[#8A65A3]">
                          {ord.status} {ord.paymentStatus ? `· ${ord.paymentStatus}` : ""}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
