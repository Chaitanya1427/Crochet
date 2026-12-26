"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, Upload, X, Download } from "lucide-react";
import { useStore } from "@/components/Providers";
import { formatINR } from "@/lib/format";
import { downloadCsv } from "@/lib/csv";

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  subcategories: Array<{ id: string; name: string; slug: string }>;
}

export interface AdminProduct {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  originalPrice: number | null;
  sku: string;
  material: string;
  color: string;
  dimensions: string | null;
  weight: string | null;
  careInstructions: string | null;
  stock: number;
  lowStockThreshold: number;
  isFeatured: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  isDemo: boolean;
  videoUrl?: string | null;
  categoryId: string;
  subcategoryId: string | null;
  category: { id: string; name: string };
  subcategory?: { id: string; name: string } | null;
  images: Array<{ id?: string; url: string; alt: string; isPrimary?: boolean }>;
  variants: Array<{
    id?: string;
    name: string;
    colorName?: string | null;
    colorHex?: string | null;
    imageUrl?: string | null;
    sku?: string;
    priceDelta: number;
    stock: number;
  }>;
}

const EMPTY_FORM = {
  id: "",
  title: "",
  shortDescription: "",
  description: "",
  price: 999,
  originalPrice: "",
  sku: "",
  material: "Mercerized Cotton & Brass",
  color: "Warm Ivory",
  dimensions: "",
  weight: "",
  careInstructions: "",
  stock: 10,
  lowStockThreshold: 5,
  categoryId: "",
  subcategoryId: "",
  isFeatured: false,
  isBestSeller: false,
  isNewArrival: true,
  isActive: true,
  isDemo: false,
  videoUrl: "",
  images: [] as Array<{ url: string; alt: string; isPrimary?: boolean }>,
  variants: [] as Array<{
    name: string;
    colorName?: string | null;
    colorHex?: string | null;
    imageUrl?: string | null;
    priceDelta: number;
    stock: number;
  }>,
};

export function AdminProductsTab({
  products,
  categories,
  onReload,
}: {
  products: AdminProduct[];
  categories: AdminCategory[];
  onReload: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState("ALL");

  const openNew = () => {
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0]?.id || "",
      subcategoryId: categories[0]?.subcategories[0]?.id || "",
    });
    setModalOpen(true);
  };

  const openEdit = (p: AdminProduct) => {
    setForm({
      id: p.id,
      title: p.title,
      shortDescription: p.shortDescription,
      description: p.description,
      price: p.price,
      originalPrice: p.originalPrice ? String(p.originalPrice) : "",
      sku: p.sku,
      material: p.material,
      color: p.color,
      dimensions: p.dimensions || "",
      weight: p.weight || "",
      careInstructions: p.careInstructions || "",
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      categoryId: p.categoryId,
      subcategoryId: p.subcategoryId || "",
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
      isActive: p.isActive,
      isDemo: p.isDemo,
      videoUrl: p.videoUrl || "",
      images: p.images.map((i) => ({ url: i.url, alt: i.alt, isPrimary: i.isPrimary })),
      variants: p.variants.map((v) => ({
        name: v.name,
        colorName: v.colorName,
        colorHex: v.colorHex || "#5E2B7A",
        imageUrl: v.imageUrl || "",
        priceDelta: v.priceDelta,
        stock: v.stock,
      })),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (res.ok && data.url) {
          setForm((f) => ({
            ...f,
            images: [
              ...f.images,
              { url: data.url, alt: f.title || "Product photo", isPrimary: f.images.length === 0 },
            ],
          }));
        } else {
          showToast(data.error || "Upload failed", "error");
        }
      }
    } finally {
      setUploading(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        setForm((f) => ({ ...f, videoUrl: data.url }));
        showToast("Product video uploaded!");
      } else {
        showToast(data.error || "Video upload failed", "error");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold),
        subcategoryId: form.subcategoryId || null,
      };
      const res = await fetch(
        form.id ? `/api/products/${form.id}` : "/api/products",
        {
          method: form.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Could not save product", "error");
        return;
      }
      showToast(form.id ? "Product updated" : "Product created");
      setModalOpen(false);
      await onReload();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete or archive "${title}"?`)) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      showToast(data.message || "Product removed");
      await onReload();
    } else {
      showToast(data.error || "Could not delete product", "error");
    }
  };

  const handleQuickRestock = async (p: AdminProduct, delta: number) => {
    const nextStock = Math.max(0, p.stock + delta);
    const res = await fetch(`/api/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: nextStock }),
    });
    if (res.ok) {
      showToast(`Stock updated to ${nextStock} for ${p.title}`);
      await onReload();
    } else {
      showToast("Failed to update stock", "error");
    }
  };

  const selectedCatObj = categories.find((c) => c.id === form.categoryId);
  const filtered = products.filter((p) => {
    if (categoryFilter !== "ALL" && p.categoryId !== categoryFilter) return false;
    if (stockFilter === "OUT" && p.stock > 0) return false;
    if (stockFilter === "LOW" && p.stock > p.lowStockThreshold) return false;
    if (stockFilter === "IN" && p.stock <= 0) return false;
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.name.toLowerCase().includes(q)
    );
  });

  const exportCatalogCsv = () => {
    downloadCsv(
      `curatedbypoosha-products-${new Date().toISOString().slice(0, 10)}.csv`,
      ["SKU", "Title", "Category", "Subcategory", "Price INR", "Original Price", "Stock", "Active"],
      filtered.map((p) => [
        p.sku,
        p.title,
        p.category.name,
        p.subcategory?.name || "",
        p.price,
        p.originalPrice || "",
        p.stock,
        p.isActive ? "Yes" : "Hidden",
      ])
    );
    showToast("Catalog exported to CSV");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search products by name, SKU, or category..."
            className="w-full sm:w-64 px-3.5 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
          />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-xs text-[#5E2B7A]"
          >
            <option value="ALL">All Categories ({products.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-xs text-[#5E2B7A]"
          >
            <option value="ALL">All Stock Levels</option>
            <option value="IN">In Stock</option>
            <option value="LOW">Low Stock Alert</option>
            <option value="OUT">Out of Stock</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportCatalogCsv}
            className="px-4 py-2.5 rounded-md border border-[#D8B8EB] bg-white text-xs font-medium text-[#5E2B7A] hover:bg-[#F3E8FA] inline-flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openNew}
            className="px-5 py-2.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add New Product
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#F3E8FA] overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FFFDF8] border-b border-[#F3E8FA] text-xs uppercase tracking-wider text-[#8A65A3]">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Flags</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3E8FA]">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-[#FFFDF8]/60">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images[0]?.url || "/images/categories/crochet-jewelry.jpg"}
                      alt={p.title}
                      className="w-11 h-12 object-cover rounded bg-[#F3E8FA]"
                    />
                    <div>
                      <p className="font-medium text-[#5E2B7A]">{p.title}</p>
                      <p className="text-xs text-[#8A65A3]">SKU: {p.sku}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-[#6F4B86]">
                  {p.category.name}
                  {p.subcategory ? ` / ${p.subcategory.name}` : ""}
                </td>
                <td className="px-4 py-3 font-medium">
                  {formatINR(p.price)}
                  {p.originalPrice && (
                    <span className="block text-xs text-[#8A65A3] line-through">
                      {formatINR(p.originalPrice)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        p.stock <= 0
                          ? "bg-red-100 text-red-800"
                          : p.stock <= p.lowStockThreshold
                          ? "bg-amber-100 text-amber-900"
                          : "bg-emerald-50 text-emerald-800"
                      }`}
                    >
                      {p.stock}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickRestock(p, 5)}
                      className="px-1.5 py-0.5 rounded border border-[#E7CFF2] text-[10px] text-[#5E2B7A] hover:bg-[#F3E8FA]"
                      title="Quick add 5 units"
                    >
                      +5
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3 text-[11px] space-x-1">
                  {!p.isActive && (
                    <span className="px-2 py-0.5 rounded bg-red-100 text-red-800">Hidden</span>
                  )}
                  {p.isFeatured && (
                    <span className="px-2 py-0.5 rounded bg-[#F3E8FA]">Featured</span>
                  )}
                  {p.isBestSeller && (
                    <span className="px-2 py-0.5 rounded bg-[#E7CFF2]/50">Best</span>
                  )}
                  {p.isNewArrival && (
                    <span className="px-2 py-0.5 rounded bg-[#D8B8EB]/40">New</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="p-1.5 text-[#5E2B7A] hover:bg-[#F3E8FA] rounded"
                    aria-label="Edit product"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id, p.title)}
                    className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                    aria-label="Delete product"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Product Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#5E2B7A]/50 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSave}
            className="bg-[#FFFDF8] w-full max-w-3xl rounded-2xl border border-[#D8B8EB] p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#F3E8FA]">
              <h3 className="font-serif text-3xl text-[#5E2B7A]">
                {form.id ? "Edit Product" : "Add New Product"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-5 h-5 text-[#5E2B7A]" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">SKU</label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  placeholder="Auto-generated if blank"
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Category *</label>
                <select
                  value={form.categoryId}
                  onChange={(e) => {
                    const cat = categories.find((c) => c.id === e.target.value);
                    setForm({
                      ...form,
                      categoryId: e.target.value,
                      subcategoryId: cat?.subcategories[0]?.id || "",
                    });
                  }}
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Subcategory</label>
                <select
                  value={form.subcategoryId}
                  onChange={(e) => setForm({ ...form, subcategoryId: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                >
                  <option value="">None</option>
                  {(selectedCatObj?.subcategories || []).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Price (₹) *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Original Price (₹)</label>
                <input
                  type="number"
                  value={form.originalPrice}
                  onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Stock *</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Low Stock Alert</label>
                <input
                  type="number"
                  min={0}
                  value={form.lowStockThreshold}
                  onChange={(e) =>
                    setForm({ ...form, lowStockThreshold: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Material</label>
                <input
                  type="text"
                  value={form.material}
                  onChange={(e) => setForm({ ...form, material: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#6F4B86] mb-1">Color</label>
                <input
                  type="text"
                  value={form.color}
                  onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#6F4B86] mb-1">Short Description</label>
              <input
                type="text"
                required
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-[#6F4B86] mb-1">Full Description</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm"
              />
            </div>

            {/* Image Upload Manager */}
            <div className="bg-white rounded-xl border border-[#F3E8FA] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-semibold text-[#5E2B7A]">
                  Product Photography ({form.images.length})
                </span>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? "Uploading..." : "Upload Images"}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-3">
                {form.images.map((img, idx) => (
                  <div key={idx} className="relative w-20 h-24 rounded border border-[#F3E8FA] overflow-hidden">
                    <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          images: f.images.filter((_, i) => i !== idx),
                        }))
                      }
                      className="absolute top-1 right-1 p-0.5 rounded-full bg-white text-red-700"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-[#F3E8FA] flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                <input
                  type="text"
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  placeholder="Optional product video URL or upload MP4/WebM..."
                  className="flex-1 px-3 py-1.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-xs"
                />
                <label className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md border border-[#5E2B7A] text-[#5E2B7A] text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Video
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    onChange={handleVideoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Variants */}
            <div className="bg-white rounded-xl border border-[#F3E8FA] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-semibold text-[#5E2B7A]">
                  Colour / Style Variants ({form.variants.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      variants: [
                        ...f.variants,
                        {
                          name: "Standard Edition",
                          colorName: "",
                          colorHex: "#5E2B7A",
                          imageUrl: f.images[0]?.url || "",
                          priceDelta: 0,
                          stock: 5,
                        },
                      ],
                    }))
                  }
                  className="text-xs underline font-medium text-[#5E2B7A]"
                >
                  + Add Variant
                </button>
              </div>
              {form.variants.map((v, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded-lg bg-[#FFFDF8] border border-[#F3E8FA]"
                >
                  <input
                    type="text"
                    value={v.name}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx].name = e.target.value;
                      setForm({ ...form, variants: next });
                    }}
                    placeholder="Colour / style name"
                    className="sm:col-span-4 px-2.5 py-1.5 rounded border border-[#D8B8EB] bg-white text-xs"
                  />
                  <div className="sm:col-span-2 flex items-center gap-1.5">
                    <input
                      type="color"
                      value={v.colorHex || "#5E2B7A"}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].colorHex = e.target.value;
                        setForm({ ...form, variants: next });
                      }}
                      title="Swatch colour"
                      className="w-8 h-8 rounded border border-[#D8B8EB] bg-white cursor-pointer shrink-0 p-0.5"
                    />
                    <input
                      type="text"
                      value={v.colorHex || ""}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].colorHex = e.target.value;
                        setForm({ ...form, variants: next });
                      }}
                      placeholder="#Hex"
                      className="w-full px-2 py-1.5 rounded border border-[#D8B8EB] bg-white text-[11px]"
                    />
                  </div>
                  <select
                    value={v.imageUrl || ""}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx].imageUrl = e.target.value;
                      setForm({ ...form, variants: next });
                    }}
                    className="sm:col-span-3 px-2 py-1.5 rounded border border-[#D8B8EB] bg-white text-xs text-[#5E2B7A]"
                    title="Linked slider photo"
                  >
                    <option value="">Default / No linked photo</option>
                    {form.images.map((im, imgIdx) => (
                      <option key={imgIdx} value={im.url}>
                        Photo {imgIdx + 1}: {im.url.split("/").pop()}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    value={v.priceDelta}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx].priceDelta = Number(e.target.value);
                      setForm({ ...form, variants: next });
                    }}
                    placeholder="+₹"
                    className="sm:col-span-1 px-2 py-1.5 rounded border border-[#D8B8EB] bg-white text-xs"
                    title="Price delta (₹)"
                  />
                  <div className="sm:col-span-2 flex items-center gap-1">
                    <input
                      type="number"
                      value={v.stock}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].stock = Number(e.target.value);
                        setForm({ ...form, variants: next });
                      }}
                      placeholder="Stock"
                      className="w-full px-2 py-1.5 rounded border border-[#D8B8EB] bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          variants: f.variants.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-red-700 p-1 hover:bg-red-50 rounded"
                      aria-label="Remove variant"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Flags */}
            <div className="flex flex-wrap gap-5 text-sm">
              {[
                { key: "isActive" as const, label: "Visible on Storefront" },
                { key: "isFeatured" as const, label: "Featured" },
                { key: "isBestSeller" as const, label: "Best Seller" },
                { key: "isNewArrival" as const, label: "New Arrival" },
                { key: "isDemo" as const, label: "Demo Sample" },
              ].map((flag) => (
                <label key={flag.key} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form[flag.key]}
                    onChange={(e) => setForm({ ...form, [flag.key]: e.target.checked })}
                    className="accent-[#5E2B7A]"
                  />
                  {flag.label}
                </label>
              ))}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-5 py-2.5 rounded-md border border-[#D8B8EB] text-xs uppercase tracking-wider"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-semibold"
              >
                {saving ? "Saving..." : "Save Product"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
