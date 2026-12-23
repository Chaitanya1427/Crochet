import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { buildNoIndexMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildNoIndexMetadata(
  "Admin Studio",
  "CuratedByPoosha administration dashboard."
);

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="bg-[#FFFDF8] min-h-[70vh] flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#D8B8EB] p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#F3E8FA] flex items-center justify-center mx-auto text-[#5E2B7A]">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-serif text-3xl text-[#5E2B7A]">
            Administrator Access Required
          </h1>
          <p className="text-sm text-[#6F4B86]">
            {user
              ? "Your current account does not have administrator privileges."
              : "Please sign in with an administrator account to access the CuratedByPoosha Admin Studio."}
          </p>
          <Link
            href="/login"
            className="inline-block px-6 py-3 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-wider font-semibold"
          >
            Sign In as Admin
          </Link>
        </div>
      </div>
    );
  }

  return <AdminDashboardClient />;
}
