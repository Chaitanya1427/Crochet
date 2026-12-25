import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

export interface CategoryHeroProps {
  slug: string;
  name: string;
  bannerImage: string;
  productCount: number;
}

export function CategoryHeroBanner({
  slug,
  name,
  bannerImage,
  productCount,
}: CategoryHeroProps) {
  /* 1. CROCHET ITEMS — Warm Lavender Atelier + Twin Arched Showcase */
  if (slug === "crochet-items") {
    return (
      <section className="relative overflow-hidden border-b border-[#E7CFF2] bg-gradient-to-br from-[#FBF7FF] via-[#F3E8FA] to-[#EAD7F8]">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-8 sm:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#8A65A3]">
                Hand-Knitted Craft · {productCount} Creations
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] text-[#4A1F63] leading-[1.06]">
                {name}
              </h1>
              <p className="text-sm text-[#6F4B86] max-w-xl">
                Every petal, charm, coaster, and bridal thread motif crafted stitch by stitch in small studio runs.
              </p>
              <div className="pt-1">
                <Link
                  href="/customize-crochet"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#4A1F63] transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D8B8EB]" />
                  <span>Customize With Photo</span>
                </Link>
              </div>
            </div>

            {/* Right: Distinct Overlapping Arched Atelier Frames */}
            <div className="lg:col-span-5 flex items-center justify-end gap-3 sm:gap-4">
              <div className="w-1/2 max-w-[200px] aspect-[4/5] rounded-t-full rounded-b-2xl overflow-hidden border-2 border-white shadow-md translate-y-2 bg-white">
                <img
                  src="/images/products/poosha-crochet-sunflower-vase.jpeg"
                  alt="Handmade crochet sunflower arrangement"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-1/2 max-w-[200px] aspect-[4/5] rounded-t-full rounded-b-2xl overflow-hidden border-2 border-white shadow-lg -translate-y-2 bg-white">
                <img
                  src="/images/products/poosha-crochet-olive-mirror-cowrie-set.jpeg"
                  alt="Handmade crochet jewellery set"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* 2. ARTIFICIAL JEWELLERY — Deep Plum Velvet Couture Split + Editorial Triptych */
  if (slug === "artificial-jewellery") {
    return (
      <section className="relative overflow-hidden border-b border-[#4A1F63] bg-gradient-to-r from-[#260C35] via-[#41175B] to-[#5E2B7A] text-[#FFFDF8]">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-8 sm:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-7 space-y-3.5">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#D8B8EB]">
                Bridal Kundan &amp; Anti-Tarnish Atelier · {productCount} Designs
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] text-[#FFFDF8] leading-[1.06]">
                {name}
              </h1>
              <p className="text-sm text-[#F3E8FA]/85 max-w-xl">
                Heirloom polki bridal suites, baguette crystal collars, and tarnish-resistant everyday silhouettes.
              </p>
            </div>

            {/* Right: Minimalist 3-Panel Editorial Jewellery Triptych */}
            <div className="lg:col-span-5 grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[#E7CFF2]/30">
                <img
                  src="/images/products/poosha-maharani-emerald-bridal-set-1.jpg"
                  alt="Bridal Kundan Heritage Set"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[#E7CFF2]/30 translate-y-2">
                <img
                  src="/images/products/poosha-emerald-baguette-collar-set.jpg"
                  alt="Contemporary Baguette Collar Set"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[#E7CFF2]/30">
                <img
                  src="/images/products/poosha-floral-pearl-hoops.jpeg"
                  alt="Floral Pearl Studs"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* 3. CANDLES — Atmospheric Dusk Cocoa-Plum Ambient Sanctuary */
  if (slug === "candles") {
    return (
      <section
        className="relative overflow-hidden border-b border-[#5E2B7A]/20 text-[#FFFDF8]"
        style={{
          background:
            "radial-gradient(circle at 80% 35%, rgba(217, 155, 96, 0.24), transparent 45%), linear-gradient(125deg, #32152A 0%, #4E2242 52%, #2A1228 100%)",
        }}
      >
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-8 sm:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-3.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.26em] text-[#F5D3A7]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Natural Soy &amp; Brass Urli Pours · {productCount} Candles</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] text-[#FFFDF8] leading-[1.06]">
                {name}
              </h1>
              <p className="text-sm text-[#F3E8FA]/85 max-w-lg">
                Clean-burning botanical jars, antique brass urli pours, and sculpted festive gift hampers.
              </p>
            </div>

            {/* Right: Circular Candlelight Trio */}
            <div className="lg:col-span-6 flex items-center justify-end gap-3 sm:gap-5">
              <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full overflow-hidden border-2 border-[#F5D3A7]/60 shadow-lg">
                <img
                  src="/images/products/poosha-candle-spiced-orange-jar.jpeg"
                  alt="Spiced Orange Botanical Soy Candle"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="w-36 h-36 sm:w-48 sm:h-48 rounded-full overflow-hidden border-2 border-[#FFFDF8]/75 shadow-xl">
                <img
                  src="/images/products/poosha-candle-elephant-violet-urli.jpeg"
                  alt="Royal Elephant Brass Urli Candle"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="hidden sm:block w-36 h-36 rounded-full overflow-hidden border-2 border-[#F5D3A7]/50 shadow-lg">
                <img
                  src="/images/products/poosha-candle-diwali-flower-urli-pair.jpeg"
                  alt="Festive Floral Brass Urli Candles"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* 4. HOME DECOR — Architectural Ivory Framed Gallery Header */
  if (slug === "home-decor") {
    return (
      <section className="relative border-b border-[#E7CFF2] bg-[#FAF6FC]">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-8 sm:py-10">
          <div className="rounded-2xl border border-[#D8B8EB]/70 bg-white/90 px-6 sm:px-10 py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#8A65A3]">
                Living Spaces, Vases &amp; Mandir Craft · {productCount} {productCount === 1 ? "Piece" : "Pieces"}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A] leading-none">
                {name}
              </h1>
              <p className="text-sm text-[#6F4B86] max-w-xl">
                Handcrafted tabletop bouquets, protective coasters, doorway Shubh Labh torans, and warm living essentials.
              </p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:gap-4">
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E7CFF2] bg-[#F3E8FA]">
                <img
                  src="/images/products/poosha-crochet-sunflower-vase.jpeg"
                  alt="Tabletop floral decor arrangement"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#E7CFF2] bg-[#F3E8FA]">
                <img
                  src="/images/products/poosha-crochet-evileye-coasters-1.jpeg"
                  alt="Handcrafted table coaster set"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* Fallback for any future Admin-created Category */
  return (
    <section className="border-b border-[#E7CFF2] bg-gradient-to-r from-[#FFFDF8] via-[#FAF3FE] to-[#FFFDF8]">
      <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-9 sm:py-12 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
            Curated Collection · {productCount} {productCount === 1 ? "Piece" : "Pieces"}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#5E2B7A]">{name}</h1>
        </div>
        {bannerImage && (
          <div className="w-48 aspect-[4/3] rounded-xl overflow-hidden border border-[#D8B8EB] shrink-0">
            <img src={bannerImage} alt={name} className="w-full h-full object-cover" />
          </div>
        )}
      </div>
    </section>
  );
}
