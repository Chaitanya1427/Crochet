"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/components/Providers";

export function NewsletterSection() {
  const { showToast } = useStore();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast(data.message || "Subscribed!");
        setEmail("");
      } else {
        showToast(data.error || "Could not subscribe", "error");
      }
    } catch {
      showToast("Network error while subscribing", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="py-20 bg-[#F3E8FA]/50 border-t border-[#F3E8FA]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-5">
        <p className="text-[11px] uppercase tracking-[0.26em] text-[#8A65A3]">
          The Curated Circle
        </p>
        <h2 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A]">
          Stay In The Loop
        </h2>
        <p className="text-sm sm:text-base text-[#6F4B86] max-w-xl mx-auto leading-relaxed">
          Receive early access to small-batch crochet drops, seasonal candle releases,
          and intimate studio notes — sent thoughtfully, never noisily.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 max-w-md mx-auto flex flex-col sm:flex-row gap-3"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 px-4 py-3.5 rounded-md bg-white border border-[#D8B8EB] text-sm text-[#5E2B7A] placeholder-[#8A65A3] focus:outline-none focus:border-[#5E2B7A]"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3.5 rounded-md bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-[#4A1F63] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? "Joining..." : "Subscribe"}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </section>
  );
}
