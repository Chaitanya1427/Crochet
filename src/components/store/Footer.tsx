"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Instagram, Mail, Phone, MapPin, ArrowRight } from "lucide-react";
import { useStore } from "@/components/Providers";
import type { NavCategory } from "./Header";
import { BrandLogo } from "./BrandLogo";

export interface FooterSettings {
  businessName: string;
  businessEmail: string;
  supportPhone: string;
  businessAddress: string;
  gstNumber: string;
  instagramUrl: string;
  pinterestUrl: string;
  facebookUrl: string;
}

export function Footer({
  categories,
  settings,
}: {
  categories: NavCategory[];
  settings: FooterSettings;
}) {
  const pathname = usePathname();
  const { showToast } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Subscribed to newsletter!");
        setEmail("");
      } else {
        showToast(data.error || "Could not subscribe", "error");
      }
    } catch {
      showToast("Network error while subscribing", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#5E2B7A] text-[#F3E8FA] border-t border-[#D8B8EB]/20">
      <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Introduction */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-block">
              <BrandLogo variant="light" />
            </Link>
            <p className="text-sm text-[#F3E8FA]/80 leading-relaxed max-w-sm">
              A curated Indian boutique for handcrafted crochet items, crochet & artificial
              jewellery, tactile home decor, and slow-poured scented candles. Thoughtfully chosen
              for quiet, everyday beauty.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-full border border-[#D8B8EB]/40 flex items-center justify-center text-[#FFFDF8] hover:bg-[#D8B8EB] hover:text-[#5E2B7A] transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${settings.businessEmail}`}
                className="w-9 h-9 rounded-full border border-[#D8B8EB]/40 flex items-center justify-center text-[#FFFDF8] hover:bg-[#D8B8EB] hover:text-[#5E2B7A] transition-colors"
                aria-label="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Product Categories */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#D8B8EB] font-semibold">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/shop" className="hover:text-[#FFFDF8] transition-colors">
                  Shop All
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/category/${cat.slug}`}
                    className="hover:text-[#FFFDF8] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links & Support */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#D8B8EB] font-semibold">
              Customer Care
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="hover:text-[#FFFDF8] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#FFFDF8] transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-[#FFFDF8] transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[#FFFDF8] transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-[#FFFDF8] transition-colors">
                  My Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Contact */}
          <div className="lg:col-span-4 space-y-5">
            <div className="space-y-3">
              <h3 className="text-xs uppercase tracking-[0.2em] text-[#D8B8EB] font-semibold">
                Policies & Studio
              </h3>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#F3E8FA]/80">
                <Link href="/privacy-policy" className="hover:text-[#FFFDF8] underline-offset-4 hover:underline">
                  Privacy Policy
                </Link>
                <Link href="/terms" className="hover:text-[#FFFDF8] underline-offset-4 hover:underline">
                  Terms & Conditions
                </Link>
                <Link href="/shipping-returns" className="hover:text-[#FFFDF8] underline-offset-4 hover:underline">
                  Shipping & Returns
                </Link>
                <Link href="/disclaimer" className="hover:text-[#FFFDF8] underline-offset-4 hover:underline">
                  Disclaimer
                </Link>
              </div>
            </div>

            <div className="space-y-2 text-xs text-[#F3E8FA]/80">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#D8B8EB] shrink-0 mt-0.5" />
                <span>{settings.businessAddress}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#D8B8EB] shrink-0" />
                <span>{settings.supportPhone}</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#D8B8EB] shrink-0" />
                <span>{settings.businessEmail}</span>
              </p>
              {settings.gstNumber && (
                <p className="text-[11px] text-[#F3E8FA]/60 pt-0.5">
                  GSTIN: {settings.gstNumber}
                </p>
              )}
            </div>

            <form onSubmit={handleSubscribe} className="pt-1">
              <label className="block text-[11px] uppercase tracking-[0.18em] text-[#D8B8EB] mb-2">
                Join the Studio List
              </label>
              <div className="flex border border-[#D8B8EB]/40 rounded-md overflow-hidden bg-[#FFFDF8]/5">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="flex-1 px-3 py-2 text-xs bg-transparent text-[#FFFDF8] placeholder-[#F3E8FA]/50 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-3.5 py-2 bg-[#D8B8EB] text-[#5E2B7A] hover:bg-[#FFFDF8] transition-colors flex items-center gap-1 text-xs font-medium disabled:opacity-60"
                  aria-label="Subscribe"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#D8B8EB]/20 space-y-3 text-xs text-[#F3E8FA]/65">
          <p className="leading-relaxed text-[11px] text-[#F3E8FA]/70">
            <span className="font-semibold text-[#E7CFF2]">Disclaimer:</span> All crochet items,
            artificial jewellery, and candles are handcrafted or curated in small batches—subtle
            variations in stitch, shade, and wax finish are natural, and festive food-shaped
            candles are non-edible decor.{" "}
            <Link
              href="/disclaimer"
              className="underline underline-offset-4 text-[#E7CFF2] hover:text-[#FFFDF8]"
            >
              Read full Disclaimer
            </Link>
            .
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-[#F3E8FA]/60">
            <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
            <p>Thoughtfully crafted for discerning homes &amp; wardrobes across India.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
