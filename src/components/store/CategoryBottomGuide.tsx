import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Droplets,
  Flame,
  Gift,
  Heart,
  Layers,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";

export function CategoryBottomGuide({ slug }: { slug: string }) {
  /* 1. CROCHET ITEMS — Stitch Care Ritual + Custom Photo Commission Showcase */
  if (slug === "crochet-items") {
    return (
      <section className="border-t border-[#E7CFF2] bg-white/75">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-12 sm:py-16 space-y-12">
          {/* Yarn & Stitch Care Ledger */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
                Artisan Care Guide
              </p>
              <h2 className="font-serif text-3xl text-[#5E2B7A]">
                Keeping Your Crochet Timeless
              </h2>
              <p className="text-xs sm:text-sm text-[#6F4B86] leading-relaxed">
                Hand-stitched cotton yarn softens beautifully with age when treated gently.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[
                {
                  icon: Droplets,
                  title: "Gentle Cold Spot-Clean",
                  body: "Dab lightly with diluted mild detergent and cold water. Never twist, wring, or machine-wash delicate floral petals.",
                },
                {
                  icon: Sun,
                  title: "Reshape & Shade-Dry",
                  body: "Press excess moisture in a clean cotton towel and lay motifs flat in shade so wired stems and petals hold their curve.",
                },
                {
                  icon: ShieldCheck,
                  title: "Linen Pouch Storage",
                  body: "Keep crochet earrings and sling bags away from perfume sprays and hook clasps to avoid snagging fine cotton loops.",
                },
              ].map((tip) => (
                <div
                  key={tip.title}
                  className="p-5 rounded-xl bg-[#FAF6FC] border border-[#E7CFF2]/70 space-y-2"
                >
                  <tip.icon className="w-4 h-4 text-[#5E2B7A]" />
                  <h3 className="font-serif text-lg text-[#5E2B7A]">{tip.title}</h3>
                  <p className="text-xs text-[#6F4B86] leading-relaxed">{tip.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Crochet Photo Studio Invitation */}
          <div className="rounded-2xl overflow-hidden bg-gradient-to-r from-[#4A1F63] via-[#5E2B7A] to-[#7A3F9E] text-[#FFFDF8] grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 p-7 sm:p-10 space-y-3">
              <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.24em] text-[#D8B8EB]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Made-To-Order Studio</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#FFFDF8]">
                Have a Specific Bouquet, Colour, or Pattern in Mind?
              </h2>
              <p className="text-xs sm:text-sm text-[#F3E8FA]/85 max-w-xl leading-relaxed">
                Upload any reference image—matching saree shades, wedding return-gift bags, or custom mandir garlands—and we&apos;ll crochet it to order.
              </p>
              <div className="pt-1">
                <Link
                  href="/customize-crochet"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FFFDF8] text-[#4A1F63] text-xs uppercase tracking-[0.16em] font-semibold hover:bg-[#E7CFF2] transition-colors"
                >
                  <span>Upload Reference Photo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3 p-5 sm:p-7">
              <div className="aspect-square rounded-xl overflow-hidden border border-white/25">
                <img
                  src="/images/products/poosha-marigold-crochet-mala.jpeg"
                  alt="Custom marigold garland crochet"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="aspect-square rounded-xl overflow-hidden border border-white/25">
                <img
                  src="/images/products/poosha-crochet-red-rose-crossbody.jpeg"
                  alt="Custom sculpted rose crochet handbag"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /* 2. ARTIFICIAL JEWELLERY — Occasion Pairing Strips + Shine Longevity Guide */
  if (slug === "artificial-jewellery") {
    return (
      <section className="border-t border-[#E7CFF2] bg-[#FAF6FC]">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-12 sm:py-16 space-y-12">
          {/* Style by Occasion */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
                  Styling &amp; Pairing
                </p>
                <h2 className="font-serif text-3xl text-[#5E2B7A]">
                  Dress Every Celebration Effortlessly
                </h2>
              </div>
              <Link
                href="/category/artificial-jewellery"
                className="text-xs uppercase tracking-[0.16em] text-[#5E2B7A] border-b border-[#9E58B8] pb-0.5 self-start sm:self-auto"
              >
                Explore All Jewellery
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[
                {
                  title: "Bridal Kundan & Polki",
                  subtitle: "Lehenga & Saree Grandeur",
                  note: "Complete layered haars, chokers, matha patti, nath & cocktail rings.",
                  image: "/images/products/poosha-maharani-emerald-bridal-set-1.jpg",
                  href: "/category/artificial-jewellery?subcategory=jewellery-sets",
                },
                {
                  title: "Haldi & Mehndi Edit",
                  subtitle: "Floral Gota & Silk Thread",
                  note: "Featherlight marigold, pink kundan & rainbow haathphool sets.",
                  image: "/images/products/poosha-pink-kundan-pearl-jewellery-set.jpeg",
                  href: "/shop?q=Haldi",
                },
                {
                  title: "Daily Anti-Tarnish",
                  subtitle: "Office to Dinner Layering",
                  note: "Sweat-resistant gold pendant sets, clover studs & baguette collars.",
                  image: "/images/products/poosha-sapphire-clover-necklace.jpeg",
                  href: "/category/artificial-jewellery?subcategory=pendant-sets",
                },
              ].map((card) => (
                <Link
                  key={card.title}
                  href={card.href}
                  className="group bg-white rounded-xl overflow-hidden border border-[#E7CFF2] hover:border-[#9E58B8] transition-all flex items-center gap-4 p-3.5"
                >
                  <div className="w-24 h-28 rounded-lg overflow-hidden shrink-0 bg-[#F3E8FA]">
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A65A3]">
                      {card.subtitle}
                    </p>
                    <h3 className="font-serif text-xl text-[#5E2B7A] group-hover:text-[#9E58B8]">
                      {card.title}
                    </h3>
                    <p className="text-xs text-[#6F4B86] line-clamp-2">{card.note}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* 4-Step Shine Longevity Matrix */}
          <div className="rounded-2xl bg-white border border-[#E7CFF2] p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Last-On, First-Off",
                text: "Wear your jewellery after perfume, hairspray, and moisturizer have dried completely.",
              },
              {
                step: "02",
                title: "Dry Microfiber Wipe",
                text: "Gently wipe metal backs and pearl drops with a dry cloth after every outing.",
              },
              {
                step: "03",
                title: "Separate Zip Pouches",
                text: "Store kundan and baguette collars individually in butter paper or airtight boxes.",
              },
              {
                step: "04",
                title: "Zero Harsh Polishes",
                text: "Never use silver dip or liquid metal cleaners on plated or hand-enameled stones.",
              },
            ].map((rule) => (
              <div key={rule.step} className="space-y-1.5">
                <span className="text-xs font-serif text-[#9E58B8] tracking-widest">
                  CARE NOTE {rule.step}
                </span>
                <h3 className="font-serif text-lg text-[#5E2B7A]">{rule.title}</h3>
                <p className="text-xs text-[#6F4B86] leading-relaxed">{rule.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  /* 3. CANDLES — Vessel/Mood Selector + First-Burn & Safety Protocol */
  if (slug === "candles") {
    return (
      <section className="border-t border-[#E7CFF2] bg-white">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-12 sm:py-16 space-y-10">
          {/* Choose by Mood & Vessel */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                icon: Flame,
                title: "Festive Urli & Brass Diyas",
                desc: "Reusable antique elephant and scalloped brass platters poured with rose, lotus, and shimmer wax.",
                image: "/images/products/poosha-candle-diwali-flower-urli-pair.jpeg",
                href: "/category/candles?subcategory=decorative-candles",
              },
              {
                icon: Gift,
                title: "Window-Box Gifting Hampers",
                desc: "Ready-to-gift multi-votive boxes, pond sets, and Diwali laddoo packs curated for housewarmings.",
                image: "/images/products/poosha-candle-sunflower-urli-set.jpeg",
                href: "/category/candles?subcategory=gift-candles",
              },
              {
                icon: Layers,
                title: "Botanical Apothecary Jars",
                desc: "Bamboo-lid soy wax jars garnished with dried orange, star anise, cinnamon, and floral buds.",
                image: "/images/products/poosha-candle-spiced-orange-jar.jpeg",
                href: "/category/candles?subcategory=scented-candles",
              },
            ].map((mood) => (
              <Link
                key={mood.title}
                href={mood.href}
                className="group rounded-xl overflow-hidden border border-[#F3E8FA] bg-[#FFFDF8] hover:border-[#9E58B8] transition-all"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#F3E8FA]">
                  <img
                    src={mood.image}
                    alt={mood.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <div className="flex items-center gap-2 text-[#5E2B7A]">
                    <mood.icon className="w-4 h-4 text-[#9E58B8]" />
                    <h3 className="font-serif text-xl">{mood.title}</h3>
                  </div>
                  <p className="text-xs text-[#6F4B86] leading-relaxed">{mood.desc}</p>
                </div>
              </Link>
            ))}
          </div>

          {/* Soy Wax Burn Ritual & Safety Advisory */}
          <div className="rounded-2xl bg-[#3D1C37] text-[#FFFDF8] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#F5D3A7]">
                First-Burn Ritual &amp; Safety
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl">
                Trim to 5 mm Before Every Light
              </h2>
              <p className="text-xs sm:text-sm text-[#F3E8FA]/85 leading-relaxed">
                On your first burn, allow wax to pool near the rim to prevent tunneling, keep flames away from drafts, and note that all sweet-inspired candles (laddoo, gujiya, cake) are strictly non-edible decor.
              </p>
            </div>
            <Link
              href="/disclaimer"
              className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#F5D3A7]/60 text-[#FFFDF8] text-xs uppercase tracking-[0.16em] hover:bg-white/10 transition-colors"
            >
              <span>Candle Safety Notice</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  /* 4. HOME DECOR — Corner Styling Guide + Custom Housewarming Concierge */
  if (slug === "home-decor") {
    return (
      <section className="border-t border-[#E7CFF2] bg-white">
        <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-12 sm:py-16 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-[#8A65A3]">
                Interior &amp; Gifting Guide
              </p>
              <h2 className="font-serif text-3xl text-[#5E2B7A]">
                Style Every Corner — Tabletops, Walls &amp; Mandir
              </h2>
            </div>
            <Link
              href="/contact"
              className="text-xs uppercase tracking-[0.16em] font-semibold text-[#5E2B7A] border-b border-[#9E58B8] pb-0.5 self-start sm:self-auto"
            >
              Inquire for Custom &amp; Housewarming Sets
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                title: "Everlasting Floral Vases",
                desc: "Centerpiece ivory lilies, pastel tulips, and sunflower pots that stay crisp year-round without watering.",
                image: "/images/products/poosha-crochet-white-lily-bouquet.jpeg",
                href: "/category/home-decor?subcategory=aesthetic-home-accessories",
              },
              {
                title: "Coffee Table & Desk Coasters",
                desc: "Washable Nazariyya evil-eye coasters and convertible rose coasters that fold into mini bouquets.",
                image: "/images/products/poosha-crochet-evileye-coasters-1.jpeg",
                href: "/category/home-decor?subcategory=table-decor",
              },
              {
                title: "Mandir & Entrance Torans",
                desc: "Handwoven Shubh Labh doorway hangings, Guru Nanak relief tapestry, and dashboard marigold garlands.",
                image: "/images/products/poosha-crochet-marigold-shubh-labh.jpeg",
                href: "/category/home-decor?subcategory=wall-decor",
              },
            ].map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="group rounded-xl overflow-hidden border border-[#E7CFF2] bg-[#FAF6FC] hover:border-[#5E2B7A] transition-all"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F3E8FA]">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 space-y-1.5">
                  <h3 className="font-serif text-xl text-[#5E2B7A] group-hover:text-[#9E58B8]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#6F4B86] leading-relaxed">{item.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    );
  }

  /* Fallback for custom Admin-added categories */
  return (
    <section className="border-t border-[#E7CFF2] bg-[#FAF6FC]">
      <div className="max-w-[1460px] mx-auto px-3 sm:px-5 lg:px-6 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Heart className="w-5 h-5 text-[#5E2B7A]" />
          <p className="text-sm text-[#6F4B86]">
            Questions about styling, bulk gifting, or care for this collection?
          </p>
        </div>
        <Link
          href="/contact"
          className="px-5 py-2.5 rounded-full bg-[#5E2B7A] text-[#FFFDF8] text-xs uppercase tracking-[0.16em] font-semibold"
        >
          Message Our Studio
        </Link>
      </div>
    </section>
  );
}
