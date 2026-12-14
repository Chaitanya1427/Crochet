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
} from "lucide-react";
import { useStore } from "@/components/Providers";
import { formatINR } from "@/lib/format";
import { AdminProductsTab, type AdminProduct, type AdminCategory } from "./AdminProductsTab";
import { AdminCategoriesTab } from "./AdminCategoriesTab";
import { AdminOrdersTab, type AdminOrder } from "./AdminOrdersTab";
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

  const [overview, setOverview] = useState<{
    kpis: Record<string, number>;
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
  const [customers, setCustomers] = useState<Array<{
    id: string;
    name: string;
    email: string;
    phone: string | null;
    createdAt: string;
    orders: Array<{ id: string; orderNumber: string; totalAmount: number; status: string }>;
  }>>([]);
  const [messages, setMessages] = useState<Array<{
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    createdAt: string;
  }>>([]);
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

  const tabs: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Overview & Analytics", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "categories", label: "Categories", icon: FolderTree },
    { id: "orders", label: "Orders", icon: ShoppingCart },
    { id: "customRequests", label: `Custom Crochet (${customRequests.length})`, icon: ImagePlus },
    { id: "customers", label: "Customers", icon: Users },
    { id: "coupons", label: "Coupons", icon: Ticket },
    { id: "homepage", label: "Homepage", icon: Sparkles },
    { id: "reviews", label: "Reviews", icon: MessageSquareQuote },
    { id: "settings", label: "Settings & Legal", icon: Settings },
  ];

  return (
    <div className="bg-[#FAF8FC] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#EAE2F3] pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#735F8C]">
              CuratedByPoosha Operations
            </p>
            <h1 className="font-serif text-4xl text-[#2E1A47]">Admin Studio</h1>
          </div>
          <p className="text-xs text-[#4D3A66]">
            Connected to live storefront database — all changes reflect immediately.
          </p>
        </div>

        {/* Admin Tab Bar */}
        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider font-medium whitespace-nowrap transition-colors ${
                tab === t.id
                  ? "bg-[#2E1A47] text-[#FAF8FC]"
                  : "bg-white border border-[#EAE2F3] text-[#2E1A47] hover:border-[#C7B1DF]"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {loading && !overview ? (
          <div className="h-64 rounded-xl bg-[#EAE2F3]/40 animate-pulse" />
        ) : (
          <>
            {tab === "overview" && overview && (
              <div className="space-y-8">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: "Total Sales", value: formatINR(overview.kpis.totalSales || 0) },
                    { label: "Realized Revenue", value: formatINR(overview.kpis.realizedRevenue || 0) },
                    { label: "Total Orders", value: overview.kpis.totalOrders || 0 },
                    { label: "Pending Orders", value: overview.kpis.pendingOrders || 0 },
                    { label: "Completed Orders", value: overview.kpis.completedOrders || 0 },
                    { label: "Active Products", value: overview.kpis.totalProducts || 0 },
                    { label: "Registered Customers", value: overview.kpis.totalCustomers || 0 },
                    { label: "Newsletter Subscribers", value: overview.kpis.newsletterCount || 0 },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="bg-white rounded-xl border border-[#EAE2F3] p-5 space-y-1"
                    >
                      <p className="text-xs text-[#735F8C]">{kpi.label}</p>
                      <p className="font-serif text-3xl text-[#2E1A47]">{kpi.value}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Low Stock Alert */}
                  <div className="lg:col-span-5 bg-white rounded-xl border border-[#EAE2F3] p-6 space-y-4">
                    <div className="flex items-center gap-2 text-[#2E1A47]">
                      <AlertTriangle className="w-4 h-4 text-amber-700" />
                      <h2 className="font-serif text-2xl">Low-Stock Products</h2>
                    </div>
                    {overview.lowStockProducts.length === 0 ? (
                      <p className="text-sm text-[#4D3A66]">All products are well stocked.</p>
                    ) : (
                      <div className="space-y-2.5 text-sm">
                        {overview.lowStockProducts.map((p) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between py-2 border-b border-[#EAE2F3] last:border-b-0"
                          >
                            <div>
                              <p className="font-medium text-[#2E1A47]">{p.title}</p>
                              <p className="text-xs text-[#735F8C]">{p.sku}</p>
                            </div>
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold">
                              {p.stock} left
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Category Performance & Best Sellers Analytics */}
                  <div className="lg:col-span-7 bg-white rounded-xl border border-[#EAE2F3] p-6 space-y-5">
                    <h2 className="font-serif text-2xl text-[#2E1A47]">
                      Category & Sales Analytics
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {overview.categoryPerformance.map((cat) => (
                        <div
                          key={cat.id}
                          className="p-3.5 rounded-lg bg-[#FAF8FC] border border-[#EAE2F3] space-y-1"
                        >
                          <p className="text-xs font-medium text-[#2E1A47] truncate">{cat.name}</p>
                          <p className="font-serif text-xl text-[#2E1A47]">
                            {formatINR(cat.revenue)}
                          </p>
                          <p className="text-[11px] text-[#735F8C]">
                            {cat.productCount} products
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-[#EAE2F3]">
                      <p className="text-xs uppercase tracking-wider text-[#735F8C] mb-2">
                        Top Selling Products
                      </p>
                      {overview.bestSellingAnalytics.length === 0 ? (
                        <p className="text-xs text-[#4D3A66]">
                          Sales analytics will populate as orders are placed.
                        </p>
                      ) : (
                        <div className="space-y-2 text-sm">
                          {overview.bestSellingAnalytics.map((item) => (
                            <div
                              key={item.productId}
                              className="flex items-center justify-between"
                            >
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

            {tab === "orders" && <AdminOrdersTab orders={orders} onReload={loadAll} />}

            {tab === "customRequests" && (
              <div className="space-y-4">
                <div className="bg-white rounded-xl border border-[#EAE2F3] p-6 space-y-4">
                  <h2 className="font-serif text-2xl text-[#2E1A47]">
                    Custom Crochet Photo Requests ({customRequests.length})
                  </h2>
                  {customRequests.length === 0 ? (
                    <p className="text-sm text-[#4D3A66]">
                      No custom crochet requests submitted yet. Customers can upload reference photos at /customize-crochet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {customRequests.map((req) => (
                        <div
                          key={req.id}
                          className="rounded-xl border border-[#EAE2F3] p-4 flex flex-col sm:flex-row gap-4 bg-[#FAF8FC]/60"
                        >
                          <a
                            href={req.referenceImage}
                            target="_blank"
                            rel="noreferrer"
                            className="w-full sm:w-36 h-44 rounded-lg overflow-hidden border border-[#C7B1DF] shrink-0 bg-[#EAE2F3]"
                          >
                            <img
                              src={req.referenceImage}
                              alt={req.requestNumber}
                              className="w-full h-full object-cover"
                            />
                          </a>
                          <div className="flex-1 space-y-2 text-xs">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-[#2E1A47]">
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
                                className="px-2 py-1 rounded border border-[#C7B1DF] bg-white text-xs font-medium"
                              >
                                {["NEW", "REVIEWED", "QUOTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((s) => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            </div>
                            <p className="text-[#2E1A47]">
                              {req.customerName} · {req.customerPhone} · {req.customerEmail}
                            </p>
                            <p className="text-[#4D3A66]">
                              Qty: {req.quantity}
                              {req.preferredColor ? ` · Colors: ${req.preferredColor}` : ""}
                              {req.preferredSize ? ` · Size: ${req.preferredSize}` : ""}
                              {req.budgetRange ? ` · Budget: ${req.budgetRange}` : ""}
                            </p>
                            <p className="p-2.5 rounded bg-white border border-[#EAE2F3] text-[#2E1A47]">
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
                                className="w-28 px-2.5 py-1 rounded border border-[#C7B1DF] bg-white text-xs"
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
                                className="flex-1 px-2.5 py-1 rounded border border-[#C7B1DF] bg-white text-xs"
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
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white rounded-xl border border-[#EAE2F3] overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#FAF8FC] border-b border-[#EAE2F3] text-xs uppercase text-[#735F8C]">
                      <tr>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Orders</th>
                        <th className="px-4 py-3">Total Spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE2F3]">
                      {customers.map((c) => {
                        const total = c.orders.reduce((s, o) => s + o.totalAmount, 0);
                        return (
                          <tr key={c.id}>
                            <td className="px-4 py-3">
                              <p className="font-medium text-[#2E1A47]">{c.name}</p>
                              <p className="text-xs text-[#735F8C]">
                                {c.email} {c.phone ? `· ${c.phone}` : ""}
                              </p>
                            </td>
                            <td className="px-4 py-3 text-xs">{c.orders.length} order(s)</td>
                            <td className="px-4 py-3 font-medium">{formatINR(total)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="lg:col-span-5 bg-white rounded-xl border border-[#EAE2F3] p-5 space-y-4">
                  <h2 className="font-serif text-2xl text-[#2E1A47]">
                    Contact Inquiries ({messages.length})
                  </h2>
                  {messages.length === 0 ? (
                    <p className="text-sm text-[#4D3A66]">No messages yet.</p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {messages.map((m) => (
                        <div
                          key={m.id}
                          className="p-3.5 rounded-lg bg-[#FAF8FC] border border-[#EAE2F3] text-xs space-y-1"
                        >
                          <p className="font-semibold text-[#2E1A47]">{m.subject}</p>
                          <p className="text-[#735F8C]">
                            {m.name} ({m.email})
                          </p>
                          <p className="text-[#4D3A66] pt-1">{m.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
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
              <div className="bg-white rounded-xl border border-[#EAE2F3] p-6 space-y-4">
                <h2 className="font-serif text-2xl text-[#2E1A47]">
                  Customer Review Moderation ({reviews.length})
                </h2>
                {reviews.length === 0 ? (
                  <p className="text-sm text-[#4D3A66]">
                    No customer reviews submitted yet. Reviews submitted on product pages appear here for approval.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="p-4 rounded-xl border border-[#EAE2F3] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <p className="text-xs text-[#735F8C]">
                            {rev.product.title} · {rev.rating}/5 ★ · by {rev.authorName}
                          </p>
                          <p className="font-serif text-xl text-[#2E1A47]">{rev.title}</p>
                          <p className="text-sm text-[#4D3A66]">{rev.comment}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleReviewPublish(rev.id, rev.isPublished)}
                            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold ${
                              rev.isPublished
                                ? "bg-emerald-100 text-emerald-900"
                                : "bg-[#2E1A47] text-[#FAF8FC]"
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
