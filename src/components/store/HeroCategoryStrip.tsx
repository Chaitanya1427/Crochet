"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface QuickStripCard {
  label: string;
  href: string;
  image: string;
  badge?: string;
}

export function HeroCategoryStrip({ cards }: { cards: QuickStripCard[] }) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const scrollByAmount = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const delta = direction === "right" ? 320 : -320;
    scrollRef.current.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Scroll Controls */}
      <button
        type="button"
        onClick={() => scrollByAmount("left")}
        className="hidden md:flex absolute left-1 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/95 border border-[#C7B1DF] text-[#2E1A47] shadow-md items-center justify-center hover:bg-[#2E1A47] hover:text-[#FAF8FC] transition-colors"
        aria-label="Scroll collections left"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div
        ref={scrollRef}
        className="flex items-stretch gap-3.5 sm:gap-4 overflow-x-auto scroll-smooth pb-1 no-scrollbar"
        style={{ scrollbarWidth: "none" }}
      >
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group relative w-[132px] sm:w-[152px] lg:w-[162px] aspect-[4/5] rounded-2xl overflow-hidden shrink-0 border border-[#EAE2F3] bg-[#EAE2F3]/50 hover:border-[#C7B1DF] transition-all shadow-xs"
          >
            <img
              src={card.image}
              alt={card.label}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {card.badge && (
              <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#FAF8FC]/90 text-[#2E1A47] text-[9px] uppercase tracking-wider font-semibold">
                {card.badge}
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 pt-8 pb-2.5 px-2.5 bg-gradient-to-t from-[#2E1A47] via-[#2E1A47]/80 to-transparent text-center">
              <span className="block text-[12px] sm:text-[13px] font-medium text-[#FAF8FC] tracking-wide truncate">
                {card.label}
              </span>
            </div>
          </Link>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollByAmount("right")}
        className="hidden md:flex absolute right-1 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/95 border border-[#C7B1DF] text-[#2E1A47] shadow-md items-center justify-center hover:bg-[#2E1A47] hover:text-[#FAF8FC] transition-colors"
        aria-label="Scroll collections right"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
