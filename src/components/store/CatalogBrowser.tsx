"use client";

import React, { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, X, Search } from "lucide-react";
import { ProductCard, type ProductCardData } from "./ProductCard";

interface SubcatOption {
  id: string;
  name: string;
  slug: string;
}

interface CatOption {
  id: string;
  name: string;
  slug: string;
  subcategories: SubcatOption[];
}

export function CatalogBrowser({
  initialProducts,
  categories,
  activeCategorySlug,
  initialSubcategorySlug = "",
  initialSearch = "",
  initialNewArrivals = false,
  initialBestSellers = false,
  initialFeatured = false,
}: {
  initialProducts: ProductCardData[];
  categories: CatOption[];
  activeCategorySlug?: string;
  initialSubcategorySlug?: string;
  initialSearch?: string;
  initialNewArrivals?: boolean;
  initialBestSellers?: boolean;
  initialFeatured?: boolean;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [selectedCat, setSelectedCat] = useState(activeCategorySlug || "all");
  const [selectedSubcat, setSelectedSubcat] = useState(initialSubcategorySlug);
  const [priceBucket, setPriceBucket] = useState("all");
  const [selectedColor, setSelectedColor] = useState("all");
  const [selectedMaterial, setSelectedMaterial] = useState("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onlyNew, setOnlyNew] = useState(initialNewArrivals);
  const [onlyBest, setOnlyBest] = useState(initialBestSellers);
  const [onlyFeatured, setOnlyFeatured] = useState(initialFeatured);
  const [sortBy, setSortBy] = useState("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedCat(activeCategorySlug || "all");
  }, [activeCategorySlug]);

  useEffect(() => {
    setSelectedSubcat(initialSubcategorySlug);
  }, [initialSubcategorySlug]);

  useEffect(() => {
    setSearch(initialSearch);
  }, [initialSearch]);

  useEffect(() => {
    setOnlyNew(initialNewArrivals);
  }, [initialNewArrivals]);

  useEffect(() => {
    setOnlyBest(initialBestSellers);
  }, [initialBestSellers]);

  useEffect(() => {
    setOnlyFeatured(initialFeatured);
  }, [initialFeatured]);

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === (activeCategorySlug || selectedCat)),
    [categories, activeCategorySlug, selectedCat]
  );

  // Extract distinct filter facets from current product set
  const { colors, materials } = useMemo(() => {
    const colorSet = new Set<string>();
    const materialSet = new Set<string>();
    for (const p of initialProducts as Array<
      ProductCardData & { color?: string; material?: string }
    >) {
      if (p.color) colorSet.add(p.color);
      if (p.material) materialSet.add(p.material);
    }
    return {
      colors: Array.from(colorSet),
      materials: Array.from(materialSet),
    };
  }, [initialProducts]);

  const filteredProducts = useMemo(() => {
    const list = (
      initialProducts as Array<
        ProductCardData & {
          color?: string;
          material?: string;
          shortDescription?: string;
          isFeatured?: boolean;
          createdAt?: string | Date;
        }
      >
    ).filter((p) => {
      if (!activeCategorySlug && selectedCat !== "all" && p.category.slug !== selectedCat) {
        return false;
      }
      if (selectedSubcat && p.subcategory?.slug !== selectedSubcat) {
        return false;
      }
      if (inStockOnly && p.stock <= 0) return false;
      if (onlyNew && !p.isNewArrival) return false;
      if (onlyBest && !p.isBestSeller) return false;
      if (onlyFeatured && !p.isFeatured) return false;
      if (selectedColor !== "all" && p.color !== selectedColor) return false;
      if (selectedMaterial !== "all" && p.material !== selectedMaterial) return false;

      if (priceBucket === "under-1000" && p.price >= 1000) return false;
      if (priceBucket === "1000-1500" && (p.price < 1000 || p.price > 1500)) return false;
      if (priceBucket === "above-1500" && p.price <= 1500) return false;

      if (search.trim()) {
        const needle = search.trim().toLowerCase();
        const haystack = `${p.title} ${p.shortDescription || ""} ${p.category.name} ${
          p.subcategory?.name || ""
        } ${p.color || ""} ${p.material || ""}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "best-selling") {
      return [...list].sort(
        (a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller))
      );
    }
    if (sortBy === "newest") {
      return [...list].sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
      );
    }
    return [...list].sort(
      (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured))
    );
  }, [
    initialProducts,
    activeCategorySlug,
    selectedCat,
    selectedSubcat,
    inStockOnly,
    onlyNew,
    onlyBest,
    onlyFeatured,
    selectedColor,
    selectedMaterial,
    priceBucket,
    search,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearch("");
    if (!activeCategorySlug) setSelectedCat("all");
    setSelectedSubcat("");
    setPriceBucket("all");
    setSelectedColor("all");
    setSelectedMaterial("all");
    setInStockOnly(false);
    setOnlyNew(false);
    setOnlyBest(false);
    setOnlyFeatured(false);
    setSortBy("featured");
  };

  const FilterPanel = (
    <div className="space-y-6">
      {!activeCategorySlug && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A65A3] font-semibold mb-2.5">
            Category
          </p>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCat("all");
                setSelectedSubcat("");
              }}
              className={`block w-full text-left text-sm py-1 ${
                selectedCat === "all" ? "font-semibold text-[#5E2B7A]" : "text-[#6F4B86]"
              }`}
            >
              All Collections
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCat(cat.slug);
                  setSelectedSubcat("");
                }}
                className={`block w-full text-left text-sm py-1 ${
                  selectedCat === cat.slug ? "font-semibold text-[#5E2B7A]" : "text-[#6F4B86]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeCategoryObj && activeCategoryObj.subcategories.length > 0 && (
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A65A3] font-semibold mb-2.5">
            Product Type
          </p>
          <div className="space-y-1.5">
            <button
              type="button"
              onClick={() => setSelectedSubcat("")}
              className={`block w-full text-left text-sm py-1 ${
                !selectedSubcat ? "font-semibold text-[#5E2B7A]" : "text-[#6F4B86]"
              }`}
            >
              All {activeCategoryObj.name}
            </button>
            {activeCategoryObj.subcategories
              .filter((sub) => sub.slug !== "customize-crochet")
              .map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubcat(sub.slug)}
                className={`block w-full text-left text-sm py-1 ${
                  selectedSubcat === sub.slug
                    ? "font-semibold text-[#5E2B7A]"
                    : "text-[#6F4B86]"
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A65A3] font-semibold mb-2.5">
          Price Range
        </p>
        <div className="space-y-1.5 text-sm">
          {[
            { value: "all", label: "All Prices" },
            { value: "under-1000", label: "Under ₹1,000" },
            { value: "1000-1500", label: "₹1,000 – ₹1,500" },
            { value: "above-1500", label: "Above ₹1,500" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setPriceBucket(opt.value)}
              className={`block w-full text-left py-1 ${
                priceBucket === opt.value
                  ? "font-semibold text-[#5E2B7A]"
                  : "text-[#6F4B86]"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {colors.length > 0 && (
        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A65A3] font-semibold mb-2">
            Color
          </label>
          <select
            value={selectedColor}
            onChange={(e) => setSelectedColor(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm text-[#5E2B7A]"
          >
            <option value="all">All Colors</option>
            {colors.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      )}

      {materials.length > 0 && (
        <div>
          <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A65A3] font-semibold mb-2">
            Material
          </label>
          <select
            value={selectedMaterial}
            onChange={(e) => setSelectedMaterial(e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm text-[#5E2B7A]"
          >
            <option value="all">All Materials</option>
            {materials.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-2.5 pt-1 border-t border-[#F3E8FA]">
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#8A65A3] font-semibold pt-2">
          Curations & Stock
        </p>
        <label className="flex items-center gap-2.5 text-sm text-[#5E2B7A] cursor-pointer">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="accent-[#5E2B7A]"
          />
          In Stock Only
        </label>
        <label className="flex items-center gap-2.5 text-sm text-[#5E2B7A] cursor-pointer">
          <input
            type="checkbox"
            checked={onlyNew}
            onChange={(e) => setOnlyNew(e.target.checked)}
            className="accent-[#5E2B7A]"
          />
          New Arrivals
        </label>
        <label className="flex items-center gap-2.5 text-sm text-[#5E2B7A] cursor-pointer">
          <input
            type="checkbox"
            checked={onlyBest}
            onChange={(e) => setOnlyBest(e.target.checked)}
            className="accent-[#5E2B7A]"
          />
          Best Sellers
        </label>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2.5 rounded-md border border-[#D8B8EB] text-xs uppercase tracking-[0.16em] text-[#5E2B7A] hover:bg-[#F3E8FA]/60"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-10 sm:py-14">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#F3E8FA]">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[#D8B8EB] bg-white text-xs uppercase tracking-[0.14em] font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
          <p className="text-sm text-[#6F4B86]">
            Showing <span className="font-semibold text-[#5E2B7A]">{filteredProducts.length}</span>{" "}
            {filteredProducts.length === 1 ? "piece" : "pieces"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-[#8A65A3] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter within results..."
              className="w-full sm:w-56 pl-9 pr-3 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm text-[#5E2B7A] placeholder-[#8A65A3] focus:outline-none focus:border-[#5E2B7A]"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="px-3.5 py-2 rounded-md border border-[#D8B8EB] bg-white text-sm text-[#5E2B7A] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="best-selling">Best Selling</option>
          </select>
        </div>
      </div>

      {/* Main Layout */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden lg:block lg:col-span-3 pr-4 border-r border-[#F3E8FA]">
          {FilterPanel}
        </aside>

        {/* Product Grid: 2 cols mobile, 3 cols md, 4 cols lg */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#F3E8FA] p-12 text-center space-y-3">
              <p className="font-serif text-2xl text-[#5E2B7A]">
                No matching pieces found
              </p>
              <p className="text-sm text-[#6F4B86]">
                Try clearing a filter or exploring another curated collection.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-6 py-2.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.16em]"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#5E2B7A]/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-full max-w-xs bg-[#FFFDF8] h-full overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#F3E8FA]">
              <h3 className="font-serif text-2xl text-[#5E2B7A]">Filters</h3>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="w-5 h-5 text-[#5E2B7A]" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
