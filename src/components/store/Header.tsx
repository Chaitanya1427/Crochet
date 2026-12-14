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
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchProductHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setActiveMega(null);
    setMobileMenuOpen(false);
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
    if (!q || !searchOpen) {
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
  }, [searchQuery, searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    if (q) {
      router.push(`/shop?q=${encodeURIComponent(q)}`);
    } else {
      router.push("/shop");
    }
  };

  const currentAnnouncement = announcements[announcementIdx];

  return (
    <>
      {/* Announcement Bar */}
      {announcements.length > 0 && currentAnnouncement && (
        <div className="bg-[#2E1A47] text-[#FAF8FC] text-[11px] uppercase tracking-[0.16em] py-2.5 px-4 text-center relative z-50 border-b border-[#C7B1DF]/20">
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-2.5">
            <Sparkles className="w-3 h-3 text-[#C7B1DF] shrink-0 hidden sm:inline" />
            <span className="font-normal text-[#FAF8FC]/95">{currentAnnouncement.text}</span>
            {currentAnnouncement.linkUrl && (
              <Link
                href={currentAnnouncement.linkUrl}
                className="underline underline-offset-4 text-[#C7B1DF] hover:text-white font-medium ml-1 transition-colors"
              >
                {currentAnnouncement.linkText || "Explore"}
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Floating Spherical Pill Navigation Bar */}
      <header
        className="sticky top-0 z-40 pointer-events-none px-3 sm:px-6 lg:px-8 pt-3 pb-2"
        onMouseLeave={() => setActiveMega(null)}
      >
        <div className="max-w-7xl mx-auto relative">
          <div
            className={`pointer-events-auto rounded-full px-4 sm:px-6 lg:px-7 h-16 sm:h-[70px] flex items-center justify-between gap-3 border transition-all duration-300 ${
              scrolled
                ? "bg-[#FAF8FC]/95 backdrop-blur-xl border-[#C7B1DF]/80 shadow-[0_14px_36px_-10px_rgba(46,26,71,0.22)]"
                : "bg-[#FAF8FC]/90 backdrop-blur-lg border-[#C7B1DF]/60 shadow-[0_10px_30px_-14px_rgba(46,26,71,0.16)]"
            }`}
          >
            {/* Mobile Hamburger */}
            <div className="flex items-center lg:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 text-[#2E1A47] hover:bg-[#EAE2F3]/70 rounded-full transition-colors"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>

            {/* Bespoke Brand Logo (returns Home) */}
            <Link
              href="/"
              className="shrink-0 focus:outline-none"
              aria-label="CuratedByPoosha Home"
            >
              <BrandLogo compact />
            </Link>

            {/* Desktop Spherical Pill Navigation */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-[11px] uppercase tracking-[0.14em] font-medium"
            >
              <Link
                href="/shop"
                className={`px-3.5 py-2 rounded-full whitespace-nowrap transition-all ${
                  pathname === "/shop"
                    ? "bg-[#2E1A47] text-[#FAF8FC]"
                    : "text-[#2E1A47] hover:bg-[#EAE2F3]/80"
                }`}
              >
                Shop All
              </Link>

              <span className="h-3.5 w-px bg-[#C7B1DF]/70 mx-1" aria-hidden="true" />

              {categories.map((cat) => {
                const isActive = pathname === `/category/${cat.slug}`;
                const isHovered = activeMega === cat.slug;
                return (
                  <div
                    key={cat.id}
                    className="relative"
                    onMouseEnter={() => setActiveMega(cat.slug)}
                  >
                    <Link
                      href={`/category/${cat.slug}`}
                      onClick={() => setActiveMega(null)}
                      className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-full whitespace-nowrap transition-all ${
                        isActive
                          ? "bg-[#2E1A47] text-[#FAF8FC]"
                          : isHovered
                          ? "bg-[#EAE2F3] text-[#2E1A47]"
                          : "text-[#4D3A66] hover:bg-[#EAE2F3]/70 hover:text-[#2E1A47]"
                      }`}
                    >
                      <span>{cat.name}</span>
                      {cat.subcategories.length > 0 && (
                        <ChevronDown
                          className={`w-3 h-3 transition-transform duration-200 ${
                            isHovered ? "rotate-180 opacity-100" : "opacity-60"
                          }`}
                          strokeWidth={1.6}
                        />
                      )}
                    </Link>
                  </div>
                );
              })}
            </nav>

            {/* Right Spherical Action Controls */}
            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {user?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAE2F3] border border-[#C7B1DF]/70 text-[#2E1A47] text-[10.5px] uppercase tracking-[0.12em] font-semibold hover:bg-[#C7B1DF] transition-colors mr-0.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.6} />
                  Admin
                </Link>
              )}

              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#2E1A47] hover:bg-[#EAE2F3]/80 transition-colors"
                aria-label="Search products"
                title="Search"
              >
                <Search className="w-[17px] h-[17px]" strokeWidth={1.6} />
              </button>

              <Link
                href={user ? "/account" : "/login"}
                className="h-9 px-2.5 rounded-full flex items-center justify-center gap-1.5 text-[#2E1A47] hover:bg-[#EAE2F3]/80 transition-colors"
                aria-label={user ? "My Account" : "Sign in"}
                title={user ? "My Account" : "Sign In"}
              >
                <User className="w-[17px] h-[17px]" strokeWidth={1.6} />
                {user && (
                  <span className="hidden xl:inline text-[11px] uppercase tracking-[0.1em] font-medium max-w-[68px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                )}
              </Link>

              <Link
                href="/wishlist"
                className="relative w-9 h-9 rounded-full flex items-center justify-center text-[#2E1A47] hover:bg-[#EAE2F3]/80 transition-colors"
                aria-label="Wishlist"
                title="Wishlist"
              >
                <Heart className="w-[17px] h-[17px]" strokeWidth={1.6} />
                {wishlistIds.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#DFC4E6] text-[#2E1A47] text-[9px] font-bold flex items-center justify-center">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setCartDrawerOpen(true)}
                className="relative h-9 px-3 sm:px-3.5 rounded-full bg-[#2E1A47] text-[#FAF8FC] hover:bg-[#3F2561] transition-colors inline-flex items-center gap-1.5 ml-0.5"
                aria-label="Shopping bag"
              >
                <ShoppingBag className="w-[16px] h-[16px]" strokeWidth={1.6} />
                <span className="hidden sm:inline text-[10.5px] uppercase tracking-[0.15em] font-medium">
                  Bag
                </span>
                {cart.itemCount > 0 && (
                  <span className="min-w-[17px] h-[17px] px-1 rounded-full bg-[#C7B1DF] text-[#2E1A47] text-[10px] font-bold flex items-center justify-center">
                    {cart.itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Floating Spherical Mega Menu Dropdown */}
          {activeMega && (
            <div className="hidden lg:block pointer-events-auto absolute left-0 right-0 top-full pt-2.5">
              <div className="rounded-3xl bg-[#FAF8FC]/98 backdrop-blur-xl border border-[#C7B1DF]/70 shadow-[0_28px_56px_-16px_rgba(46,26,71,0.22)] overflow-hidden">
                {categories
                  .filter((c) => c.slug === activeMega)
                  .map((cat) => (
                    <div
                      key={cat.id}
                      className="px-8 py-8 grid grid-cols-12 gap-8 items-center"
                    >
                      <div className="col-span-4 space-y-3">
                        <p className="text-[10px] uppercase tracking-[0.26em] text-[#735F8C]">
                          Curated Collection
                        </p>
                        <h3 className="font-serif text-3xl text-[#2E1A47]">
                          {cat.name}
                        </h3>
                        <p className="text-sm text-[#4D3A66] leading-relaxed">
                          {cat.description}
                        </p>
                        <Link
                          href={`/category/${cat.slug}`}
                          onClick={() => setActiveMega(null)}
                          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] font-semibold text-[#2E1A47] border-b border-[#2E1A47] pb-1 pt-2 hover:text-[#735F8C] transition-colors"
                        >
                          Explore {cat.name}
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>

                      <div className="col-span-4 border-l border-[#EAE2F3] pl-8">
                        <p className="text-[10px] uppercase tracking-[0.26em] text-[#735F8C] mb-4">
                          Browse {cat.name}
                        </p>
                        <ul className="space-y-2.5">
                          <li>
                            <Link
                              href={`/category/${cat.slug}`}
                              onClick={() => setActiveMega(null)}
                              className="group/sub text-sm font-semibold text-[#2E1A47] hover:text-[#735F8C] inline-flex items-center gap-2 transition-colors pb-1 border-b border-[#EAE2F3]"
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
                                  className="group/sub text-sm text-[#2E1A47] hover:text-[#735F8C] inline-flex items-center gap-2 transition-colors"
                                >
                                  <span className="w-0 group-hover/sub:w-3 h-px bg-[#C7B1DF] transition-all duration-200" />
                                  <span>{sub.name}</span>
                                  {sub.slug === "customize-crochet" && (
                                    <span className="text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#DFC4E6]/60 text-[#2E1A47] font-semibold">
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
                          className="block relative overflow-hidden rounded-2xl aspect-[4/3] bg-[#EAE2F3] border border-[#C7B1DF]/40 group"
                        >
                          <img
                            src={cat.cardImage}
                            alt={cat.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#2E1A47]/70 to-transparent text-[#FAF8FC]">
                            <span className="text-[10px] uppercase tracking-[0.2em]">
                              View {cat.name} →
                            </span>
                          </div>
                        </Link>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#2E1A47]/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-full max-w-xs bg-[#FAF8FC] h-full overflow-y-auto shadow-2xl flex flex-col border-r border-[#C7B1DF]/40">
            <div className="flex items-center justify-between px-5 py-5 border-b border-[#EAE2F3]">
              <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                <BrandLogo compact />
              </Link>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-[#2E1A47]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-1 flex-1">
              <Link
                href="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-3.5 text-xs uppercase tracking-[0.18em] font-semibold text-[#2E1A47] border-b border-[#EAE2F3]"
              >
                Shop All
              </Link>

              {categories.map((cat) => {
                const isExpanded = expandedMobileCat === cat.id;
                return (
                  <div key={cat.id} className="border-b border-[#EAE2F3]">
                    <div className="flex items-center justify-between py-3">
                      <Link
                        href={`/category/${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-xs uppercase tracking-[0.16em] font-medium flex-1 text-[#2E1A47]"
                      >
                        {cat.name}
                      </Link>
                      {cat.subcategories.length > 0 && (
                        <button
                          onClick={() =>
                            setExpandedMobileCat(isExpanded ? null : cat.id)
                          }
                          className="p-1 text-[#735F8C]"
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
                          className="block text-sm font-semibold text-[#2E1A47] py-1"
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
                            className="block text-sm text-[#4D3A66] py-1"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-4 space-y-2 text-sm text-[#4D3A66]">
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
                  className="block py-2 font-medium text-[#2E1A47]"
                >
                  {user ? "My Account" : "Sign In / Register"}
                </Link>
                {user?.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-full bg-[#2E1A47] text-[#FAF8FC] text-xs font-medium"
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

      {/* Search Overlay Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-[#2E1A47]/40 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 px-4">
          <div className="bg-[#FAF8FC] w-full max-w-2xl rounded-2xl shadow-2xl border border-[#C7B1DF] overflow-hidden">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 px-5 py-4 border-b border-[#EAE2F3]"
            >
              <Search className="w-5 h-5 text-[#735F8C]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search crochet items, jewellery, travertine, soy candles..."
                className="flex-1 bg-transparent text-[#2E1A47] placeholder-[#735F8C] text-sm sm:text-base focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="p-1.5 text-[#735F8C] hover:text-[#2E1A47]"
                aria-label="Close search"
              >
                <X className="w-5 h-5" />
              </button>
            </form>

            <div className="p-5 max-h-96 overflow-y-auto">
              {!searchQuery.trim() ? (
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#735F8C] mb-3">
                    Popular Curations
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Crochet Earrings",
                      "Kundan",
                      "Ceramic Vase",
                      "Rose & Oud Candle",
                      "Travertine",
                    ].map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setSearchQuery(term)}
                        className="px-3.5 py-1.5 rounded-full bg-[#EAE2F3]/70 hover:bg-[#C7B1DF]/60 text-xs text-[#2E1A47] transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : searching ? (
                <p className="text-sm text-[#735F8C] py-4">Searching the boutique...</p>
              ) : suggestions.length === 0 ? (
                <div className="py-6 text-center space-y-2">
                  <p className="text-sm text-[#2E1A47]">
                    No finds matched &ldquo;{searchQuery}&rdquo;.
                  </p>
                  <p className="text-xs text-[#735F8C]">
                    Try searching for crochet, pearl, ceramic, travertine, or candle.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#735F8C]">
                    Suggestions
                  </p>
                  {suggestions.map((hit) => (
                    <Link
                      key={hit.id}
                      href={`/product/${hit.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-4 p-2 rounded-lg hover:bg-[#EAE2F3]/50 transition-colors"
                    >
                      <img
                        src={hit.images[0]?.url || "/images/categories/crochet-jewelry.jpg"}
                        alt={hit.title}
                        className="w-12 h-14 object-cover rounded bg-[#EAE2F3]"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#2E1A47] truncate">
                          {hit.title}
                        </p>
                        <p className="text-xs text-[#735F8C]">{hit.category.name}</p>
                      </div>
                      <span className="text-sm font-medium text-[#2E1A47]">
                        {formatINR(hit.price)}
                      </span>
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="w-full mt-2 py-2.5 text-xs uppercase tracking-[0.15em] font-medium bg-[#2E1A47] text-[#FAF8FC] rounded-full hover:bg-[#3F2561]"
                  >
                    View all results for &ldquo;{searchQuery}&rdquo;
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
