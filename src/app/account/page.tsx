"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Package, MapPin, User as UserIcon, Heart, LogOut, Trash2, ShieldCheck } from "lucide-react";
import { useStore } from "@/components/Providers";
import { formatINR, INDIAN_STATES } from "@/lib/format";

interface OrderRecord {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  trackingNumber: string | null;
  trackingCarrier: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productTitle: string;
    variantName: string | null;
    quantity: number;
    lineTotal: number;
    productImage: string;
  }>;
}

interface AddressRecord {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export default function AccountPage() {
  const router = useRouter();
  const { user, authLoading, refreshAuth, refreshCart, refreshWishlist, showToast } = useStore();
  const [tab, setTab] = useState<"orders" | "addresses" | "profile">("orders");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [addresses, setAddresses] = useState<AddressRecord[]>([]);

  const [profileForm, setProfileForm] = useState({ name: "", phone: "" });
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    city: "",
    state: "Karnataka",
    pincode: "",
    isDefault: true,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    setProfileForm({ name: user.name, phone: user.phone || "" });

    fetch("/api/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => setOrders(d.orders || []))
      .catch(() => {});

    fetch("/api/account/addresses")
      .then((r) => (r.ok ? r.json() : { addresses: [] }))
      .then((d) => setAddresses(d.addresses || []))
      .catch(() => {});
  }, [user]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    await Promise.all([refreshAuth(), refreshCart(), refreshWishlist()]);
    showToast("Signed out");
    router.push("/");
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profileForm),
    });
    if (res.ok) {
      await refreshAuth();
      showToast("Profile updated");
    } else {
      showToast("Could not update profile", "error");
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pwForm),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("Password updated");
      setPwForm({ currentPassword: "", newPassword: "" });
    } else {
      showToast(data.error || "Could not update password", "error");
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addrForm),
    });
    const data = await res.json();
    if (res.ok) {
      showToast("Address saved");
      setAddresses((prev) => [data.address, ...prev]);
      setAddrForm({
        label: "Home",
        fullName: "",
        phone: "",
        line1: "",
        line2: "",
        city: "",
        state: "Karnataka",
        pincode: "",
        isDefault: false,
      });
    } else {
      showToast(data.error || "Could not save address", "error");
    }
  };

  const handleDeleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast("Address removed");
    }
  };

  if (authLoading || !user) {
    return <div className="min-h-[60vh] bg-[#FAF8FC]" />;
  }

  return (
    <div className="bg-[#FAF8FC] min-h-[75vh] py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#EAE2F3] mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#735F8C]">
              Customer Studio
            </p>
            <h1 className="font-serif text-4xl text-[#2E1A47]">
              Hello, {user.name}
            </h1>
            <p className="text-xs text-[#735F8C] mt-0.5">{user.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {user.role === "ADMIN" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#C7B1DF] text-[#2E1A47] text-xs uppercase tracking-wider font-semibold"
              >
                <ShieldCheck className="w-4 h-4" />
                Open Admin Dashboard
              </Link>
            )}
            <Link
              href="/wishlist"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#C7B1DF] bg-white text-xs uppercase tracking-wider"
            >
              <Heart className="w-3.5 h-3.5" />
              Wishlist
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-[#2E1A47] text-xs uppercase tracking-wider hover:bg-[#2E1A47] hover:text-[#FAF8FC] transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Pills */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-1">
          {[
            { id: "orders" as const, label: "Orders & Tracking", icon: Package },
            { id: "addresses" as const, label: "Saved Addresses", icon: MapPin },
            { id: "profile" as const, label: "Profile & Security", icon: UserIcon },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.14em] font-medium whitespace-nowrap transition-colors ${
                tab === t.id
                  ? "bg-[#2E1A47] text-[#FAF8FC]"
                  : "bg-white border border-[#EAE2F3] text-[#2E1A47]"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Orders Tab */}
        {tab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#EAE2F3] p-10 text-center space-y-3">
                <p className="font-serif text-2xl text-[#2E1A47]">No orders yet</p>
                <p className="text-sm text-[#4D3A66]">
                  Your curated purchases and tracking updates will appear here.
                </p>
                <Link
                  href="/shop"
                  className="inline-block px-6 py-3 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-wider"
                >
                  Explore Collections
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-xl border border-[#EAE2F3] p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EAE2F3]">
                    <div>
                      <p className="font-serif text-xl text-[#2E1A47]">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-[#735F8C]">
                        Placed on {new Date(order.createdAt).toLocaleDateString("en-IN")} ·{" "}
                        {order.paymentMethod} ({order.paymentStatus})
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-[#EAE2F3] text-xs font-semibold text-[#2E1A47]">
                        {order.status}
                      </span>
                      <span className="text-base font-semibold text-[#2E1A47]">
                        {formatINR(order.totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 text-sm">
                        <img
                          src={item.productImage}
                          alt={item.productTitle}
                          className="w-12 h-14 object-cover rounded bg-[#EAE2F3]"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-[#2E1A47]">{item.productTitle}</p>
                          <p className="text-xs text-[#735F8C]">
                            Qty {item.quantity}
                            {item.variantName ? ` · ${item.variantName}` : ""}
                          </p>
                        </div>
                        <span className="font-medium">{formatINR(item.lineTotal)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="text-[#4D3A66]">
                      {order.trackingNumber
                        ? `Tracking: ${order.trackingCarrier || "Courier"} — ${order.trackingNumber}`
                        : "Tracking details will appear once parcel dispatches."}
                    </span>
                    <Link
                      href={`/track-order?orderNumber=${encodeURIComponent(order.orderNumber)}&contact=${encodeURIComponent(user.email)}`}
                      className="underline font-medium text-[#2E1A47]"
                    >
                      View Live Tracking
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Addresses Tab */}
        {tab === "addresses" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              {addresses.length === 0 ? (
                <div className="bg-white rounded-xl border border-[#EAE2F3] p-6 text-sm text-[#4D3A66]">
                  No saved addresses yet. Add one using the form.
                </div>
              ) : (
                addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="bg-white rounded-xl border border-[#EAE2F3] p-5 flex justify-between gap-4"
                  >
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#2E1A47]">{addr.label}</span>
                        {addr.isDefault && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EAE2F3] text-[#2E1A47]">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="text-[#2E1A47]">{addr.fullName} · {addr.phone}</p>
                      <p className="text-[#4D3A66] text-xs">
                        {addr.line1} {addr.line2 ? `, ${addr.line2}` : ""}
                      </p>
                      <p className="text-[#4D3A66] text-xs">
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="p-2 text-[#735F8C] hover:text-red-700 self-start"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddAddress}
              className="lg:col-span-6 bg-white rounded-xl border border-[#EAE2F3] p-6 space-y-4"
            >
              <h2 className="font-serif text-2xl text-[#2E1A47]">Add New Address</h2>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={addrForm.label}
                  onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                  placeholder="Label (Home / Office)"
                  className="px-3 py-2 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
                <input
                  type="text"
                  required
                  value={addrForm.fullName}
                  onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                  placeholder="Full Name"
                  className="px-3 py-2 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="tel"
                  required
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                  placeholder="Phone Number"
                  className="px-3 py-2 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={addrForm.pincode}
                  onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                  placeholder="6-digit PIN Code"
                  className="px-3 py-2 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
              <input
                type="text"
                required
                value={addrForm.line1}
                onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                placeholder="Address Line 1"
                className="w-full px-3 py-2 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  placeholder="City"
                  className="px-3 py-2 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
                <select
                  value={addrForm.state}
                  onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                  className="px-3 py-2 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                >
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-[0.16em] font-semibold"
              >
                Save Address
              </button>
            </form>
          </div>
        )}

        {/* Profile Tab */}
        {tab === "profile" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <form
              onSubmit={handleProfileSave}
              className="bg-white rounded-xl border border-[#EAE2F3] p-6 space-y-4"
            >
              <h2 className="font-serif text-2xl text-[#2E1A47]">Account Details</h2>
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">Mobile Number</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-md bg-[#2E1A47] text-[#FAF8FC] text-xs uppercase tracking-wider font-semibold"
              >
                Save Changes
              </button>
            </form>

            <form
              onSubmit={handlePasswordChange}
              className="bg-white rounded-xl border border-[#EAE2F3] p-6 space-y-4"
            >
              <h2 className="font-serif text-2xl text-[#2E1A47]">Change Password</h2>
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) =>
                    setPwForm({ ...pwForm, currentPassword: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#4D3A66] mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#C7B1DF] bg-[#FAF8FC] text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-md border border-[#2E1A47] text-[#2E1A47] text-xs uppercase tracking-wider font-semibold hover:bg-[#2E1A47] hover:text-[#FAF8FC]"
              >
                Update Password
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
