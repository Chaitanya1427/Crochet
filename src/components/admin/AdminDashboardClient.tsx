"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Ticket,
  Sparkles,
  MessageSquareQuote,
  Settings,
  AlertTriangle,
  ImagePlus,
  Database,
  RefreshCw,
  TrendingUp,
  Menu,
  X,
  ExternalLink,
  LogOut,
  ArrowRight,
  Bell,
  ChevronRight,
  IndianRupee,
  ShoppingBag,
  Mail,
  Boxes,
} from "lucide-react";
import { useStore } from "@/components/Providers";
import { formatINR } from "@/lib/format";
import { AdminProductsTab, type AdminProduct, type AdminCategory } from "./AdminProductsTab";
import { AdminCategoriesTab } from "./AdminCategoriesTab";
import { AdminOrdersTab, type AdminOrder } from "./AdminOrdersTab";
import {
  AdminCustomersTab,
  type AdminCustomerRecord,
  type AdminContactMessage,
  type AdminSubscriber,
} from "./AdminCustomersTab";
import {
  AdminCouponsTab,
  AdminHomepageTab,
  AdminSettingsTab,
} from "./AdminMarketingTab";

type TabId =
  | "overview"
  | "products"
  | "categories"
  | "orders"
  | "customRequests"
  | "customers"
  | "coupons"
  | "homepage"
  | "reviews"
  | "settings";

interface NavItemConfig {
  id: TabId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  badgeTone?: "purple" | "amber";
}

export function AdminDashboardClient() {
  const router = useRouter();
  const { showToast, user, refreshAuth } = useStore();
  const [tab, setTab] = useState<TabId>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reviewFilter, setReviewFilter] = useState<"ALL" | "PENDING" | "PUBLISHED">("ALL");

  const [overview, setOverview] = useState<{
    dbStatus?: {
      engine: string;
      provider: string;
      latencyMs: number;
      connected: boolean;
    };
    kpis: Record<string, number>;
    dailyTrends?: Array<{ date: string; label: string; orders: number; revenue: number }>;
    lowStockProducts: Array<{ id: string; title: string; sku: string; stock: number }>;
    bestSellingAnalytics: Array<{ productId: string; title: string; units: number; revenue: number }>;
    categoryPerformance: Array<{ id: string; name: string; productCount: number; revenue: number }>;
  } | null>(null);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [categories, setCategories] = useState<(AdminCategory & {
    description: string;
    bannerImage: string;
    cardImage: string;
    sortOrder: number;
    isActive: boolean;
    _count?: { products: number };
  })[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerRecord[]>([]);
  const [messages, setMessages] = useState<AdminContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<AdminSubscriber[]>([]);
  const [coupons, setCoupons] = useState([]);
  const [reviews, setReviews] = useState<Array<{
    id: string;
    authorName: string;
    rating: number;
    title: string;
    comment: string;
    isPublished: boolean;
    product: { title: string };
  }>>([]);
  const [homepage, setHomepage] = useState<{ sections: []; announcements: [] }>({
    sections: [],
    announcements: [],
  });
  const [settings, setSettings] = useState<Record<string, unknown> | null>(null);
  const [customRequests, setCustomRequests] = useState<Array<{
    id: string;
    requestNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    categoryType: string;
    preferredColor: string | null;
    preferredSize: string | null;
    budgetRange: string | null;
    quantity: number;
    referenceImage: string;
    referenceNotes: string;
    status: string;
    adminQuote: number | null;
    adminNotes: string | null;
    createdAt: string;
  }>>([]);

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const t = sp.get("tab") as TabId | null;
      if (t) setTab(t);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const selectTab = (nextTab: TabId) => {
    setTab(nextTab);
    setSidebarOpen(false);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", nextTab);
      window.history.replaceState({}, "", url.toString());
    } catch {
      // ignore
    }
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, pr, ct, or, cu, cp, rv, hp, st, cr] = await Promise.all([
        fetch("/api/admin/overview").then((r) => r.json()),
        fetch("/api/products?includeInactive=true").then((r) => r.json()),
        fetch("/api/categories?includeInactive=true").then((r) => r.json()),
        fetch("/api/orders").then((r) => r.json()),
        fetch("/api/admin/customers").then((r) => r.json()),
        fetch("/api/admin/coupons").then((r) => r.json()),
        fetch("/api/admin/reviews").then((r) => r.json()),
        fetch("/api/admin/homepage").then((r) => r.json()),
        fetch("/api/admin/settings").then((r) => r.json()),
        fetch("/api/custom-requests").then((r) => r.json()),
      ]);
      setOverview(ov);
      setProducts(pr.products || []);
      setCategories(ct.categories || []);
      setOrders(or.orders || []);
      setCustomers(cu.customers || []);
      setMessages(cu.messages || []);
      setSubscribers(cu.subscribers || []);
      setCoupons(cp.coupons || []);
      setReviews(rv.reviews || []);
      setHomepage({ sections: hp.sections || [], announcements: hp.announcements || [] });
      setSettings(st.settings || {});
      setCustomRequests(cr.requests || []);
    } catch {
      showToast("Error loading admin data", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshAuth();
    router.push("/login");
  };

  const toggleReviewPublish = async (id: string, isPublished: boolean) => {
    await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isPublished: !isPublished }),
    });
    showToast(isPublished ? "Review hidden" : "Review published");
    await loadAll();
  };

  const deleteReview = async (id: string) => {
    await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    showToast("Review deleted");
    await loadAll();
  };

  const quickRestockLow = async (id: string, currentStock: number, title: string) => {
    const res = await fetch(`/api/products/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stock: currentStock + 10 }),
    });
    if (res.ok) {
      showToast(`Restocked ${title} (+10 units)`);
      await loadAll();
    }
  };

  const filteredReviews = reviews.filter((r) => {
    if (reviewFilter === "PENDING") return !r.isPublished;
    if (reviewFilter === "PUBLISHED") return r.isPublished;
    return true;
  });

  const maxTrendRevenue = Math.max(
    1,
    ...(overview?.dailyTrends || []).map((d) => d.revenue)
  );
  const maxCategoryRevenue = Math.max(
    1,
    ...(overview?.categoryPerformance || []).map((c) => c.revenue)
  );

  const pendingOrdersCount = overview?.kpis.pendingOrders || 0;
  const pendingCustomCount = overview?.kpis.pendingCustomRequests || 0;
  const unreadMsgCount = overview?.kpis.unreadMessages || 0;
  const pendingReviewCount = overview?.kpis.pendingReviews || 0;
  const totalAttentionCount =
    pendingOrdersCount + pendingCustomCount + unreadMsgCount + pendingReviewCount;

  const navGroups: Array<{ group: string; items: NavItemConfig[] }> = [
    {
      group: "Overview",
      items: [
        {
          id: "overview",
          label: "Dashboard & Analytics",
          subtitle: "Revenue, trends & live operations",
          icon: LayoutDashboard,
        },
      ],
    },
    {
      group: "Catalog & Studio",
      items: [
        {
          id: "products",
          label: "Products & Inventory",
          subtitle: `${products.length} items · manage stock & colours`,
          icon: Package,
          badge: overview?.kpis.outOfStockCount || 0,
          badgeTone: "amber",
        },
        {
          id: "categories",
          label: "Categories & Subcategories",
          subtitle: `${categories.length} collections · banners & ordering`,
          icon: FolderTree,
        },
        {
          id: "customRequests",
          label: "Custom Crochet Studio",
          subtitle: `${customRequests.length} bespoke photo requests`,
          icon: ImagePlus,
          badge: pendingCustomCount,
          badgeTone: "purple",
        },
      ],
    },
    {
      group: "Sales & Customers",
      items: [
        {
          id: "orders",
          label: "Orders & Fulfilment",
          subtitle: `${orders.length} total orders · tracking & invoices`,
          icon: ShoppingCart,
          badge: pendingOrdersCount,
          badgeTone: "amber",
        },
        {
          id: "customers",
          label: "Customers, Inbox & Subscribers",
          subtitle: `${customers.length} accounts · ${messages.length} inquiries`,
          icon: Users,
          badge: unreadMsgCount,
          badgeTone: "amber",
        },
        {
          id: "reviews",
          label: "Reviews Moderation",
          subtitle: `${reviews.length} customer reviews`,
          icon: MessageSquareQuote,
          badge: pendingReviewCount,
          badgeTone: "purple",
        },
      ],
    },
    {
      group: "Growth & Configuration",
      items: [
        {
          id: "coupons",
          label: "Coupons & Discounts",
          subtitle: `${coupons.length} promo codes`,
          icon: Ticket,
        },
        {
          id: "homepage",
          label: "Homepage Banners & Ticker",
          subtitle: "Hero sections & announcement bar",
          icon: Sparkles,
        },
        {
          id: "settings",
          label: "Settings, Shipping & Legal",
          subtitle: "GSTIN, rates, COD & policies",
          icon: Settings,
        },
      ],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);
  const activeNav = allNavItems.find((i) => i.id === tab) || allNavItems[0];

  return (
    <div className="min-h-screen bg-[#F9F5FC] text-[#5E2B7A]">
      {/* Dedicated Sticky Admin Top Bar with Left Hamburger Trigger */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-md border-b border-[#E7CFF2] shadow-[0_2px_12px_-6px_rgba(94,43,122,0.14)]">
        <div className="max-w-[1600px] mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: Three-line Menu Trigger + Studio Title */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#D8B8EB] bg-[#FFFDF8] text-[#5E2B7A] hover:bg-[#F3E8FA] transition-colors shrink-0"
              aria-label="Open admin navigation menu"
            >
              <Menu className="w-5 h-5" />
              {totalAttentionCount > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-white" />
              )}
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[#8A65A3]">
                <span className="font-semibold text-[#5E2B7A] hidden sm:inline">
                  CuratedByPoosha Admin
                </span>
                <span className="hidden sm:inline">/</span>
                <span className="truncate">{activeNav.label}</span>
              </div>
              <h1 className="font-serif text-xl sm:text-2xl text-[#5E2B7A] leading-tight truncate">
                {activeNav.label}
              </h1>
            </div>
          </div>

          {/* Right: DB Health, Notifications, Live Store & Refresh */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {overview?.dbStatus && (
              <div
                className="hidden md:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFFDF8] border border-[#E7CFF2] text-xs text-[#5E2B7A]"
                title={`Provider: ${overview.dbStatus.provider}`}
              >
                <Database className="w-3.5 h-3.5 text-emerald-600" />
                <span className="font-semibold">{overview.dbStatus.engine}</span>
                <span className="text-[#8A65A3]">({overview.dbStatus.latencyMs} ms)</span>
              </div>
            )}

            {totalAttentionCount > 0 && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium hover:bg-amber-100"
                title="Items needing attention"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{totalAttentionCount}</span>
              </button>
            )}

            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#D8B8EB] bg-white text-xs font-medium text-[#5E2B7A] hover:bg-[#F3E8FA]"
            >
              <span>View Store</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#5E2B7A] text-[#FFFDF8] text-xs font-medium hover:bg-[#4A1F63] disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </header>

      {/* Slide-Out Left Admin Navigation Drawer (Appears on clicking the 3 lines on the left) */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-200 ${
          sidebarOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        aria-hidden={!sidebarOpen}
      >
        <div
          className="absolute inset-0 bg-[#2C103D]/45 backdrop-blur-[2px]"
          onClick={() => setSidebarOpen(false)}
        />

        <aside
          className={`relative h-full w-[300px] sm:w-[320px] max-w-[88vw] bg-white border-r border-[#E7CFF2] shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {/* Drawer Header */}
          <div className="px-5 py-4 border-b border-[#F3E8FA] flex items-center justify-between bg-[#FFFDF8]">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#8A65A3]">
                Control Center
              </p>
              <p className="font-serif text-2xl text-[#5E2B7A]">CuratedByPoosha</p>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="p-2 rounded-lg text-[#5E2B7A] hover:bg-[#F3E8FA]"
              aria-label="Close admin menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Navigation Sections */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            {navGroups.map((group) => (
              <div key={group.group} className="space-y-1.5">
                <p className="px-3 text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8A65A3]">
                  {group.group}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const active = tab === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectTab(item.id)}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all ${
                          active
                            ? "bg-[#5E2B7A] text-[#FFFDF8] shadow-xs"
                            : "text-[#5E2B7A] hover:bg-[#F3E8FA]/70"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              active ? "text-[#E7CFF2]" : "text-[#8A65A3]"
                            }`}
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate">{item.label}</p>
                            <p
                              className={`text-[10px] truncate ${
                                active ? "text-[#E7CFF2]/85" : "text-[#8A65A3]"
                              }`}
                            >
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {item.badge && item.badge > 0 ? (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                active
                                  ? "bg-white text-[#5E2B7A]"
                                  : item.badgeTone === "amber"
                                  ? "bg-amber-100 text-amber-900"
                                  : "bg-[#E7CFF2] text-[#5E2B7A]"
                              }`}
                            >
                              {item.badge}
                            </span>
                          ) : null}
                          <ChevronRight
                            className={`w-3.5 h-3.5 ${
                              active ? "text-[#E7CFF2]" : "text-[#D8B8EB]"
                            }`}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Drawer Footer */}
          <div className="p-4 border-t border-[#F3E8FA] bg-[#FFFDF8] space-y-3">
            {overview?.dbStatus && (
              <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-lg bg-white border border-[#F3E8FA]">
                <span className="flex items-center gap-1.5 text-[#5E2B7A] font-medium">
                  <Database className="w-3.5 h-3.5 text-emerald-600" />
                  {overview.dbStatus.engine}
                </span>
                <span className="text-[#8A65A3]">{overview.dbStatus.latencyMs} ms</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 px-1">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#5E2B7A] truncate">
                  {user?.name || "Store Administrator"}
                </p>
                <p className="text-[11px] text-[#8A65A3] truncate">
                  {user?.email || "admin@curatedbypoosha.in"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                target="_blank"
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-[#D8B8EB] bg-white text-xs font-medium text-[#5E2B7A] hover:bg-[#F3E8FA]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Storefront
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-red-200 bg-red-50 text-xs font-medium text-red-700 hover:bg-red-100"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Main Admin Workspace */}
      <main className="max-w-[1600px] mx-auto px-3 sm:px-6 py-6 sm:py-8">
        {loading && !overview ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-28 rounded-xl bg-white border border-[#F3E8FA] animate-pulse" />
              ))}
            </div>
            <div className="h-64 rounded-xl bg-white border border-[#F3E8FA] animate-pulse" />
          </div>
        ) : (
          <>
            {tab === "overview" && overview && (
              <div className="space-y-6">
                {/* Actionable Attention Strip */}
                {(pendingOrdersCount > 0 ||
                  pendingCustomCount > 0 ||
                  unreadMsgCount > 0 ||
                  pendingReviewCount > 0 ||
                  (overview.kpis.outOfStockCount || 0) > 0) && (
                  <div className="bg-white rounded-xl border border-[#E7CFF2] p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5E2B7A]">
                      <Bell className="w-4 h-4 text-amber-600" />
                      <span>Action Required</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {pendingOrdersCount > 0 && (
                        <button
                          type="button"
                          onClick={() => selectTab("orders")}
                          className="px-3.5 py-1.5 rounded-lg bg-[#F3E8FA] text-[#5E2B7A] text-xs font-medium hover:bg-[#E7CFF2]"
                        >
                          {pendingOrdersCount} Pending Order(s) →
                        </button>
                      )}
                      {pendingCustomCount > 0 && (
                        <button
                          type="button"
                          onClick={() => selectTab("customRequests")}
                          className="px-3.5 py-1.5 rounded-lg bg-[#F3E8FA] text-[#5E2B7A] text-xs font-medium hover:bg-[#E7CFF2]"
                        >
                          {pendingCustomCount} Custom Crochet Request(s) →
                        </button>
                      )}
                      {unreadMsgCount > 0 && (
                        <button
                          type="button"
                          onClick={() => selectTab("customers")}
                          className="px-3.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium"
                        >
                          {unreadMsgCount} Unread Inquiry →
                        </button>
                      )}
                      {pendingReviewCount > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setReviewFilter("PENDING");
                            selectTab("reviews");
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-[#F3E8FA] text-[#5E2B7A] text-xs font-medium"
                        >
                          {pendingReviewCount} Review(s) to Moderate →
                        </button>
                      )}
                      {(overview.kpis.outOfStockCount || 0) > 0 && (
                        <button
                          type="button"
                          onClick={() => selectTab("products")}
                          className="px-3.5 py-1.5 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs font-medium"
                        >
                          {overview.kpis.outOfStockCount} Out of Stock →
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Quick Module Launch Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                  {[
                    { id: "products" as TabId, label: "Manage Products", count: `${products.length} items`, icon: Package },
                    { id: "orders" as TabId, label: "Orders & Tracking", count: `${orders.length} orders`, icon: ShoppingCart },
                    { id: "categories" as TabId, label: "Categories", count: `${categories.length} groups`, icon: FolderTree },
                    { id: "customRequests" as TabId, label: "Custom Crochet", count: `${customRequests.length} briefs`, icon: ImagePlus },
                    { id: "homepage" as TabId, label: "Banners & Ticker", count: "Edit storefront", icon: Sparkles },
                    { id: "settings" as TabId, label: "Shipping & GST", count: "Store settings", icon: Settings },
                  ].map((quick) => {
                    const QIcon = quick.icon;
                    return (
                      <button
                        key={quick.id}
                        type="button"
                        onClick={() => selectTab(quick.id)}
                        className="group p-3.5 rounded-xl bg-white border border-[#F3E8FA] hover:border-[#9E58B8] text-left transition-all shadow-2xs hover:shadow-sm"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="p-2 rounded-lg bg-[#F3E8FA] text-[#5E2B7A] group-hover:bg-[#5E2B7A] group-hover:text-white transition-colors">
                            <QIcon className="w-4 h-4" />
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#D8B8EB] group-hover:text-[#5E2B7A]" />
                        </div>
                        <p className="text-xs font-semibold text-[#5E2B7A]">{quick.label}</p>
                        <p className="text-[11px] text-[#8A65A3]">{quick.count}</p>
                      </button>
                    );
                  })}
                </div>

                {/* Primary Business KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: "Total Sales", value: formatINR(overview.kpis.totalSales || 0), icon: IndianRupee },
                    { label: "Realized Revenue", value: formatINR(overview.kpis.realizedRevenue || 0), icon: TrendingUp },
                    { label: "Avg. Order Value", value: formatINR(overview.kpis.aov || 0), icon: ShoppingBag },
                    { label: "Total / Pending Orders", value: `${overview.kpis.totalOrders || 0} / ${overview.kpis.pendingOrders || 0}`, icon: ShoppingCart },
                    { label: "Active Products", value: overview.kpis.totalProducts || 0, icon: Package },
                    { label: "Out / Low Stock", value: `${overview.kpis.outOfStockCount || 0} / ${overview.kpis.lowStockCount || 0}`, icon: Boxes },
                    { label: "Registered Customers", value: overview.kpis.totalCustomers || 0, icon: Users },
                    { label: "Newsletter Subscribers", value: overview.kpis.newsletterCount || 0, icon: Mail },
                  ].map((kpi) => {
                    const KpiIcon = kpi.icon;
                    return (
                      <div
                        key={kpi.label}
                        className="bg-white rounded-xl border border-[#F3E8FA] p-5 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <p className="text-xs text-[#8A65A3]">{kpi.label}</p>
                          <p className="font-serif text-3xl text-[#5E2B7A]">{kpi.value}</p>
                        </div>
                        <span className="p-2.5 rounded-lg bg-[#FFFDF8] border border-[#F3E8FA] text-[#8A65A3]">
                          <KpiIcon className="w-4 h-4" />
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* 14-Day Trend + Recent Orders */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {overview.dailyTrends && (
                    <div className="lg:col-span-7 bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[#5E2B7A]">
                          <TrendingUp className="w-4 h-4 text-[#9E58B8]" />
                          <h2 className="font-serif text-2xl">14-Day Sales &amp; Order Trend</h2>
                        </div>
                        <span className="text-xs text-[#8A65A3]">Daily Gross Revenue (INR)</span>
                      </div>
                      <div
                        className="grid gap-1.5 sm:gap-2 items-end h-44 pt-4"
                        style={{ gridTemplateColumns: "repeat(14, minmax(0, 1fr))" }}
                      >
                        {overview.dailyTrends.map((day) => {
                          const pct = Math.max(6, Math.round((day.revenue / maxTrendRevenue) * 100));
                          return (
                            <div
                              key={day.date}
                              className="flex flex-col items-center justify-end h-full group"
                              title={`${day.label}: ${day.orders} order(s), ${formatINR(day.revenue)}`}
                            >
                              <div
                                style={{ height: `${day.revenue === 0 ? 6 : pct}%` }}
                                className={`w-full rounded-t transition-colors ${
                                  day.revenue > 0
                                    ? "bg-[#5E2B7A] group-hover:bg-[#9E58B8]"
                                    : "bg-[#F3E8FA]"
                                }`}
                              />
                              <span className="text-[9px] text-[#8A65A3] mt-1.5 truncate max-w-full">
                                {day.label.split(" ")[0]}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Live Recent Orders Feed */}
                  <div className="lg:col-span-5 bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-2xl text-[#5E2B7A]">Recent Orders</h2>
                      <button
                        type="button"
                        onClick={() => selectTab("orders")}
                        className="text-xs font-semibold text-[#5E2B7A] hover:underline"
                      >
                        Manage All →
                      </button>
                    </div>
                    {orders.length === 0 ? (
                      <p className="text-sm text-[#6F4B86]">No orders placed yet.</p>
                    ) : (
                      <div className="divide-y divide-[#F3E8FA] text-sm">
                        {orders.slice(0, 5).map((ord) => (
                          <div key={ord.id} className="py-2.5 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-medium text-[#5E2B7A] truncate">
                                #{ord.orderNumber} · {ord.customerName}
                              </p>
                              <p className="text-xs text-[#8A65A3] truncate">
                                {ord.shippingCity} · {ord.paymentMethod} ({ord.paymentStatus})
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="font-semibold text-[#5E2B7A]">{formatINR(ord.totalAmount)}</p>
                              <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-[#F3E8FA] text-[#5E2B7A] font-medium">
                                {ord.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Low Stock Alert with Quick Restock */}
                  <div className="lg:col-span-5 bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[#5E2B7A]">
                        <AlertTriangle className="w-4 h-4 text-amber-700" />
                        <h2 className="font-serif text-2xl">Low-Stock Alerts</h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => selectTab("products")}
                        className="text-xs font-semibold text-[#5E2B7A] hover:underline"
                      >
                        Inventory →
                      </button>
                    </div>
                    {overview.lowStockProducts.length === 0 ? (
                      <p className="text-sm text-[#6F4B86]">All products are well stocked.</p>
                    ) : (
                      <div className="space-y-2.5 text-sm">
                        {overview.lowStockProducts.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between gap-2 py-2 border-b border-[#F3E8FA] last:border-b-0"
                          >
                            <div className="min-w-0">
                              <p className="font-medium text-[#5E2B7A] truncate">{p.title}</p>
                              <p className="text-xs text-[#8A65A3]">{p.sku}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold">
                                {p.stock} left
                              </span>
                              <button
                                type="button"
                                onClick={() => quickRestockLow(p.id, p.stock, p.title)}
                                className="px-2 py-0.5 rounded border border-[#D8B8EB] text-[11px] font-medium text-[#5E2B7A] hover:bg-[#F3E8FA]"
                              >
                                +10
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Category Performance & Best Sellers Analytics */}
                  <div className="lg:col-span-7 bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-[#5E2B7A]">
                      Category &amp; Sales Analytics
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {overview.categoryPerformance.map((cat) => {
                        const share = Math.round((cat.revenue / maxCategoryRevenue) * 100);
                        return (
                          <div
                            key={cat.id}
                            className="p-3.5 rounded-lg bg-[#FFFDF8] border border-[#F3E8FA] space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <p className="text-xs font-medium text-[#5E2B7A] truncate">{cat.name}</p>
                              <p className="text-[11px] text-[#8A65A3]">{cat.productCount} products</p>
                            </div>
                            <p className="font-serif text-xl text-[#5E2B7A]">
                              {formatINR(cat.revenue)}
                            </p>
                            <div className="h-1.5 rounded-full bg-[#F3E8FA] overflow-hidden">
                              <div
                                style={{ width: `${cat.revenue > 0 ? Math.max(8, share) : 0}%` }}
                                className="h-full bg-[#5E2B7A] rounded-full"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="pt-2 border-t border-[#F3E8FA]">
                      <p className="text-xs uppercase tracking-wider text-[#8A65A3] mb-2">
                        Top Selling Products
                      </p>
                      {overview.bestSellingAnalytics.length === 0 ? (
                        <p className="text-xs text-[#6F4B86]">
                          Sales analytics will populate as orders are placed.
                        </p>
                      ) : (
                        <div className="space-y-2 text-sm">
                          {overview.bestSellingAnalytics.map((item) => (
                            <div key={item.productId} className="flex items-center justify-between">
                              <span>{item.title}</span>
                              <span className="font-medium">
                                {item.units} sold · {formatINR(item.revenue)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "products" && (
              <AdminProductsTab
                products={products}
                categories={categories}
                onReload={loadAll}
              />
            )}

            {tab === "categories" && (
              <AdminCategoriesTab categories={categories} onReload={loadAll} />
            )}

            {tab === "orders" && (
              <AdminOrdersTab
                orders={orders}
                onReload={loadAll}
                gstNumber={String(settings?.gstNumber || "")}
                businessAddress={String(settings?.businessAddress || "")}
              />
            )}

            {tab === "customRequests" && (
              <div className="space-y-4">
                <div className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-4">
                  <h2 className="font-serif text-2xl text-[#5E2B7A]">
                    Custom Crochet Photo Requests ({customRequests.length})
                  </h2>
                  {customRequests.length === 0 ? (
                    <p className="text-sm text-[#6F4B86]">
                      No custom crochet requests submitted yet. Customers can upload reference photos at /customize-crochet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {customRequests.map((req) => (
                        <div
                          key={req.id}
                          className="rounded-xl border border-[#F3E8FA] p-4 flex flex-col sm:flex-row gap-4 bg-[#FFFDF8]/60"
                        >
                          <a
                            href={req.referenceImage}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full sm:w-36 h-44 rounded-lg overflow-hidden border border-[#D8B8EB] shrink-0 bg-[#F3E8FA]"
                          >
                            <img
                              src={req.referenceImage}
                              alt={req.requestNumber}
                              className="w-full h-full object-cover"
                            />
                          </a>
                          <div className="flex-1 space-y-2 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-[#5E2B7A]">
                                {req.requestNumber} · {req.categoryType}
                              </span>
                              <select
                                value={req.status}
                                onChange={async (e) => {
                                  await fetch("/api/custom-requests", {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ id: req.id, status: e.target.value }),
                                  });
                                  showToast("Request status updated");
                                  await loadAll();
                                }}
                                className="px-2 py-1 rounded border border-[#D8B8EB] bg-white text-xs font-medium"
                              >
                                {["NEW", "REVIEWED", "QUOTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            </div>
                            <p className="text-[#5E2B7A]">
                              {req.customerName} · {req.customerPhone} · {req.customerEmail}
                            </p>
                            <p className="text-[#6F4B86]">
                              Qty: {req.quantity}
                              {req.preferredColor ? ` · Colors: ${req.preferredColor}` : ""}
                              {req.preferredSize ? ` · Size: ${req.preferredSize}` : ""}
                              {req.budgetRange ? ` · Budget: ${req.budgetRange}` : ""}
                            </p>
                            <p className="p-2.5 rounded bg-white border border-[#F3E8FA] text-[#5E2B7A]">
                              {req.referenceNotes}
                            </p>
                            <div className="flex items-center gap-2 pt-1">
                              <input
                                type="number"
                                defaultValue={req.adminQuote ?? ""}
                                placeholder="Quote (₹)"
                                onBlur={async (e) => {
                                  const val = e.target.value;
                                  await fetch("/api/custom-requests", {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ id: req.id, adminQuote: val || null }),
                                  });
                                  showToast("Quote saved");
                                }}
                                className="w-28 px-2.5 py-1 rounded border border-[#D8B8EB] bg-white text-xs"
                              />
                              <input
                                type="text"
                                defaultValue={req.adminNotes ?? ""}
                                placeholder="Studio notes..."
                                onBlur={async (e) => {
                                  await fetch("/api/custom-requests", {
                                    method: "PATCH",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ id: req.id, adminNotes: e.target.value }),
                                  });
                                  showToast("Notes saved");
                                }}
                                className="flex-1 px-2.5 py-1 rounded border border-[#D8B8EB] bg-white text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {tab === "customers" && (
              <AdminCustomersTab
                customers={customers}
                messages={messages}
                subscribers={subscribers}
                onReload={loadAll}
              />
            )}

            {tab === "coupons" && <AdminCouponsTab coupons={coupons} onReload={loadAll} />}

            {tab === "homepage" && (
              <AdminHomepageTab
                sections={homepage.sections}
                announcements={homepage.announcements}
                onReload={loadAll}
              />
            )}

            {tab === "reviews" && (
              <div className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-serif text-2xl text-[#5E2B7A]">
                    Customer Review Moderation ({filteredReviews.length})
                  </h2>
                  <div className="flex gap-2">
                    {(["ALL", "PENDING", "PUBLISHED"] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setReviewFilter(f)}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          reviewFilter === f
                            ? "bg-[#5E2B7A] text-white"
                            : "bg-[#F3E8FA] text-[#5E2B7A]"
                        }`}
                      >
                        {f === "ALL" ? "All" : f === "PENDING" ? "Pending" : "Published"}
                      </button>
                    ))}
                  </div>
                </div>
                {filteredReviews.length === 0 ? (
                  <p className="text-sm text-[#6F4B86]">
                    No customer reviews in this filter. Reviews submitted on product pages appear here for approval.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {filteredReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-4 rounded-xl border border-[#F3E8FA] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <p className="text-xs text-[#8A65A3]">
                            {rev.product.title} · {rev.rating}/5 ★ · by {rev.authorName}
                          </p>
                          <p className="font-serif text-xl text-[#5E2B7A]">{rev.title}</p>
                          <p className="text-sm text-[#6F4B86]">{rev.comment}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleReviewPublish(rev.id, rev.isPublished)}
                            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold ${
                              rev.isPublished
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-[#5E2B7A] text-[#FFFDF8]"
                            }`}
                          >
                            {rev.isPublished ? "Published (Hide)" : "Publish"}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteReview(rev.id)}
                            className="px-3 py-1.5 rounded-md border border-red-200 text-red-700 text-xs"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "settings" && settings && (
              <AdminSettingsTab initialSettings={settings} onReload={loadAll} />
            )}
          </>
        )}
      </main>
    </div>
  );
}
