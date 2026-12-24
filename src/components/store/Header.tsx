"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useStore } from "@/components/Providers";
import { formatINR } from "@/lib/format";
import { BrandLogo } from "./BrandLogo";

export interface NavCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  cardImage: string;
  subcategories: Array<{
    id: string;
    name: string;
    slug: string;
  }>;
}

export interface NavAnnouncement {
  id: string;
  text: string;
  linkUrl: string | null;
  linkText: string | null;
}

interface SearchProductHit {
  id: string;
  title: string;
  slug: string;
  price: number;
  category: { name: string; slug: string };
  images: Array<{ url: string }>;
}

export function Header({
  categories,
  announcements,
}: {
  categories: NavCategory[];
  announcements: NavAnnouncement[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, cart, wishlistIds, setCartDrawerOpen } = useStore();
  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [activeMega, setActiveMega] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedMobileCat, setExpandedMobileCat] = useState<string | null>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchProductHit[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    setActiveMega(null);
    setMobileMenuOpen(false);
    setSearchFocused(false);
  }, [pathname]);

  useEffect(() => {
    if (announcements.length <= 1) return;
    const timer = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % announcements.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [announcements.length]);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions((data.products || []).slice(0, 5));
        }
      } catch {
        // ignore
      } finally {
        setSearching(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchFocused(false);
    setMobileSearchOpen(false);
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/shop");
    }
  };

  const currentAnnouncement = announcements[announcementIdx];
  const isCustomMode = pathname === "/customize-crochet";

  return (
    <>
      {/* Top Announcement Bar */}
      {announcements.length > 0 && currentAnnouncement && (
        <div className="bg-[#4A1F63] text-[#FFFDF8] text-[10px] tracking-[0.12em] py-1 px-4 text-center relative z-50">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
            <Sparkles className="w-3 h-3 text-[#D8B8EB] shrink-0 hidden sm:inline" />
            <span>{currentAnnouncement.text}</span>
            {currentAnnouncement.linkUrl && (
              <Link
                href={currentAnnouncement.linkUrl}
                className="underline underline-offset-4 text-[#E7CFF2] hover:text-white font-medium ml-1"
              >
                {currentAnnouncement.linkText || "Explore"}
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Single-Row Sticky Editorial Storefront Header (Subcategories reveal on hover) */}
      <header
        className="sticky top-0 z-40 bg-white border-b border-[#F3E8FA] shadow-[0_2px_14px_-6px_rgba(94,43,122,0.12)]"
        onMouseLeave={() => setActiveMega(null)}
      >
        {/* Main Bar: Logo + Primary Category Links + Inline Search + Boutique/Custom Pill + Account/Wishlist/Cart */}
        <div>
          <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 h-14 sm:h-[58px] flex items-center">
            {/* Left: Mobile Menu + Logo + Primary Nav */}
            <div className="flex items-center gap-4 lg:gap-6 shrink-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 -ml-1 text-[#5E2B7A] hover:bg-[#F3E8FA] rounded-full"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <Link href="/" className="shrink-0" aria-label="CuratedByPoosha Home">
                <BrandLogo compact headerCompact />
              </Link>

              <nav
                aria-label="Primary Navigation"
                className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium text-[#5E2B7A]"
              >
                <Link
                  href="/shop"
                  className={`py-5 whitespace-nowrap border-b-2 transition-colors ${
                    pathname === "/shop"
                      ? "border-[#9E58B8] text-[#4A1F63] font-semibold"
                      : "border-transparent hover:border-[#D8B8EB] hover:text-[#4A1F63]"
                  }`}
                >
                  Shop All
                </Link>
                {categories.map((cat) => {
                  const isActive =
                    pathname === `/category/${cat.slug}` || activeMega === cat.slug;
                  return (
                    <div
                      key={cat.id}
                      onMouseEnter={() => setActiveMega(cat.slug)}
                      className="relative"
                    >
                      <Link
                        href={`/category/${cat.slug}`}
                        onClick={() => setActiveMega(null)}
                        className={`py-5 whitespace-nowrap inline-block border-b-2 transition-colors ${
                          isActive
                            ? "border-[#9E58B8] text-[#4A1F63] font-semibold"
                            : "border-transparent hover:border-[#D8B8EB] hover:text-[#4A1F63]"
                        }`}
                      >
                        {cat.name}
                      </Link>
                    </div>
                  );
                })}
              </nav>
            </div>

            {/* Guaranteed breathing space before the Search bar */}
            <div className="flex-1 min-w-[24px] lg:min-w-[80px] xl:min-w-[120px]" aria-hidden="true" />

            {/* Right: Inline Search Bar + Pill Toggle + Stacked Icon Controls */}
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              {/* Desktop Inline Search Bar */}
              <div className="hidden md:block relative w-48 lg:w-56 xl:w-64">
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center gap-2 px-3 py-2 rounded-md bg-[#F9F4FC] border border-[#E7D8F2] focus-within:border-[#9E58B8] transition-colors"
                >
                  <Search className="w-4 h-4 text-[#8A65A3] shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search crochet, jewellery, decor..."
                    className="w-full bg-transparent text-xs text-[#5E2B7A] placeholder-[#8A65A3] focus:outline-none"
                  />
                </form>

                {/* Live Search Dropdown */}
                {searchFocused && searchQuery.trim().length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl border border-[#D8B8EB] shadow-xl z-50 overflow-hidden">
                    {searching ? (
                      <p className="p-4 text-xs text-[#8A65A3]">Searching...</p>
                    ) : suggestions.length === 0 ? (
                      <p className="p-4 text-xs text-[#6F4B86]">
                        No matches for &ldquo;{searchQuery}&rdquo;.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#F3E8FA]">
                        {suggestions.map((hit) => (
                          <Link
                            key={hit.id}
                            href={`/product/${hit.slug}`}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center gap-3 p-2.5 hover:bg-[#FAF5FD] transition-colors"
                          >
                            <img
                              src={hit.images[0]?.url || "/images/categories/crochet-jewelry.jpg"}
                              alt={hit.title}
                              className="w-10 h-12 object-cover rounded bg-[#F3E8FA]"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-medium text-[#5E2B7A] truncate">
                                {hit.title}
                              </p>
                              <p className="text-[11px] text-[#8A65A3]">
                                {hit.category.name}
                              </p>
                            </div>
                            <span className="text-xs font-semibold text-[#5E2B7A]">
                              {formatINR(hit.price)}
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Search Trigger */}
              <button
                type="button"
                onClick={() => setMobileSearchOpen(true)}
                className="md:hidden p-2 text-[#5E2B7A] hover:bg-[#F3E8FA] rounded-full"
                aria-label="Search products"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Segmented Pill Mode Switch (Shop | Custom) */}
              <div className="hidden 2xl:flex items-center rounded-full bg-[#F3E8FA] p-1 border border-[#D8B8EB]/80 text-[11px] font-medium">
                <Link
                  href="/shop"
                  className={`px-3 py-1 rounded-full transition-all ${
                    !isCustomMode
                      ? "bg-white text-[#5E2B7A] shadow-xs font-semibold"
                      : "text-[#6F4B86] hover:text-[#5E2B7A]"
                  }`}
                >
                  Boutique
                </Link>
                <Link
                  href="/customize-crochet"
                  className={`px-3 py-1 rounded-full transition-all ${
                    isCustomMode
                      ? "bg-[#9E58B8] text-white shadow-xs font-semibold"
                      : "text-[#6F4B86] hover:text-[#5E2B7A]"
                  }`}
                >
                  Custom
                </Link>
              </div>

              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#F3E8FA] border border-[#D8B8EB] text-[#5E2B7A] text-[11px] font-semibold hover:bg-[#E7CFF2]"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </Link>
              )}

              {/* Account (Icon above label) */}
              <Link
                href={user ? "/account" : "/login"}
                className="flex flex-col items-center justify-center px-1.5 py-1 text-[#5E2B7A] hover:text-[#9E58B8] transition-colors"
                aria-label={user ? "My Account" : "Account"}
              >
                <User className="w-[19px] h-[19px]" strokeWidth={1.6} />
                <span className="hidden sm:block text-[11px] font-medium mt-0.5 max-w-[64px] truncate">
                  {user ? user.name.split(" ")[0] : "Account"}
                </span>
              </Link>

              {/* Wishlist (Icon above label) */}
              <Link
                href="/wishlist"
                className="relative flex flex-col items-center justify-center px-1.5 py-1 text-[#5E2B7A] hover:text-[#9E58B8] transition-colors"
                aria-label="Wishlist"
              >
                <Heart className="w-[19px] h-[19px]" strokeWidth={1.6} />
                <span className="hidden sm:block text-[11px] font-medium mt-0.5">
                  Wishlist
                </span>
                {wishlistIds.length > 0 && (
                  <span className="absolute -top-0.5 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#9E58B8] text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              {/* Cart / Bag (Icon above label + orchid-purple count badge) */}
              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                className="relative flex flex-col items-center justify-center px-1.5 py-1 text-[#5E2B7A] hover:text-[#9E58B8] transition-colors"
                aria-label="Shopping Cart"
              >
                <ShoppingBag className="w-[19px] h-[19px]" strokeWidth={1.6} />
                <span className="hidden sm:block text-[11px] font-medium mt-0.5">
                  Cart
                </span>
                <span className="absolute -top-0.5 right-0 min-w-[17px] h-[17px] px-1 rounded-full bg-[#9E58B8] text-white text-[10px] font-bold flex items-center justify-center">
                  {cart.itemCount}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Mega Menu Dropdown (with Shop All at top) */}
        {activeMega && (
          <div className="hidden lg:block absolute left-0 right-0 bg-[#FFFDF8] border-b border-[#D8B8EB] shadow-xl z-50">
            {categories
              .filter((c) => c.slug === activeMega)
              .map((cat) => (
                <div
                  key={cat.id}
                  className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-8 grid grid-cols-12 gap-8 items-center"
                >
                  <div className="col-span-4 space-y-3">
                    <p className="text-[10px] uppercase tracking-[0.26em] text-[#8A65A3]">
                      Curated Collection
                    </p>
                    <h3 className="font-serif text-3xl text-[#5E2B7A]">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-[#6F4B86] leading-relaxed">
                      {cat.description}
                    </p>
                    <Link
                      href={`/category/${cat.slug}`}
                      onClick={() => setActiveMega(null)}
                      className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#5E2B7A] border-b border-[#9E58B8] pb-1 pt-2 hover:text-[#9E58B8] transition-colors"
                    >
                      Explore {cat.name}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>

                  <div className="col-span-4 border-l border-[#F3E8FA] pl-8">
                    <p className="text-[10px] uppercase tracking-[0.26em] text-[#8A65A3] mb-4">
                      Browse {cat.name}
                    </p>
                    <ul className="space-y-2.5">
                      <li>
                        <Link
                          href={`/category/${cat.slug}`}
                          onClick={() => setActiveMega(null)}
                          className="text-sm font-semibold text-[#5E2B7A] hover:text-[#9E58B8] inline-flex items-center gap-2 transition-colors pb-1 border-b border-[#F3E8FA]"
                        >
                          <span>Shop All</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </li>
                      {cat.subcategories.map((sub) => {
                        const subHref =
                          sub.slug === "customize-crochet"
                            ? "/customize-crochet"
                            : `/category/${cat.slug}?subcategory=${sub.slug}`;
                        return (
                          <li key={sub.id}>
                            <Link
                              href={subHref}
                              onClick={() => setActiveMega(null)}
                              className="group/sub text-sm text-[#5E2B7A] hover:text-[#9E58B8] inline-flex items-center gap-2 transition-colors"
                            >
                              <span className="w-0 group-hover/sub:w-3 h-px bg-[#9E58B8] transition-all duration-200" />
                              <span>{sub.name}</span>
                              {sub.slug === "customize-crochet" && (
                                <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E7CFF2] text-[#5E2B7A] font-semibold">
                                  Upload Photo
                                </span>
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  <div className="col-span-4">
                    <Link
                      href={`/category/${cat.slug}`}
                      onClick={() => setActiveMega(null)}
                      className="block relative overflow-hidden rounded-xl aspect-[4/3] bg-[#F3E8FA] border border-[#D8B8EB]/60 group"
                    >
                      <img
                        src={cat.cardImage}
                        alt={cat.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#5E2B7A]/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-full max-w-xs bg-[#FFFDF8] h-full overflow-y-auto shadow-2xl flex flex-col border-r border-[#D8B8EB]">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#F3E8FA]">
              <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                <BrandLogo compact />
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[#5E2B7A]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-1 flex-1">
              <Link
                href="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-3.5 text-xs uppercase tracking-[0.18em] font-semibold text-[#5E2B7A] border-b border-[#F3E8FA]"
              >
                Shop All
              </Link>

              {categories.map((cat) => {
                const isExpanded = expandedMobileCat === cat.id;
                return (
                  <div key={cat.id} className="border-b border-[#F3E8FA]">
                    <div className="flex items-center justify-between py-3">
                      <Link
                        href={`/category/${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-xs uppercase tracking-[0.16em] font-medium flex-1 text-[#5E2B7A]"
                      >
                        {cat.name}
                      </Link>
                      {cat.subcategories.length > 0 && (
                        <button
                          onClick={() =>
                            setExpandedMobileCat(isExpanded ? null : cat.id)
                          }
                          className="p-1 text-[#8A65A3]"
                          aria-label={`Toggle ${cat.name} subcategories`}
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                      )}
                    </div>
                    {isExpanded && (
                      <div className="pb-3 pl-3 space-y-2">
                        <Link
                          href={`/category/${cat.slug}`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block text-sm font-semibold text-[#5E2B7A] py-1"
                        >
                          Shop All
                        </Link>
                        {cat.subcategories.map((sub) => (
                          <Link
                            key={sub.id}
                            href={
                              sub.slug === "customize-crochet"
                                ? "/customize-crochet"
                                : `/category/${cat.slug}?subcategory=${sub.slug}`
                            }
                            onClick={() => setMobileMenuOpen(false)}
                            className="block text-sm text-[#6F4B86] py-1"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-4 space-y-2 text-sm text-[#6F4B86]">
                <Link
                  href="/customize-crochet"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 font-semibold text-[#9E58B8]"
                >
                  Customize Crochet
                </Link>
                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2"
                >
                  About Us
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2"
                >
                  Track Your Order
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2"
                >
                  Contact Us
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2"
                >
                  Wishlist
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2"
                >
                  Shopping Cart
                </Link>
                <Link
                  href={user ? "/account" : "/login"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 font-medium text-[#5E2B7A]"
                >
                  {user ? "My Account" : "Sign In / Register"}
                </Link>
                {user?.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-full bg-[#5E2B7A] text-[#FFFDF8] text-xs font-medium"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Admin Studio
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Search Modal */}
      {mobileSearchOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-[#5E2B7A]/40 backdrop-blur-xs flex items-start justify-center pt-14 px-4">
          <div className="bg-[#FFFDF8] w-full max-w-lg rounded-2xl shadow-2xl border border-[#D8B8EB] overflow-hidden">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 px-4 py-3.5 border-b border-[#F3E8FA]"
            >
              <Search className="w-5 h-5 text-[#8A65A3]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search crochet, jewellery, decor..."
                className="flex-1 bg-transparent text-[#5E2B7A] placeholder-[#8A65A3] text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                className="p-1 text-[#8A65A3]"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </form>
            {suggestions.length > 0 && (
              <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
                {suggestions.map((hit) => (
                  <Link
                    key={hit.id}
                    href={`/product/${hit.slug}`}
                    onClick={() => setMobileSearchOpen(false)}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#F3E8FA]"
                  >
                    <img
                      src={hit.images[0]?.url || "/images/categories/crochet-jewelry.jpg"}
                      alt={hit.title}
                      className="w-10 h-12 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#5E2B7A] truncate">
                        {hit.title}
                      </p>
                      <p className="text-[11px] text-[#8A65A3]">{formatINR(hit.price)}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
