"use client";

import React, { useState } from "react";
import { Trash2, Plus, Upload } from "lucide-react";
import { useStore } from "@/components/Providers";

export function AdminCouponsTab({
  coupons,
  onReload,
}: {
  coupons: Array<{
    id: string;
    code: string;
    description: string | null;
    discountType: string;
    discountValue: number;
    minOrderValue: number;
    usageLimit: number | null;
    usedCount: number;
    isActive: boolean;
  }>;
  onReload: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [form, setForm] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE",
    discountValue: 10,
    minOrderValue: 500,
    maxDiscount: "",
    usageLimit: "",
    expiresAt: "",
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      showToast(`Coupon ${data.coupon.code} created`);
      setForm({
        code: "",
        description: "",
        discountType: "PERCENTAGE",
        discountValue: 10,
        minOrderValue: 500,
        maxDiscount: "",
        usageLimit: "",
        expiresAt: "",
      });
      await onReload();
    } else {
      showToast(data.error || "Could not create coupon", "error");
    }
  };

  const toggleCoupon = async (id: string, isActive: boolean) => {
    await fetch(`/api/admin/coupons/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    await onReload();
  };

  const deleteCoupon = async (id: string) => {
    await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    showToast("Coupon deleted");
    await onReload();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-xl border border-[#F3E8FA] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
      >
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Coupon Code *</label>
          <input
            type="text"
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            placeholder="POOSHA15"
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm uppercase"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Type</label>
          <select
            value={form.discountType}
            onChange={(e) => setForm({ ...form, discountType: e.target.value })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          >
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="FIXED">Fixed Amount (₹)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Value *</label>
          <input
            type="number"
            required
            min={1}
            value={form.discountValue}
            onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Min Order (₹)</label>
          <input
            type="number"
            value={form.minOrderValue}
            onChange={(e) => setForm({ ...form, minOrderValue: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[#6F4B86] mb-1">Description</label>
          <input
            type="text"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="15% off festive collection"
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Expiry Date</label>
          <input
            type="date"
            value={form.expiresAt}
            onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <button
          type="submit"
          className="py-2.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          Create Coupon
        </button>
      </form>

      <div className="bg-white rounded-xl border border-[#F3E8FA] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FFFDF8] border-b border-[#F3E8FA] text-xs uppercase text-[#8A65A3]">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Min Order</th>
              <th className="px-4 py-3">Usage</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3E8FA]">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 font-semibold text-[#5E2B7A]">
                  {c.code}
                  {c.description && (
                    <span className="block text-xs font-normal text-[#8A65A3]">
                      {c.description}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {c.discountType === "PERCENTAGE"
                    ? `${c.discountValue}%`
                    : `₹${c.discountValue}`}
                </td>
                <td className="px-4 py-3">₹{c.minOrderValue}</td>
                <td className="px-4 py-3 text-xs">
                  {c.usedCount} / {c.usageLimit ?? "∞"}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleCoupon(c.id, c.isActive)}
                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      c.isActive
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {c.isActive ? "Active" : "Paused"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => deleteCoupon(c.id)}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminHomepageTab({
  sections,
  announcements,
  onReload,
}: {
  sections: Array<{
    id: string;
    key: string;
    title: string;
    subtitle: string | null;
    description: string | null;
    imageUrl: string | null;
    ctaText: string | null;
    ctaLink: string | null;
  }>;
  announcements: Array<{
    id: string;
    text: string;
    linkUrl: string | null;
    linkText: string | null;
    sortOrder: number;
    isActive: boolean;
  }>;
  onReload: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [newAnn, setNewAnn] = useState({ text: "", linkUrl: "/shop", linkText: "Shop Now" });
  const [editingSections, setEditingSections] = useState<Record<string, typeof sections[number]>>(
    Object.fromEntries(sections.map((s) => [s.key, s]))
  );

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/homepage", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "announcement", ...newAnn }),
    });
    if (res.ok) {
      showToast("Announcement added");
      setNewAnn({ text: "", linkUrl: "/shop", linkText: "Shop Now" });
      await onReload();
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    await fetch("/api/admin/homepage", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "announcement", action: "delete", id }),
    });
    await onReload();
  };

  const handleSaveSection = async (key: string) => {
    const s = editingSections[key];
    if (!s) return;
    const res = await fetch("/api/admin/homepage", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(s),
    });
    if (res.ok) {
      showToast(`Saved "${key}" section`);
      await onReload();
    }
  };

  const handleSectionImageUpload = async (key: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const upRes = await fetch("/api/upload", { method: "POST", body: fd });
    const upData = await upRes.json();
    if (upRes.ok && upData.url) {
      setEditingSections((prev) => ({
        ...prev,
        [key]: { ...prev[key], imageUrl: upData.url },
      }));
      showToast("Image uploaded — click Save Section to publish");
    }
  };

  return (
    <div className="space-y-8">
      {/* Announcement Bar Manager */}
      <div className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-4">
        <h3 className="font-serif text-2xl text-[#5E2B7A]">Announcement Bar</h3>
        <form onSubmit={handleSaveAnnouncement} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={newAnn.text}
            onChange={(e) => setNewAnn({ ...newAnn, text: e.target.value })}
            placeholder="Promotional banner text..."
            className="sm:col-span-6 px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
          <input
            type="text"
            value={newAnn.linkUrl}
            onChange={(e) => setNewAnn({ ...newAnn, linkUrl: e.target.value })}
            placeholder="/shop"
            className="sm:col-span-2 px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
          <input
            type="text"
            value={newAnn.linkText}
            onChange={(e) => setNewAnn({ ...newAnn, linkText: e.target.value })}
            placeholder="Explore"
            className="sm:col-span-2 px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
          <button
            type="submit"
            className="sm:col-span-2 py-2 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase font-semibold"
          >
            Add
          </button>
        </form>

        <div className="space-y-2">
          {announcements.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-[#FFFDF8] border border-[#F3E8FA] text-sm"
            >
              <span>{a.text}</span>
              <button
                type="button"
                onClick={() => handleDeleteAnnouncement(a.id)}
                className="text-red-700 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Homepage Editable Banners */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {["hero", "brand_story", "featured_banner"].map((key) => {
          const sec = editingSections[key];
          if (!sec) return null;
          return (
            <div
              key={key}
              className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-serif text-2xl text-[#5E2B7A] capitalize">
                  {key.replace("_", " ")}
                </h4>
                <label className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#F3E8FA] text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleSectionImageUpload(key, f);
                    }}
                  />
                </label>
              </div>
              {sec.imageUrl && (
                <img
                  src={sec.imageUrl}
                  alt={sec.title}
                  className="w-full h-36 object-cover rounded-lg border border-[#F3E8FA]"
                />
              )}
              <input
                type="text"
                value={sec.title}
                onChange={(e) =>
                  setEditingSections((p) => ({
                    ...p,
                    [key]: { ...p[key], title: e.target.value },
                  }))
                }
                placeholder="Headline"
                className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
              />
              <textarea
                rows={2}
                value={sec.description || ""}
                onChange={(e) =>
                  setEditingSections((p) => ({
                    ...p,
                    [key]: { ...p[key], description: e.target.value },
                  }))
                }
                placeholder="Description"
                className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
              />
              <button
                type="button"
                onClick={() => handleSaveSection(key)}
                className="px-5 py-2 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-semibold"
              >
                Save Section
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function AdminSettingsTab({
  initialSettings,
  onReload,
}: {
  initialSettings: Record<string, unknown>;
  onReload: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const parsedFaqs = (() => {
    try {
      const list = JSON.parse(String(initialSettings.faqJson || "[]"));
      return Array.isArray(list) ? (list as Array<{ q: string; a: string }>) : [];
    } catch {
      return [];
    }
  })();

  const [faqs, setFaqs] = useState<Array<{ q: string; a: string }>>(parsedFaqs);
  const [form, setForm] = useState({
    businessName: String(initialSettings.businessName || "CuratedByPoosha"),
    businessEmail: String(initialSettings.businessEmail || ""),
    supportPhone: String(initialSettings.supportPhone || ""),
    whatsappNumber: String(initialSettings.whatsappNumber || ""),
    businessAddress: String(initialSettings.businessAddress || ""),
    gstNumber: String(initialSettings.gstNumber || ""),
    shippingFlatRate: Number(initialSettings.shippingFlatRate ?? 99),
    freeShippingThreshold: Number(initialSettings.freeShippingThreshold ?? 1499),
    codEnabled: Boolean(initialSettings.codEnabled ?? true),
    codFee: Number(initialSettings.codFee ?? 49),
    instagramUrl: String(initialSettings.instagramUrl || ""),
    pinterestUrl: String(initialSettings.pinterestUrl || ""),
    facebookUrl: String(initialSettings.facebookUrl || ""),
    privacyPolicy: String(initialSettings.privacyPolicy || ""),
    termsConditions: String(initialSettings.termsConditions || ""),
    shippingPolicy: String(initialSettings.shippingPolicy || ""),
    returnPolicy: String(initialSettings.returnPolicy || ""),
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, faqJson: faqs }),
    });
    if (res.ok) {
      showToast("Store settings, FAQs & policies saved");
      await onReload();
    } else {
      showToast("Could not save settings", "error");
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-5"
    >
      <h3 className="font-serif text-2xl text-[#5E2B7A]">
        Business, Shipping & Legal Configuration
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Business Name</label>
          <input
            type="text"
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Business Email</label>
          <input
            type="email"
            value={form.businessEmail}
            onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Support Phone</label>
          <input
            type="text"
            value={form.supportPhone}
            onChange={(e) => setForm({ ...form, supportPhone: e.target.value })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">GSTIN</label>
          <input
            type="text"
            value={form.gstNumber}
            onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-[#6F4B86] mb-1">Business Address</label>
        <input
          type="text"
          value={form.businessAddress}
          onChange={(e) => setForm({ ...form, businessAddress: e.target.value })}
          className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Flat Shipping (₹)</label>
          <input
            type="number"
            value={form.shippingFlatRate}
            onChange={(e) => setForm({ ...form, shippingFlatRate: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Free Shipping Threshold (₹)</label>
          <input
            type="number"
            value={form.freeShippingThreshold}
            onChange={(e) =>
              setForm({ ...form, freeShippingThreshold: Number(e.target.value) })
            }
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">COD Fee (₹)</label>
          <input
            type="number"
            value={form.codFee}
            onChange={(e) => setForm({ ...form, codFee: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <label className="flex items-center gap-2 text-sm pt-4">
          <input
            type="checkbox"
            checked={form.codEnabled}
            onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })}
            className="accent-[#5E2B7A]"
          />
          Enable COD
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Privacy Policy</label>
          <textarea
            rows={4}
            value={form.privacyPolicy}
            onChange={(e) => setForm({ ...form, privacyPolicy: e.target.value })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-xs"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Terms & Conditions</label>
          <textarea
            rows={4}
            value={form.termsConditions}
            onChange={(e) => setForm({ ...form, termsConditions: e.target.value })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-xs"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Shipping Policy</label>
          <textarea
            rows={4}
            value={form.shippingPolicy}
            onChange={(e) => setForm({ ...form, shippingPolicy: e.target.value })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-xs"
          />
        </div>
        <div>
          <label className="block text-xs text-[#6F4B86] mb-1">Return & Refund Policy</label>
          <textarea
            rows={4}
            value={form.returnPolicy}
            onChange={(e) => setForm({ ...form, returnPolicy: e.target.value })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-xs"
          />
        </div>
      </div>

      {/* Social Media & WhatsApp */}
      <div className="pt-4 border-t border-[#F3E8FA] space-y-3">
        <h4 className="font-serif text-xl text-[#5E2B7A]">Social Profiles & WhatsApp Concierge</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs text-[#6F4B86] mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6F4B86] mb-1">Instagram URL</label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6F4B86] mb-1">Pinterest URL</label>
            <input
              type="url"
              value={form.pinterestUrl}
              onChange={(e) => setForm({ ...form, pinterestUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs text-[#6F4B86] mb-1">Facebook URL</label>
            <input
              type="url"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-xs"
            />
          </div>
        </div>
      </div>

      {/* Live FAQ Builder */}
      <div className="pt-4 border-t border-[#F3E8FA] space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-serif text-xl text-[#5E2B7A]">Storefront FAQ Items ({faqs.length})</h4>
          <button
            type="button"
            onClick={() => setFaqs((prev) => [...prev, { q: "", a: "" }])}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-[#D8B8EB] text-xs font-medium text-[#5E2B7A] hover:bg-[#F3E8FA]"
          >
            <Plus className="w-3.5 h-3.5" />
            Add FAQ
          </button>
        </div>
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div key={idx} className="p-3.5 rounded-lg bg-[#FFFDF8] border border-[#F3E8FA] space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={faq.q}
                  onChange={(e) =>
                    setFaqs((prev) => prev.map((it, i) => (i === idx ? { ...it, q: e.target.value } : it)))
                  }
                  placeholder="Question"
                  className="flex-1 px-3 py-1.5 rounded border border-[#D8B8EB] bg-white text-xs font-medium"
                />
                <button
                  type="button"
                  onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                  className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                  aria-label="Delete FAQ"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <textarea
                rows={2}
                value={faq.a}
                onChange={(e) =>
                  setFaqs((prev) => prev.map((it, i) => (i === idx ? { ...it, a: e.target.value } : it)))
                }
                placeholder="Answer"
                className="w-full px-3 py-1.5 rounded border border-[#D8B8EB] bg-white text-xs"
              />
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="px-6 py-3 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-semibold"
      >
        Save All Settings
      </button>
    </form>
  );
}
