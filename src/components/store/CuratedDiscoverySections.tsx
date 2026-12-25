"use client";

import React, { useId, useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

function ScrollCarousel({
  children,
  darkControls = false,
}: {
  children: React.ReactNode;
  darkControls?: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(280, el.clientWidth * 0.72);
    el.scrollBy({
      left: direction === "right" ? step : -step,
      behavior: "smooth",
    });
  };

  return (
    <div className="relative group/carousel">
      <button
        type="button"
        onClick={() => scrollByAmount("left")}
        aria-label="Scroll left"
        className={`hidden sm:flex items-center justify-center w-10 h-10 rounded-full shadow-md border transition-all absolute -left-3 top-1/2 -translate-y-1/2 z-20 opacity-0 group-hover/carousel:opacity-100 ${
          darkControls
            ? "bg-[#4A1F63] text-[#FFFDF8] border-[#D8B8EB]/40 hover:bg-[#5E2B7A]"
            : "bg-white text-[#5E2B7A] border-[#E7CFF2] hover:bg-[#F3E8FA]"
        }`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div
        ref={scrollerRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth pb-2 no-scrollbar snap-x snap-mandatory"
      >
        {children}
      </div>

      <button
        type="button"
        onClick={() => scrollByAmount("right")}
        aria-label="Scroll right"
        className={`hidden sm:flex items-center justify-center w-10 h-10 rounded-full shadow-md border transition-all absolute -right-3 top-1/2 -translate-y-1/2 z-20 ${
          darkControls
            ? "bg-[#4A1F63] text-[#FFFDF8] border-[#D8B8EB]/40 hover:bg-[#5E2B7A]"
            : "bg-white text-[#5E2B7A] border-[#E7CFF2] hover:bg-[#F3E8FA]"
        }`}
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}

/* 1. Screenshot 2 Inspiration: Circular-Ring "Collections To Celebrate In" */
interface CelebrateItem {
  title: string;
  offer: string;
  ringLabel: string;
  image: string;
  href: string;
}

const CELEBRATE_ITEMS: CelebrateItem[] = [
  {
    title: "Forever Bouquets",
    offer: "Everlasting Blooms",
    ringLabel: "Forever Crochet Bouquets",
    image: "/images/products/poosha-crochet-white-lily-bouquet.jpeg",
    href: "/category/crochet-items?subcategory=crochet-home-decor",
  },
  {
    title: "Haldi & Mehndi Sets",
    offer: "Handcrafted Edit",
    ringLabel: "Bridal Haldi Jewellery",
    image: "/images/products/poosha-pink-kundan-pearl-jewellery-set.jpeg",
    href: "/category/artificial-jewellery?subcategory=jewellery-sets",
  },
  {
    title: "Festive Urli Candles",
    offer: "Festive Brass Art",
    ringLabel: "Brass Urli Candles",
    image: "/images/products/poosha-candle-diwali-flower-urli-pair.jpeg",
    href: "/category/candles?subcategory=special-occasion-candles",
  },
  {
    title: "Mini Crochet Bags",
    offer: "Artisan Drops",
    ringLabel: "Handmade Crochet Bags",
    image: "/images/products/poosha-crochet-ivory-pearl-bow-bag.jpeg",
    href: "/category/crochet-items?subcategory=crochet-fashion-accessories",
  },
  {
    title: "Clover & Heart Chains",
    offer: "Anti-Tarnish Finish",
    ringLabel: "Anti-Tarnish Necklaces",
    image: "/images/products/poosha-sapphire-clover-necklace.jpeg",
    href: "/category/artificial-jewellery?subcategory=necklaces",
  },
  {
    title: "Shubh Labh & Torans",
    offer: "Temple & Door Decor",
    ringLabel: "Mandir & Door Decor",
    image: "/images/products/poosha-crochet-marigold-shubh-labh.jpeg",
    href: "/shop?q=Shubh",
  },
];

function CelebrateCard({ item }: { item: CelebrateItem }) {
  const pathId = useId().replace(/:/g, "");
  const ringText = `${item.ringLabel} • ${item.ringLabel} • ${item.ringLabel} • `;

  return (
    <Link
      href={item.href}
      className="group snap-start shrink-0 w-[235px] sm:w-[255px] aspect-[4/4.2] rounded-xl overflow-hidden relative bg-gradient-to-br from-[#6E348C] via-[#5E2B7A] to-[#3B1650] p-3 flex items-center justify-center shadow-sm hover:shadow-lg transition-all"
    >
      {/* Curved repeating ring typography */}
      <svg
        viewBox="0 0 240 240"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <path
            id={pathId}
            d="M 120, 120 m -102, 0 a 102,102 0 1,1 204,0 a 102,102 0 1,1 -204,0"
          />
        </defs>
        <text
          fill="#F3E8FA"
          fillOpacity="0.88"
          fontSize="9.2"
          fontWeight="500"
          letterSpacing="1.6"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {ringText}
          </textPath>
        </text>
      </svg>

      {/* Inner oval showcase frame */}
      <div className="relative w-[84%] h-[88%] rounded-[48%] overflow-hidden border-2 border-[#E7CFF2]/50 shadow-inner">
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#240B33]/90 via-[#240B33]/25 to-transparent" />
        <div className="absolute inset-x-3 bottom-4 text-center space-y-0.5">
          <h3 className="font-serif text-xl sm:text-2xl text-[#FFFDF8] leading-tight drop-shadow">
            {item.title}
          </h3>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#E7CFF2] font-semibold">
            {item.offer}
          </p>
        </div>
      </div>
    </Link>
  );
}

export function CelebrateInSection() {
  return (
    <section className="py-10 sm:py-12 max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8A65A3]">
            Festive, Gifting & Everyday Finds
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-[34px] font-semibold text-[#5E2B7A] mt-0.5">
            Collections To Celebrate In
          </h2>
        </div>
        <Link
          href="/shop"
          className="text-xs uppercase tracking-[0.16em] font-semibold text-[#5E2B7A] border-b border-[#9E58B8] pb-0.5 hover:text-[#9E58B8] shrink-0"
        >
          View All
        </Link>
      </div>

      <ScrollCarousel>
        {CELEBRATE_ITEMS.map((item) => (
          <CelebrateCard key={item.title} item={item} />
        ))}
      </ScrollCarousel>
    </section>
  );
}

/* 2. Screenshot 3 Inspiration: Editorial "Curator's Picks" Trend Cards */
const CURATORS_PICKS = [
  {
    headlineLine1: "BOHO",
    headlineLine2: "WAIST BELTS",
    caption: "Hand-stitched daisies, sunflowers & olive vines",
    image: "/images/products/poosha-crochet-sunflower-belt.jpeg",
    href: "/shop?q=belt",
  },
  {
    headlineLine1: "JEWELLERY",
    headlineLine2: "STACKING",
    caption: "Anti-tarnish clover bangles, watches & pavé cuffs",
    image: "/images/products/poosha-clover-bracelets.jpeg",
    href: "/category/artificial-jewellery?subcategory=fashion-accessories",
  },
  {
    headlineLine1: "COQUETTE",
    headlineLine2: "CHARMS",
    caption: "Blush bows, boba pearls & sweet crochet tags",
    image: "/images/products/poosha-crochet-blush-coquette-keychains.jpeg",
    href: "/shop?q=charm",
  },
  {
    headlineLine1: "URLI",
    headlineLine2: "CANDLELIGHT",
    caption: "Antique elephant & brass lotus botanical pours",
    image: "/images/products/poosha-candle-elephant-violet-urli.jpeg",
    href: "/category/candles?subcategory=decorative-candles",
  },
  {
    headlineLine1: "SUNSHINE",
    headlineLine2: "BOUQUETS",
    caption: "Everlasting handmade blooms that never wilt",
    image: "/images/products/poosha-crochet-sunflower-vase.jpeg",
    href: "/category/crochet-items?subcategory=crochet-home-decor",
  },
  {
    headlineLine1: "STATEMENT",
    headlineLine2: "EYEWEAR",
    caption: "Sculpted crystal inverted frames for soirées",
    image: "/images/products/poosha-crystal-undereye-glasses-2.jpeg",
    href: "/product/crystal-inverted-crescent-statement-glasses",
  },
];

export function CuratorsPicksSection() {
  return (
    <section className="py-10 sm:py-12 max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#8A65A3]">
            Styled by Poosha
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-[34px] font-semibold text-[#5E2B7A] mt-0.5">
            Curator&apos;s Picks
          </h2>
        </div>
        <Link
          href="/shop?featured=true"
          className="text-xs uppercase tracking-[0.16em] font-semibold text-[#5E2B7A] border-b border-[#9E58B8] pb-0.5 hover:text-[#9E58B8] shrink-0"
        >
          Shop Edit
        </Link>
      </div>

      <ScrollCarousel>
        {CURATORS_PICKS.map((pick) => (
          <Link
            key={pick.headlineLine1 + pick.headlineLine2}
            href={pick.href}
            className="group snap-start shrink-0 w-[230px] sm:w-[270px] aspect-[3/4] rounded-xl overflow-hidden relative bg-[#F3E8FA] shadow-xs hover:shadow-lg transition-all"
          >
            <img
              src={pick.image}
              alt={`${pick.headlineLine1} ${pick.headlineLine2}`}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E0A2B]/90 via-[#1E0A2B]/20 to-transparent" />
            <div className="absolute inset-x-4 bottom-5 text-center space-y-2">
              <div className="inline-block">
                <p className="text-xl sm:text-2xl font-extrabold tracking-wide text-[#FFFDF8] leading-[1.05] uppercase drop-shadow">
                  {pick.headlineLine1}
                </p>
                <p className="text-xl sm:text-2xl font-extrabold tracking-wide text-[#FFFDF8] leading-[1.1] uppercase inline-block border-b-2 border-[#D8B8EB] pb-0.5 drop-shadow">
                  {pick.headlineLine2}
                </p>
              </div>
              <p className="text-[11px] sm:text-xs text-[#F3E8FA]/95 leading-snug line-clamp-2">
                {pick.caption}
              </p>
            </div>
          </Link>
        ))}
      </ScrollCarousel>
    </section>
  );
}

/* 3. Screenshot 4 Inspiration: Royal Plum "LUXE EDIT" Split Feature + 2x2 Mosaic */
const LUXE_EDIT_TILES = [
  {
    title: "Bridal Haldi & Mehndi",
    image: "/images/products/poosha-crochet-olive-mirror-cowrie-set.jpeg",
    href: "/category/crochet-items?subcategory=crochet-jewellery",
  },
  {
    title: "Artisan Crochet Bags",
    image: "/images/products/poosha-crochet-red-rose-crossbody.jpeg",
    href: "/category/crochet-items?subcategory=crochet-fashion-accessories",
  },
  {
    title: "Boutique Urli Candles",
    image: "/images/products/poosha-candle-golden-rose-urli.jpeg",
    href: "/category/candles?subcategory=decorative-candles",
  },
  {
    title: "Crochet Home Decor",
    image: "/images/products/poosha-crochet-white-lily-bouquet.jpeg",
    href: "/category/crochet-items?subcategory=crochet-home-decor",
  },
];

export function LuxeEditSection() {
  return (
    <section className="my-6 bg-gradient-to-br from-[#2C0E3D] via-[#4A1D63] to-[#230933] text-[#FFFDF8] overflow-hidden border-y border-[#9E58B8]/30">
      <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Editorial Feature */}
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden min-h-[380px] sm:min-h-[450px] flex items-end border border-[#E7CFF2]/20 bg-[#230933]">
            <img
              src="/images/hero-couple-stars.jpg"
              alt="CuratedByPoosha Luxe Edit"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-top opacity-85"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1D072A] via-[#2C0E3D]/55 to-transparent" />

            <div className="relative z-10 p-6 sm:p-10 space-y-4">
              <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.26em] text-[#D8B8EB]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Curated Atelier Selection</span>
              </div>
              <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[#FFFDF8] leading-none">
                LUXE EDIT
              </h2>
              <p className="text-sm sm:text-base text-[#F3E8FA]/90 max-w-md leading-relaxed">
                A thoughtful assortment of handcrafted elegance, festive jewellery &amp; heirloom keepsakes.
              </p>
              <div className="pt-1">
                <Link
                  href="/shop?featured=true"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFFDF8] text-[#3B1650] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#E7CFF2] transition-colors shadow-md"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right 2x2 Mosaic of Curated Sub-Edits */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4 sm:gap-6">
            {LUXE_EDIT_TILES.map((tile) => (
              <Link
                key={tile.title}
                href={tile.href}
                className="group space-y-2.5"
              >
                <div className="aspect-square rounded-xl overflow-hidden bg-[#3B1650] border border-[#E7CFF2]/25 shadow-sm">
                  <img
                    src={tile.image}
                    alt={tile.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <p className="text-sm sm:text-base font-medium text-[#FFFDF8] group-hover:text-[#D8B8EB] transition-colors flex items-center justify-between">
                  <span>{tile.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* 4. Screenshot 5 Inspiration: "Find everything for your every need" Circular Bubbles */
const EXPLORE_BUBBLES = [
  {
    label: "Crochet Bouquets",
    image: "/images/products/poosha-crochet-lavender-tulip-vase.jpeg",
    href: "/category/crochet-items?subcategory=crochet-home-decor",
  },
  {
    label: "Sling Bags",
    image: "/images/products/poosha-crochet-daisy-sling-bag.jpeg",
    href: "/shop?q=Bag",
  },
  {
    label: "Bag Charms",
    image: "/images/products/poosha-crochet-boba-fruit-charms.jpeg",
    href: "/shop?q=charm",
  },
  {
    label: "Waist Belts",
    image: "/images/products/poosha-crochet-ivory-daisy-belt.jpeg",
    href: "/shop?q=belt",
  },
  {
    label: "Hair Accessories",
    image: "/images/products/poosha-crochet-sunflower-hair-waterfall.jpeg",
    href: "/shop?q=Hair",
  },
  {
    label: "Crochet Coasters",
    image: "/images/products/poosha-crochet-evileye-coasters-1.jpeg",
    href: "/shop?q=Coaster",
  },
  {
    label: "Crochet Jewellery",
    image: "/images/products/poosha-crochet-floral-ghungroo-jhumkas.jpeg",
    href: "/category/crochet-items?subcategory=crochet-jewellery",
  },
  {
    label: "Necklaces",
    image: "/images/products/poosha-ruby-heart-necklace.jpeg",
    href: "/category/artificial-jewellery?subcategory=necklaces",
  },
  {
    label: "Earrings",
    image: "/images/products/poosha-floral-pearl-hoops.jpeg",
    href: "/category/artificial-jewellery?subcategory=earrings",
  },
  {
    label: "Bridal & Festive Sets",
    image: "/images/products/poosha-maharani-emerald-bridal-set-1.jpg",
    href: "/category/artificial-jewellery?subcategory=jewellery-sets",
  },
  {
    label: "Pendant Sets",
    image: "/images/products/poosha-emerald-baguette-collar-set.jpg",
    href: "/category/artificial-jewellery?subcategory=pendant-sets",
  },
  {
    label: "Scented Candles",
    image: "/images/products/poosha-candle-spiced-orange-jar.jpeg",
    href: "/category/candles?subcategory=scented-candles",
  },
  {
    label: "Gift Boxes",
    image: "/images/products/poosha-candle-sunflower-urli-set.jpeg",
    href: "/category/candles?subcategory=gift-candles",
  },
  {
    label: "Festive Puja",
    image: "/images/products/poosha-crochet-saffron-shubh-labh.jpeg",
    href: "/shop?q=Shubh",
  },
  {
    label: "Wall & Charging Pockets",
    image: "/images/products/poosha-crochet-lavender-wall-pouch.jpeg",
    href: "/category/crochet-items?subcategory=crochet-home-decor",
  },
  {
    label: "Custom Crochet",
    image: "/images/products/poosha-marigold-crochet-mala.jpeg",
    href: "/customize-crochet",
  },
];

export function ExploreMoreBubblesSection() {
  return (
    <section className="py-10 sm:py-14 max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6">
      <div className="mb-6">
        <p className="text-xs font-medium text-[#8A65A3]">Explore More</p>
        <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#5E2B7A] mt-0.5">
          Find everything for your every need
        </h2>
      </div>

      <ScrollCarousel>
        {EXPLORE_BUBBLES.map((bubble) => (
          <Link
            key={bubble.label}
            href={bubble.href}
            className="group snap-start shrink-0 w-[108px] sm:w-[126px] flex flex-col items-center text-center gap-2.5"
          >
            <div className="w-[100px] h-[100px] sm:w-[118px] sm:h-[118px] rounded-full overflow-hidden border-2 border-[#E7CFF2] group-hover:border-[#5E2B7A] bg-[#F3E8FA] shadow-xs transition-all">
              <img
                src={bubble.image}
                alt={bubble.label}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <span className="text-xs sm:text-[13px] font-medium text-[#4A1F63] group-hover:text-[#9E58B8] leading-tight">
              {bubble.label}
            </span>
          </Link>
        ))}
      </ScrollCarousel>
    </section>
  );
}
