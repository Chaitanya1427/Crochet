import React from "react";
import Link from "next/link";

export interface QuickStripCard {
  label: string;
  href: string;
  image: string;
  badge?: string;
}

export function HeroCategoryStrip({ cards }: { cards: QuickStripCard[] }) {
  return (
    <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-2.5 sm:py-3">
      <div className="grid grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
        {cards.slice(0, 8).map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="group relative aspect-square rounded-xl overflow-hidden border border-[#EAE2F3] bg-[#F3E8FA]/50 hover:border-[#9E58B8] transition-all shadow-xs"
          >
            <img
              src={card.image}
              alt={card.label}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {card.badge && (
              <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-[#FFFDF8]/95 text-[#5E2B7A] text-[8px] sm:text-[9px] uppercase tracking-wider font-semibold shadow-xs">
                {card.badge}
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 pt-5 pb-1.5 px-1.5 bg-gradient-to-t from-[#4A1F63] via-[#5E2B7A]/80 to-transparent text-center">
              <span className="block text-[10.5px] sm:text-[11.5px] font-medium text-[#FFFDF8] tracking-wide truncate">
                {card.label}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
