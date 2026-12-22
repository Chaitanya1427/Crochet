import React from "react";

export function BrandLogo({
  variant = "dark",
  compact = false,
  headerCompact = false,
}: {
  variant?: "dark" | "light";
  compact?: boolean;
  headerCompact?: boolean;
}) {
  const textPrimary = variant === "light" ? "text-[#FFFDF8]" : "text-[#5E2B7A]";
  const textSub = variant === "light" ? "text-[#D8B8EB]" : "text-[#9E58B8]";

  return (
    <span className="inline-flex items-center gap-2.5 select-none group">
      <span
        className={`${
          headerCompact
            ? "w-11 h-11 sm:w-12 sm:h-12"
            : compact
            ? "w-10 h-10 sm:w-11 sm:h-11"
            : "w-12 h-12"
        } rounded-full overflow-hidden border border-[#9E58B8]/50 bg-[#FFFDF8] shrink-0 shadow-xs transition-transform duration-300 group-hover:scale-105`}
      >
        <img
          src="/images/logo.jpeg"
          alt="Curated by Poosha Logo"
          className="w-full h-full object-cover"
        />
      </span>

      <span className={`${headerCompact ? "hidden 2xl:flex" : "hidden sm:flex"} flex-col text-left`}>
        <span
          className={`font-serif ${
            compact ? "text-[19px] xl:text-[21px]" : "text-[24px]"
          } tracking-[0.03em] font-semibold leading-none ${textPrimary}`}
        >
          CuratedByPoosha
        </span>
        <span
          className={`text-[8.5px] uppercase tracking-[0.26em] mt-1 leading-none ${textSub}`}
        >
          Fashion · Style · You
        </span>
      </span>
    </span>
  );
}
