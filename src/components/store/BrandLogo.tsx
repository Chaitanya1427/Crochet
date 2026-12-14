import React from "react";

export function BrandLogo({
  variant = "dark",
  compact = false,
}: {
  variant?: "dark" | "light";
  compact?: boolean;
}) {
  const strokePrimary = variant === "light" ? "#FAF8FC" : "#2E1A47";
  const strokeAccent = variant === "light" ? "#C7B1DF" : "#9B7BB8";
  const textPrimary = variant === "light" ? "text-[#FAF8FC]" : "text-[#2E1A47]";
  const textSub = variant === "light" ? "text-[#C7B1DF]" : "text-[#735F8C]";

  return (
    <span className="inline-flex items-center gap-2.5 sm:gap-3 select-none group">
      {/* Bespoke CuratedByPoosha Atelier Crest */}
      <svg
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${compact ? "w-8 h-8" : "w-9 h-9 sm:w-10 sm:h-10"} shrink-0 transition-transform duration-500 group-hover:rotate-6`}
        aria-hidden="true"
      >
        <circle
          cx="22"
          cy="22"
          r="20"
          stroke={strokeAccent}
          strokeWidth="1.15"
        />
        <circle
          cx="22"
          cy="22"
          r="16.5"
          stroke={strokeAccent}
          strokeWidth="0.6"
          strokeDasharray="2 2.5"
        />
        {/* Four-point boutique sparkle at top */}
        <path
          d="M22 6.5L23.1 9.4L26 10.5L23.1 11.6L22 14.5L20.9 11.6L18 10.5L20.9 9.4L22 6.5Z"
          fill={strokeAccent}
        />
        {/* Interlocking stylized C & P monogram */}
        <path
          d="M20.2 17.4C17.2 17.4 15 19.6 15 22.8C15 26 17.2 28.2 20.2 28.2C21.6 28.2 22.8 27.6 23.6 26.7"
          stroke={strokePrimary}
          strokeWidth="1.45"
          strokeLinecap="round"
        />
        <path
          d="M22.5 29.2V17.6H25.8C27.8 17.6 29.2 18.8 29.2 20.6C29.2 22.4 27.8 23.6 25.8 23.6H22.5"
          stroke={strokePrimary}
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <span className="flex flex-col text-left">
        <span
          className={`font-serif ${
            compact ? "text-xl sm:text-[22px]" : "text-xl sm:text-[25px]"
          } tracking-[0.04em] font-semibold leading-none ${textPrimary}`}
        >
          CuratedByPoosha
        </span>
        <span
          className={`text-[8.5px] uppercase tracking-[0.3em] mt-1 leading-none ${textSub}`}
        >
          Atelier · India
        </span>
      </span>
    </span>
  );
}
