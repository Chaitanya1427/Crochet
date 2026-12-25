"use client";

import React, { useCallback, useEffect, useState } from "react";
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

export function AdminDashboardClient() {
  const { showToast } = useStore();
  const [tab, setTab] = useState<TabId>("overview");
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

  const tabs: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Overview & Analytics", icon: LayoutDashboard },
    { id: "products", label: `Products (${products.length})`, icon: Package },
    { id: "categories", label: `Categories (${categories.length})`, icon: FolderTree },
    { id: "orders", label: `Orders (${orders.length})`, icon: ShoppingCart },
    { id: "customRequests", label: `Custom Crochet (${customRequests.length})`, icon: ImagePlus },
    { id: "customers", label: `Customers & Inbox`, icon: Users },
    { id: "coupons", label: `Coupons (${coupons.length})`, icon: Ticket },
    { id: "homepage", label: "Homepage Banners", icon: Sparkles },
    { id: "reviews", label: `Reviews (${reviews.length})`, icon: MessageSquareQuote },
    { id: "settings", label: "Settings, Shipping & Legal", icon: Settings },
  ];

  return (
    <div className="bg-[#FFFDF8] min-h-screen py-10">
      <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#F3E8FA] pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#8A65A3]">
              CuratedByPoosha Operations
            </p>
            <h1 className="font-serif text-4xl text-[#5E2B7A]">Admin Studio</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {overview?.dbStatus && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E7CFF2] text-xs text-[#5E2B7A]">
                <Database className="w-3.5 h-3.5 text-emerald-600" />
                <span className="font-semibold">{overview.dbStatus.engine}</span>
                <span className="text-[#8A65A3]">({overview.dbStatus.latencyMs} ms)</span>
              </div>
            )}
            <button
              type="button"
              onClick={loadAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#D8B8EB] bg-white text-xs font-medium text-[#5E2B7A] hover:bg-[#F3E8FA]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Admin Tab Bar */}
        <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider font-medium whitespace-nowrap transition-colors ${
                tab === t.id
                  ? "bg-[#5E2B7A] text-[#FFFDF8]"
                  : "bg-white border border-[#F3E8FA] text-[#5E2B7A] hover:border-[#D8B8EB]"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {loading && !overview ? (
          <div className="h-64 rounded-xl bg-[#F3E8FA]/40 animate-pulse" />
        ) : (
          <>
            {tab === "overview" && overview && (
              <div className="space-y-8">
                {/* Actionable Attention Strip */}
                {(overview.kpis.pendingOrders > 0 ||
                  overview.kpis.pendingCustomRequests > 0 ||
                  overview.kpis.unreadMessages > 0 ||
                  overview.kpis.pendingReviews > 0 ||
                  overview.kpis.outOfStockCount > 0) && (
                  <div className="flex flex-wrap gap-2.5">
                    {overview.kpis.pendingOrders > 0 && (
                      <button
                        type="button"
                        onClick={() => setTab("orders")}
                        className="px-3.5 py-2 rounded-lg bg-[#F3E8FA] text-[#5E2B7A] text-xs font-medium hover:bg-[#E7CFF2]"
                      >
                        {overview.kpis.pendingOrders} Pending Order(s) to Process →
                      </button>
                    )}
                    {overview.kpis.pendingCustomRequests > 0 && (
                      <button
                        type="button"
                        onClick={() => setTab("customRequests")}
                        className="px-3.5 py-2 rounded-lg bg-[#F3E8FA] text-[#5E2B7A] text-xs font-medium hover:bg-[#E7CFF2]"
                      >
                        {overview.kpis.pendingCustomRequests} Custom Crochet Request(s) →
                      </button>
                    )}
                    {overview.kpis.unreadMessages > 0 && (
                      <button
                        type="button"
                        onClick={() => setTab("customers")}
                        className="px-3.5 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium"
                      >
                        {overview.kpis.unreadMessages} Unread Contact Inquiry →
                      </button>
                    )}
                    {overview.kpis.pendingReviews > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setReviewFilter("PENDING");
                          setTab("reviews");
                        }}
                        className="px-3.5 py-2 rounded-lg bg-[#F3E8FA] text-[#5E2B7A] text-xs font-medium"
                      >
                        {overview.kpis.pendingReviews} Review(s) Awaiting Approval →
                      </button>
                    )}
                  </div>
                )}

                {/* Primary Business KPIs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: "Total Sales", value: formatINR(overview.kpis.totalSales || 0) },
                    { label: "Realized Revenue", value: formatINR(overview.kpis.realizedRevenue || 0) },
                    { label: "Avg. Order Value", value: formatINR(overview.kpis.aov || 0) },
                    { label: "Total / Pending Orders", value: `${overview.kpis.totalOrders || 0} / ${overview.kpis.pendingOrders || 0}` },
                    { label: "Active Products", value: overview.kpis.totalProducts || 0 },
                    { label: "Out / Low Stock", value: `${overview.kpis.outOfStockCount || 0} / ${overview.kpis.lowStockCount || 0}` },
                    { label: "Registered Customers", value: overview.kpis.totalCustomers || 0 },
                    { label: "Newsletter Subscribers", value: overview.kpis.newsletterCount || 0 },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-white rounded-xl border border-[#F3E8FA] p-5 space-y-1"
                    >
                      <p className="text-xs text-[#8A65A3]">{kpi.label}</p>
                      <p className="font-serif text-3xl text-[#5E2B7A]">{kpi.value}</p>
                    </div>
                  ))}
                </div>

                {/* 14-Day Order & Revenue Trend Chart */}
                {overview.dailyTrends && (
                  <div className="bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[#5E2B7A]">
                        <TrendingUp className="w-4 h-4 text-[#9E58B8]" />
                        <h2 className="font-serif text-2xl">14-Day Sales &amp; Order Trend</h2>
                      </div>
                      <span className="text-xs text-[#8A65A3]">Daily Gross Revenue (INR)</span>
                    </div>
                    <div
                      className="grid gap-1.5 sm:gap-2 items-end h-36 pt-4"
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

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Low Stock Alert with Quick Restock */}
                  <div className="lg:col-span-5 bg-white rounded-xl border border-[#F3E8FA] p-6 space-y-4">
                    <div className="flex items-center gap-2 text-[#5E2B7A]">
                      <AlertTriangle className="w-4 h-4 text-amber-700" />
                      <h2 className="font-serif text-2xl">Low-Stock Products</h2>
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
      </div>
    </div>
  );
}
