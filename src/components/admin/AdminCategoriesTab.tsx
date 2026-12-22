"use client";

import React, { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { useStore } from "@/components/Providers";

interface SubcategoryItem {
  id: string;
  name: string;
  slug: string;
  sortOrder?: number;
}

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  bannerImage: string;
  cardImage: string;
  sortOrder: number;
  isActive: boolean;
  subcategories: SubcategoryItem[];
  _count?: { products: number };
}

export function AdminCategoriesTab({
  categories,
  onReload,
}: {
  categories: CategoryItem[];
  onReload: () => Promise<void>;
}) {
  const { showToast } = useStore();
  const [newCat, setNewCat] = useState({ name: "", description: "", sortOrder: 5 });
  const [subInputs, setSubInputs] = useState<Record<string, string>>({});

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.name.trim()) return;
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCat),
    });
    if (res.ok) {
      showToast("Category created");
      setNewCat({ name: "", description: "", sortOrder: categories.length + 1 });
      await onReload();
    } else {
      showToast("Could not create category", "error");
    }
  };

  const handleUpdateCategory = async (id: string, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      showToast("Category updated");
      await onReload();
    } else {
      showToast("Could not update category", "error");
    }
  };

  const handleBannerUpload = async (id: string, file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const upRes = await fetch("/api/upload", { method: "POST", body: fd });
    const upData = await upRes.json();
    if (upRes.ok && upData.url) {
      await handleUpdateCategory(id, { bannerImage: upData.url, cardImage: upData.url });
    } else {
      showToast(upData.error || "Banner upload failed", "error");
    }
  };

  const handleAddSubcategory = async (categoryId: string) => {
    const name = (subInputs[categoryId] || "").trim();
    if (!name) return;
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "subcategory", categoryId, name }),
    });
    if (res.ok) {
      showToast("Subcategory added");
      setSubInputs((prev) => ({ ...prev, [categoryId]: "" }));
      await onReload();
    }
  };

  const handleDeleteSubcategory = async (subId: string) => {
    const res = await fetch(`/api/categories/${subId}?type=subcategory`, { method: "DELETE" });
    if (res.ok) {
      showToast("Subcategory deleted");
      await onReload();
    }
  };

  const handleDeleteCategory = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      showToast("Category deleted");
      await onReload();
    } else {
      showToast(data.error || "Could not delete category", "error");
    }
  };

  return (
    <div className="space-y-8">
      {/* Add Category Form */}
      <form
        onSubmit={handleCreateCategory}
        className="bg-white rounded-xl border border-[#F3E8FA] p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-3">
          <label className="block text-xs text-[#6F4B86] mb-1">New Category Name</label>
          <input
            type="text"
            required
            value={newCat.name}
            onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
            placeholder="e.g. Festive Hampers"
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <div className="md:col-span-5">
          <label className="block text-xs text-[#6F4B86] mb-1">Description</label>
          <input
            type="text"
            value={newCat.description}
            onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
            placeholder="Short editorial description..."
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs text-[#6F4B86] mb-1">Order</label>
          <input
            type="number"
            value={newCat.sortOrder}
            onChange={(e) => setNewCat({ ...newCat, sortOrder: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            className="w-full py-2.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </form>

      {/* Categories List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white rounded-xl border border-[#F3E8FA] p-5 space-y-4"
          >
            <div className="flex items-start gap-4">
              <div className="relative w-24 h-20 rounded-lg overflow-hidden bg-[#F3E8FA] shrink-0">
                <img
                  src={cat.bannerImage}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
                <label className="absolute inset-0 bg-[#5E2B7A]/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] cursor-pointer">
                  <Upload className="w-3.5 h-3.5 mr-1" />
                  Banner
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleBannerUpload(cat.id, f);
                    }}
                  />
                </label>
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-serif text-2xl text-[#5E2B7A]">{cat.name}</h3>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      defaultValue={cat.sortOrder}
                      onBlur={(e) =>
                        handleUpdateCategory(cat.id, { sortOrder: Number(e.target.value) })
                      }
                      className="w-14 px-2 py-1 rounded border border-[#D8B8EB] text-xs text-center"
                      title="Display Order"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id, cat.name)}
                      className="p-1.5 text-red-700 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs text-[#6F4B86]">{cat.description}</p>
                <p className="text-[11px] text-[#8A65A3]">
                  Slug: /{cat.slug} · {cat._count?.products ?? 0} active products
                </p>
              </div>
            </div>

            {/* Subcategories */}
            <div className="pt-3 border-t border-[#F3E8FA] space-y-2.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-[#8A65A3]">
                Subcategories
              </p>
              <div className="flex flex-wrap gap-2">
                {cat.subcategories.map((sub) => (
                  <span
                    key={sub.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFDF8] border border-[#F3E8FA] text-xs text-[#5E2B7A]"
                  >
                    {sub.name}
                    <button
                      type="button"
                      onClick={() => handleDeleteSubcategory(sub.id)}
                      className="text-[#8A65A3] hover:text-red-700"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={subInputs[cat.id] || ""}
                  onChange={(e) =>
                    setSubInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                  }
                  placeholder="Add subcategory..."
                  className="flex-1 px-3 py-1.5 rounded-md border border-[#D8B8EB] bg-[#FFFDF8] text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleAddSubcategory(cat.id)}
                  className="px-3.5 py-1.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
