import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcryptjs";
import { batch3Products, type SeedProductInput } from "./seed-batch3";
import { batch4Products } from "./seed-batch4";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding CuratedByPoosha database...");

  // 1. Users (Admin & Demo Customer)
  const adminPassword = await bcrypt.hash("Admin@Poosha2026", 12);
  const customerPassword = await bcrypt.hash("Poosha@2026", 12);

  await prisma.user.upsert({
    where: { email: "admin@curatedbypoosha.in" },
    update: {},
    create: {
      name: "Poosha Sharma (Admin)",
      email: "admin@curatedbypoosha.in",
      phone: "+91 98765 43210",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });

  const demoCustomer = await prisma.user.upsert({
    where: { email: "ananya@example.in" },
    update: {},
    create: {
      name: "Ananya Verma",
      email: "ananya@example.in",
      phone: "+91 98201 44556",
      passwordHash: customerPassword,
      role: "CUSTOMER",
    },
  });

  await prisma.address.deleteMany({ where: { userId: demoCustomer.id } });
  await prisma.address.create({
    data: {
      userId: demoCustomer.id,
      label: "Home",
      fullName: "Ananya Verma",
      phone: "+91 98201 44556",
      line1: "402, Magnolia Residences, 12th Main HAL 2nd Stage",
      line2: "Indiranagar",
      city: "Bengaluru",
      state: "Karnataka",
      pincode: "560038",
      isDefault: true,
    },
  });

  // Migrate legacy category slugs cleanly if present
  const legacyCrochet = await prisma.category.findUnique({ where: { slug: "crochet-jewelry" } });
  if (legacyCrochet) {
    await prisma.category.update({
      where: { id: legacyCrochet.id },
      data: { slug: "crochet-items", name: "Crochet Items" },
    });
  }
  const legacyArtificial = await prisma.category.findUnique({ where: { slug: "artificial-jewelry" } });
  if (legacyArtificial) {
    await prisma.category.update({
      where: { id: legacyArtificial.id },
      data: { slug: "artificial-jewellery", name: "Artificial Jewellery" },
    });
  }

  // 2. Categories & Subcategories (with double-L Jewellery & complete Crochet Items)
  const categoriesData = [
    {
      name: "Crochet Items",
      slug: "crochet-items",
      description:
        "Complete handcrafted crochet — micro-crochet jewellery, fashion accessories, artisanal home decor, and bespoke custom crochet creations made to order.",
      bannerImage: "/images/categories/crochet-jewelry.jpg",
      cardImage: "/images/categories/crochet-jewelry.jpg",
      sortOrder: 1,
      subcategories: [
        { name: "Crochet Jewellery", slug: "crochet-jewellery", sortOrder: 1 },
        { name: "Crochet Fashion Accessories", slug: "crochet-fashion-accessories", sortOrder: 2 },
        { name: "Crochet Home Decor", slug: "crochet-home-decor", sortOrder: 3 },
        { name: "Customize Crochet", slug: "customize-crochet", sortOrder: 4 },
      ],
    },
    {
      name: "Artificial Jewellery",
      slug: "artificial-jewellery",
      description:
        "Contemporary champagne-gold plating, sculptural chandbalis, and modern pearl silhouettes designed for effortless elegance from day to soirée.",
      bannerImage: "/images/categories/artificial-jewelry.jpg",
      cardImage: "/images/categories/artificial-jewelry.jpg",
      sortOrder: 2,
      subcategories: [
        { name: "Earrings", slug: "earrings", sortOrder: 1 },
        { name: "Pendant Sets", slug: "pendant-sets", sortOrder: 2 },
        { name: "Bangles", slug: "bangles", sortOrder: 3 },
        { name: "Jewellery Sets", slug: "jewellery-sets", sortOrder: 4 },
        { name: "Fashion Accessories", slug: "fashion-accessories", sortOrder: 5 },
      ],
    },
    {
      name: "Home Decor",
      slug: "home-decor",
      description:
        "Tactile ceramic vessels, natural travertine accents, and warm sculptural objects curated to bring quiet luxury to everyday spaces.",
      bannerImage: "/images/categories/home-decor.jpg",
      cardImage: "/images/categories/home-decor.jpg",
      sortOrder: 3,
      subcategories: [
        { name: "Decorative Accessories", slug: "decorative-accessories", sortOrder: 1 },
        { name: "Handmade Decor", slug: "handmade-decor", sortOrder: 2 },
        { name: "Table Decor", slug: "table-decor", sortOrder: 3 },
        { name: "Wall Decor", slug: "wall-decor", sortOrder: 4 },
        { name: "Aesthetic Home Accessories", slug: "aesthetic-home-accessories", sortOrder: 5 },
      ],
    },
    {
      name: "Candles",
      slug: "candles",
      description:
        "Small-batch hand-poured soy wax candles infused with fine botanical oils, crafted in frosted vessels and sculptural silhouettes.",
      bannerImage: "/images/categories/candles.jpg",
      cardImage: "/images/categories/candles.jpg",
      sortOrder: 4,
      subcategories: [
        { name: "Decorative Candles", slug: "decorative-candles", sortOrder: 1 },
        { name: "Handmade Candles", slug: "handmade-candles", sortOrder: 2 },
        { name: "Scented Candles", slug: "scented-candles", sortOrder: 3 },
        { name: "Gift Candles", slug: "gift-candles", sortOrder: 4 },
        { name: "Special Occasion Candles", slug: "special-occasion-candles", sortOrder: 5 },
      ],
    },
  ];

  const categoryMap = new Map<string, string>();
  const subcategoryMap = new Map<string, string>();

  for (const cat of categoriesData) {
    const savedCat = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        bannerImage: cat.bannerImage,
        cardImage: cat.cardImage,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        bannerImage: cat.bannerImage,
        cardImage: cat.cardImage,
        sortOrder: cat.sortOrder,
        isActive: true,
      },
    });
    categoryMap.set(cat.slug, savedCat.id);

    const validSlugs = cat.subcategories.map((s) => s.slug);
    for (const sub of cat.subcategories) {
      const savedSub = await prisma.subcategory.upsert({
        where: { slug: sub.slug },
        update: {
          name: sub.name,
          categoryId: savedCat.id,
          sortOrder: sub.sortOrder,
          isActive: true,
        },
        create: {
          name: sub.name,
          slug: sub.slug,
          categoryId: savedCat.id,
          sortOrder: sub.sortOrder,
          isActive: true,
        },
      });
      subcategoryMap.set(sub.slug, savedSub.id);
    }

    await prisma.subcategory.deleteMany({
      where: {
        categoryId: savedCat.id,
        slug: { notIn: validSlugs },
      },
    });
  }

  // Remove any previously seeded stock/demo products cleanly (including test OrderItems)
  const demoProducts = await prisma.product.findMany({
    where: { isDemo: true },
    select: { id: true },
  });
  if (demoProducts.length > 0) {
    const demoIds = demoProducts.map((d) => d.id);
    await prisma.orderItem.deleteMany({ where: { productId: { in: demoIds } } });
    await prisma.cartItem.deleteMany({ where: { productId: { in: demoIds } } });
    await prisma.wishlistItem.deleteMany({ where: { productId: { in: demoIds } } });
    await prisma.review.deleteMany({ where: { productId: { in: demoIds } } });
    await prisma.product.deleteMany({ where: { id: { in: demoIds } } });
  }

  // 3. Curated Real CuratedByPoosha Products (100% authentic catalog media)
  const productsData = [
    // Real Curated by Poosha Product Photography
    {
      title: "Lavender Enamel Floral Pearl Studs",
      slug: "lavender-enamel-floral-pearl-studs",
      shortDescription: "Signature lilac-purple enamel round studs accented with a gold floral pearl motif.",
      description:
        "Handpicked from our signature Curated by Poosha edit, these luminous lavender enamel round studs feature delicate gold-beaded rims, emerald leaf detailing, and a glowing pearl centerpiece.",
      price: 599,
      originalPrice: 799,
      sku: "CBP-ARJ-101",
      material: "18k Gold-Tone Anti-Tarnish Brass & Enamel",
      color: "Orchid Lavender & Gold",
      dimensions: "2.2 cm diameter",
      weight: "9 g (pair)",
      careInstructions: "Wipe gently with a soft dry cloth after wear and store in your Curated by Poosha pouch.",
      specifications: JSON.stringify({
        Plating: "Anti-Tarnish Gold Tone",
        Finish: "Hand-Inlaid Enamel & Faux Pearl",
        Card: "Signature Curated by Poosha Card",
      }),
      stock: 14,
      lowStockThreshold: 4,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "earrings",
      image: "/images/products/poosha-lavender-studs.jpeg",
      isDemo: false,
      variants: [
        { name: "Orchid Lavender & Gold", colorName: "Orchid Lavender", colorHex: "#9E58B8", sku: "CBP-ARJ-101-LV", priceDelta: 0, stock: 14 },
      ],
    },
    {
      title: "Pave Crystal Heart Locket Pendant Set",
      slug: "pave-crystal-heart-pendant-necklace",
      shortDescription: "Dainty gold-tone chain with sparkling crystal-pavé sculpted heart charm.",
      description:
        "An everyday romantic classic from Curated by Poosha — a delicate gold-beaded chain carrying a shimmering pavé-set heart pendant that catches light effortlessly.",
      price: 699,
      originalPrice: 899,
      sku: "CBP-ARJ-102",
      material: "Gold-Plated Stainless Steel & Cubic Zirconia",
      color: "Warm Gold & Crystal",
      dimensions: "40 cm + 5 cm extender",
      weight: "8 g",
      careInstructions: "Water-resistant finish; pat dry after moisture exposure.",
      specifications: JSON.stringify({
        Chain: "Bead-Accented Fine Link Chain",
        Stones: "Micro-Pavé Cubic Zirconia",
        Card: "Signature Curated by Poosha Card",
      }),
      stock: 16,
      lowStockThreshold: 5,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-heart-necklace.jpeg",
      isDemo: false,
      variants: [
        { name: "18k Gold Tone", colorName: "Gold", colorHex: "#D8B8EB", sku: "CBP-ARJ-102-GD", priceDelta: 0, stock: 16 },
      ],
    },
    {
      title: "Engraved Rose Cameo Locket Pendant Set",
      slug: "engraved-rose-cameo-beaded-necklace",
      shortDescription: "Gold bead-station chain with vintage-inspired framed dark rose medallion.",
      description:
        "A timeless heirloom silhouette pairing an intricate gold-beaded link chain with a rectangular engraved rose cameo pendant framed in sculpted gold.",
      price: 749,
      originalPrice: 949,
      sku: "CBP-ARJ-103",
      material: "Anti-Tarnish Gold-Plated Steel & Cameo Resin",
      color: "Gold & Charcoal Rose",
      dimensions: "42 cm + 5 cm extender",
      weight: "11 g",
      careInstructions: "Store flat away from abrasive surfaces.",
      specifications: JSON.stringify({
        Style: "Vintage Medallion Station Chain",
        Finish: "Anti-Tarnish Gold",
        Card: "Signature Curated by Poosha Card",
      }),
      stock: 12,
      lowStockThreshold: 4,
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-rose-cameo-necklace.jpeg",
      isDemo: false,
      variants: [
        { name: "Charcoal Rose & Gold", colorName: "Charcoal Gold", colorHex: "#5E2B7A", sku: "CBP-ARJ-103-CR", priceDelta: 0, stock: 12 },
      ],
    },
    {
      title: "Botanical Pearl & Crystal Clover Studs Duo",
      slug: "botanical-pearl-crystal-clover-studs",
      shortDescription: "Curated statement studs: floral pearl wreath drops or black-and-crystal clover studs.",
      description:
        "Two signature Curated by Poosha earring silhouettes crafted for festive evenings and polished daily wear — choose between luminous pearl floral wreaths or faceted onyx-crystal four-leaf clovers.",
      price: 649,
      originalPrice: 849,
      sku: "CBP-ARJ-104",
      material: "Gold-Tone Alloy, Faux Pearl & Crystal",
      color: "Pearl Botanical / Onyx Clover",
      dimensions: "2.4 cm",
      weight: "10 g",
      careInstructions: "Keep away from direct perfume and store in a dry box.",
      specifications: JSON.stringify({
        Closure: "Comfortable Push-Back Stud",
        Finish: "High-Polish Gold & Rose Gold",
      }),
      stock: 44,
      lowStockThreshold: 5,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "earrings",
      image: "/images/products/poosha-mirror-earrings.jpeg",
      extraImages: [
        "/images/products/poosha-floral-pearl-hoops.jpeg",
        "/images/products/poosha-onyx-crystal-clover-studs.jpeg",
      ],
      isDemo: false,
      variants: [
        { name: "Crystal & Pearl Duo", colorName: "Gold & Pearl", colorHex: "#FFFDF8", imageUrl: "/images/products/poosha-mirror-earrings.jpeg", sku: "CBP-ARJ-104-PRL", priceDelta: 0, stock: 10 },
        { name: "Floral Pearl Wreath Hoops", colorName: "Blush Gold & Pearl", colorHex: "#E7CFF2", imageUrl: "/images/products/poosha-floral-pearl-hoops.jpeg", sku: "CBP-ARJ-104-FLR", priceDelta: 0, stock: 16 },
        { name: "Crystal & Onyx Clover Studs", colorName: "Rose Gold & Onyx", colorHex: "#4A1F63", imageUrl: "/images/products/poosha-onyx-crystal-clover-studs.jpeg", sku: "CBP-ARJ-104-ONX", priceDelta: -50, stock: 18 },
      ],
    },
    {
      title: "Sunburst Sculpted Gold Fan Earrings",
      slug: "sunburst-sculpted-gold-fan-earrings",
      shortDescription: "Architectural ribbed golden-ray half-hoop statement earrings.",
      description:
        "Modern sculptural elegance — gleaming pleated gold-tone rays fan outward in a lightweight statement silhouette that elevates both sarees and linen resort wear.",
      price: 549,
      originalPrice: 749,
      sku: "CBP-ARJ-105",
      material: "18k Gold-Plated Hypoallergenic Alloy",
      color: "Radiant Gold",
      dimensions: "3.8 cm",
      weight: "13 g (pair)",
      careInstructions: "Wipe with microfiber cloth after wear.",
      specifications: JSON.stringify({
        Finish: "Mirror-Polish Fluted Gold",
        Occasion: "Statement / Festive / Evening",
      }),
      stock: 15,
      lowStockThreshold: 4,
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "earrings",
      image: "/images/products/poosha-sunburst-earrings.jpeg",
      isDemo: false,
      variants: [
        { name: "Radiant Gold", colorName: "Gold", colorHex: "#D8B8EB", sku: "CBP-ARJ-105-GD", priceDelta: 0, stock: 15 },
      ],
    },
    {
      title: "Clover & Emerald Gold Hinged Bangles",
      slug: "clover-emerald-gold-hinged-bangles",
      shortDescription: "Luxury hinged gold-tone cuff bracelets with mother-of-pearl, onyx, and emerald accents.",
      description:
        "Sleek oval hinged bangles engineered for effortless wrist stacking — featuring dual mother-of-pearl & onyx clovers, crystal pavé floral stations, or emerald-cut geometric inlays.",
      price: 899,
      originalPrice: 1199,
      sku: "CBP-ARJ-106",
      material: "316L Anti-Tarnish Stainless Steel, Enamel & Crystal",
      color: "Gold with Pearl / Emerald",
      dimensions: "5.8 cm inner diameter (oval)",
      weight: "24 g",
      careInstructions: "Waterproof anti-tarnish finish; wipe dry to keep mirror shine.",
      specifications: JSON.stringify({
        Clasp: "Concealed Spring Hinge",
        Feature: "Tarnish-Free Everyday Wear",
      }),
      stock: 18,
      lowStockThreshold: 5,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "bangles",
      image: "/images/products/poosha-clover-bracelets.jpeg",
      isDemo: false,
      variants: [
        { name: "Pearl & Onyx Twin Clover", colorName: "Black & White", colorHex: "#FFFDF8", sku: "CBP-ARJ-106-BW", priceDelta: 0, stock: 6 },
        { name: "Emerald & Gold Floral", colorName: "Emerald Gold", colorHex: "#5E2B7A", sku: "CBP-ARJ-106-EM", priceDelta: 0, stock: 6 },
        { name: "Emerald Geometric Cuff", colorName: "Emerald Triangle", colorHex: "#4A1F63", sku: "CBP-ARJ-106-TR", priceDelta: 0, stock: 6 },
      ],
    },
    {
      title: "Clover Dial Gold Bangle Watch",
      slug: "clover-dial-gold-bangle-watch",
      shortDescription: "Petite luxury gold-tone bangle timepiece featuring a sculpted black clover dial.",
      description:
        "Part jewellery, part timepiece — this refined hinged gold bangle watch showcases an iconic quatrefoil bezel with crystal hour markers on a glossy midnight dial.",
      price: 1599,
      originalPrice: 1999,
      sku: "CBP-ARJ-107",
      material: "Polished Gold-Tone Alloy & Quartz Movement",
      color: "Gold & Midnight Black",
      dimensions: "Fits wrists 15–17.5 cm",
      weight: "36 g",
      careInstructions: "Avoid submerging in water; wipe clean with dry cloth.",
      specifications: JSON.stringify({
        Movement: "Precision Quartz Analog",
        Dial: "Crystal-Studded Quatrefoil Bezel",
      }),
      stock: 8,
      lowStockThreshold: 3,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "bangles",
      image: "/images/products/poosha-clover-watch.jpeg",
      isDemo: false,
      variants: [
        { name: "Gold & Black Dial", colorName: "Gold", colorHex: "#5E2B7A", sku: "CBP-ARJ-107-GB", priceDelta: 0, stock: 8 },
      ],
    },
    // Batch 2: 16 Curated by Poosha Purple-Satin Branded Pieces
    {
      title: "Ruby & Emerald Crystal Halo Locket Pendant Set",
      slug: "ruby-crystal-heart-l-pendant-necklace",
      shortDescription: "Warm gold fine chain featuring a ruby-toned geometric heart charm bordered in pavé crystals.",
      description:
        "Modern geometric charm meets romantic colour — faceted ruby-crimson stones set in an architectural heart silhouette with sparkling crystal halo, displayed on our signature Curated by Poosha card.",
      price: 699,
      originalPrice: 899,
      sku: "CBP-ARJ-108",
      material: "Anti-Tarnish Gold-Tone Stainless Steel & Zirconia",
      color: "Ruby Red / Emerald Green",
      dimensions: "40 cm + 5 cm extender",
      weight: "7 g",
      careInstructions: "Wipe with soft dry cloth after wear.",
      specifications: JSON.stringify({ Finish: "Anti-Tarnish 18k Gold Tone", Stones: "Baguette Cut & Pavé CZ" }),
      stock: 27,
      lowStockThreshold: 4,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-ruby-heart-necklace.jpeg",
      extraImages: ["/images/products/poosha-emerald-l-necklace.jpeg"],
      isDemo: false,
      variants: [
        { name: "Ruby Red & Gold", colorName: "Ruby Gold", colorHex: "#BE123C", imageUrl: "/images/products/poosha-ruby-heart-necklace.jpeg", sku: "CBP-ARJ-108-RB", priceDelta: 0, stock: 15 },
        { name: "Emerald Green & Gold", colorName: "Emerald Gold", colorHex: "#047857", imageUrl: "/images/products/poosha-emerald-l-necklace.jpeg", sku: "CBP-ARJ-108-EM", priceDelta: 0, stock: 12 },
      ],
    },
    {
      title: "Pavé Serpent Crystal Locket Pendant Set",
      slug: "pave-serpent-crystal-charm-necklace",
      shortDescription: "Sculpted sinuous serpent pendant encrusted with micro-pavé crystals and emerald eyes.",
      description:
        "Sleek and statement-making — an intricate curving serpent pendant shimmering with fine white crystals and tiny emerald-green accents on a delicate gold link chain.",
      price: 749,
      originalPrice: 949,
      sku: "CBP-ARJ-109",
      material: "Anti-Tarnish Gold-Plated Steel & Cubic Zirconia",
      color: "Gold & Crystal",
      dimensions: "42 cm + 5 cm extender",
      weight: "9 g",
      careInstructions: "Store flat in pouch.",
      specifications: JSON.stringify({ Detail: "Emerald-Accent Eyes", Plating: "Anti-Tarnish Gold" }),
      stock: 12,
      lowStockThreshold: 4,
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-serpent-necklace.jpeg",
      isDemo: false,
      variants: [{ name: "Gold & Crystal", colorName: "Gold", colorHex: "#D8B8EB", sku: "CBP-ARJ-109-GD", priceDelta: 0, stock: 12 }],
    },
    {
      title: "Dainty Heart & Crystal Locket Pendant Set",
      slug: "dainty-heart-crystal-station-chain",
      shortDescription: "Featherlight gold chain adorned with alternating open-heart charms and bezel crystals.",
      description:
        "Crafted for effortless layering or delicate solo wear — dainty open hearts, polished discs, and bezel-set solitaire crystals dance along a fine bead-station pendant chain.",
      price: 649,
      originalPrice: 849,
      sku: "CBP-ARJ-110",
      material: "316L Gold-Tone Stainless Steel & Zirconia",
      color: "Warm Gold",
      dimensions: "38 cm + 5 cm extender",
      weight: "6 g",
      careInstructions: "Water-resistant finish; pat dry after contact.",
      specifications: JSON.stringify({ Style: "Multi-Charm Locket Pendant Set", Plating: "Tarnish-Free Gold" }),
      stock: 18,
      lowStockThreshold: 5,
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-heart-station-chain.jpeg",
      isDemo: false,
      variants: [{ name: "Warm Gold", colorName: "Gold", colorHex: "#D8B8EB", sku: "CBP-ARJ-110-GD", priceDelta: 0, stock: 18 }],
    },
    {
      title: "Silver Blush-Heart Padlock Locket Pendant Set",
      slug: "silver-blush-heart-padlock-necklace",
      shortDescription: "Polished silver-tone chain with a romantic blush-pink crystal padlock charm.",
      description:
        "A sweet modern keepsake in luminous silver finish featuring a pavé-arched miniature padlock set with a faceted blush-pink heart stone.",
      price: 699,
      originalPrice: 899,
      sku: "CBP-ARJ-111",
      material: "Rhodium-Tone Stainless Steel & Rose Crystal",
      color: "Silver & Blush Pink",
      dimensions: "40 cm + 5 cm extender",
      weight: "8 g",
      careInstructions: "Wipe with microfiber cloth.",
      specifications: JSON.stringify({ Finish: "Anti-Tarnish Silver Tone", Stone: "Heart-Cut Blush CZ" }),
      stock: 14,
      lowStockThreshold: 4,
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-silver-padlock-necklace.jpeg",
      isDemo: false,
      variants: [{ name: "Silver & Blush Pink", colorName: "Silver Blush", colorHex: "#E7CFF2", sku: "CBP-ARJ-111-SB", priceDelta: 0, stock: 14 }],
    },
    {
      title: "Herringbone Snake Chain Onyx Locket Pendant Set",
      slug: "herringbone-snake-chain-onyx-pendant",
      shortDescription: "Liquid-gold flat herringbone snake chain finished with a sleek black onyx emerald-cut drop.",
      description:
        "High-shine flat herringbone chain that drapes like liquid gold at the collarbone, anchored by a bold rectangular black stone pendant.",
      price: 799,
      originalPrice: 999,
      sku: "CBP-ARJ-112",
      material: "18k Gold-Plated Stainless Steel & Black Onyx",
      color: "Gold & Midnight Onyx",
      dimensions: "40 cm + 5 cm extender",
      weight: "14 g",
      careInstructions: "Store flat without folding the herringbone weave.",
      specifications: JSON.stringify({ Chain: "Flat Herringbone Snake Chain", Stone: "Emerald-Cut Black Onyx" }),
      stock: 11,
      lowStockThreshold: 4,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-herringbone-onyx-necklace.jpeg",
      isDemo: false,
      variants: [{ name: "Gold & Black Onyx", colorName: "Gold Onyx", colorHex: "#4A1F63", sku: "CBP-ARJ-112-ON", priceDelta: 0, stock: 11 }],
    },
    {
      title: "Enamel Red Cherry Locket Pendant Set",
      slug: "enamel-red-cherry-charm-necklace",
      shortDescription: "Playful dainty gold chain with glossy cherry drops, emerald leaf, and solitaire sparkle.",
      description:
        "Fresh, chic, and gift-ready — twin crimson cherry drops paired with a marquise emerald leaf and tiny solitaire crystal on a refined gold chain.",
      price: 599,
      originalPrice: 799,
      sku: "CBP-ARJ-113",
      material: "Gold-Tone Steel, Enamel & Crystal",
      color: "Cherry Red & Gold",
      dimensions: "39 cm + 5 cm extender",
      weight: "7 g",
      careInstructions: "Keep away from harsh sprays.",
      specifications: JSON.stringify({ Charm: "3D Glossy Cherry Duo", Finish: "Anti-Tarnish Gold" }),
      stock: 16,
      lowStockThreshold: 5,
      isFeatured: false,
      isBestSeller: false,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-cherry-charm-necklace.jpeg",
      isDemo: false,
      variants: [{ name: "Cherry & Gold", colorName: "Cherry Gold", colorHex: "#9E58B8", sku: "CBP-ARJ-113-CH", priceDelta: 0, stock: 16 }],
    },
    {
      title: "Sapphire Clover Crystal Halo Locket Pendant Set",
      slug: "sapphire-clover-crystal-halo-necklace",
      shortDescription: "Deep sapphire-blue four-leaf heart clover framed in shimmering crystal pavé.",
      description:
        "Regal and lucky — four heart-shaped deep sapphire stones arranged into a quatrefoil clover with a delicate gold tag charm on a fine beaded chain.",
      price: 749,
      originalPrice: 949,
      sku: "CBP-ARJ-114",
      material: "Anti-Tarnish Gold-Tone Steel & Sapphire CZ",
      color: "Royal Sapphire & Gold",
      dimensions: "41 cm + 5 cm extender",
      weight: "9 g",
      careInstructions: "Wipe with soft dry cloth.",
      specifications: JSON.stringify({ Motif: "4-Heart Sapphire Clover", Plating: "Anti-Tarnish Gold" }),
      stock: 13,
      lowStockThreshold: 4,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-sapphire-clover-necklace.jpeg",
      isDemo: false,
      variants: [{ name: "Sapphire & Gold", colorName: "Sapphire", colorHex: "#5E2B7A", sku: "CBP-ARJ-114-SP", priceDelta: 0, stock: 13 }],
    },
    {
      title: "Half-Pearl Half-Chain Toggle Bracelet",
      slug: "half-pearl-half-chain-toggle-bracelet",
      shortDescription: "Half freshwater-look pearl strand, half chunky gold link chain with pearl toggle drop.",
      description:
        "A contemporary wrist staple balancing classic luminous pearls with bold gold paperclip links and an easy front T-bar toggle closure.",
      price: 649,
      originalPrice: 849,
      sku: "CBP-ARJ-115",
      material: "Gold-Tone Brass & Shell Pearls",
      color: "Ivory Pearl & Gold",
      dimensions: "18 cm wrist length",
      weight: "15 g",
      careInstructions: "Keep away from perfume and moisture to preserve pearl luster.",
      specifications: JSON.stringify({ Clasp: "Front Toggle Ring with Pearl Charm", Style: "Half-Pearl Split Link" }),
      stock: 15,
      lowStockThreshold: 4,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "fashion-accessories",
      image: "/images/products/poosha-pearl-toggle-bracelet.jpeg",
      isDemo: false,
      variants: [{ name: "Pearl & Gold", colorName: "Ivory Gold", colorHex: "#FFFDF8", sku: "CBP-ARJ-115-PG", priceDelta: 0, stock: 15 }],
    },
    {
      title: "Sunburst Evil-Eye Heart Locket Pendant Set",
      slug: "sunburst-evil-eye-heart-necklace",
      shortDescription: "Radiant sun-ray heart pendant centred with a turquoise & crystal evil-eye motif.",
      description:
        "Protective charm in a luminous boutique finish — turquoise-enamel evil eye nestled inside a crystal-spiked gold heart.",
      price: 699,
      originalPrice: 899,
      sku: "CBP-ARJ-116",
      material: "Anti-Tarnish Gold-Plated Steel, Enamel & CZ",
      color: "Gold & Turquoise",
      dimensions: "40 cm + 5 cm extender",
      weight: "8 g",
      careInstructions: "Wipe gently with microfiber cloth.",
      specifications: JSON.stringify({ Motif: "Sunburst Heart Evil Eye", Plating: "Anti-Tarnish Gold" }),
      stock: 14,
      lowStockThreshold: 4,
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-evil-eye-heart-necklace.jpeg",
      isDemo: false,
      variants: [{ name: "Gold & Turquoise", colorName: "Turquoise Gold", colorHex: "#9E58B8", sku: "CBP-ARJ-116-TQ", priceDelta: 0, stock: 14 }],
    },
    {
      title: "Cosmic Blue Saturn Halo Locket Pendant Set",
      slug: "cosmic-blue-saturn-halo-necklace",
      shortDescription: "Faceted ocean-blue planet crystal encircled by a pavé-studded gold Saturn ring.",
      description:
        "Celestial sparkle for everyday wear — a deep ocean-blue solitaire stone wrapped in a tilted crystal-halo orbit with a tiny star accent.",
      price: 699,
      originalPrice: 899,
      sku: "CBP-ARJ-117",
      material: "Gold-Tone Steel & Faceted Blue Crystal",
      color: "Celestial Blue & Gold",
      dimensions: "40 cm + 5 cm extender",
      weight: "8 g",
      careInstructions: "Store in soft pouch away from scratches.",
      specifications: JSON.stringify({ Motif: "Saturn Planet Halo", Finish: "Anti-Tarnish Gold" }),
      stock: 17,
      lowStockThreshold: 5,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-saturn-necklace.jpeg",
      isDemo: false,
      variants: [{ name: "Ocean Blue & Gold", colorName: "Blue Gold", colorHex: "#5E2B7A", sku: "CBP-ARJ-117-BL", priceDelta: 0, stock: 17 }],
    },
    {
      title: "Herringbone Mother-of-Pearl Heart Locket Pendant Set",
      slug: "herringbone-mother-of-pearl-heart-necklace",
      shortDescription: "Fluid flat herringbone gold snake chain featuring a luminous mother-of-pearl heart locket pendant.",
      description:
        "Soft iridescent pearl meets sleek liquid-gold herringbone — a romantic everyday pendant set that layers effortlessly with dainty chains.",
      price: 799,
      originalPrice: 999,
      sku: "CBP-ARJ-121",
      material: "18k Gold-Plated Steel & Mother-of-Pearl",
      color: "Gold & Iridescent White",
      dimensions: "38 cm + 5 cm extender",
      weight: "13 g",
      careInstructions: "Store flat without bending chain.",
      specifications: JSON.stringify({ Chain: "Flat Herringbone Snake", Charm: "Mother-of-Pearl Heart" }),
      stock: 14,
      lowStockThreshold: 4,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-herringbone-pearl-heart.jpeg",
      isDemo: false,
      variants: [{ name: "Gold & Pearl Heart", colorName: "Pearl Gold", colorHex: "#FFFDF8", sku: "CBP-ARJ-121-PH", priceDelta: 0, stock: 14 }],
    },
    {
      title: "Pavé Infinity Bow & Heart Locket Pendant Set",
      slug: "pave-infinity-bow-heart-drop-necklace",
      shortDescription: "Sparkling crystal-studded ribbon bow motif with a dangling solitaire heart drop.",
      description:
        "Delicate, feminine, and luminous — an infinity-ribbon bow paved in micro crystals suspending a tiny framed heart solitaire on a fine gold chain.",
      price: 699,
      originalPrice: 899,
      sku: "CBP-ARJ-122",
      material: "Anti-Tarnish Gold-Tone Steel & Cubic Zirconia",
      color: "Gold & Clear Crystal",
      dimensions: "40 cm + 5 cm extender",
      weight: "8 g",
      careInstructions: "Wipe with soft dry cloth.",
      specifications: JSON.stringify({ Motif: "Crystal Bow & Heart Drop", Plating: "Anti-Tarnish Gold" }),
      stock: 15,
      lowStockThreshold: 4,
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-bow-heart-necklace.jpeg",
      isDemo: false,
      variants: [{ name: "Gold & Crystal", colorName: "Gold", colorHex: "#D8B8EB", sku: "CBP-ARJ-122-BW", priceDelta: 0, stock: 15 }],
    },
    {
      title: "Smoky Slate Crystal Halo Locket Pendant Set",
      slug: "smoky-slate-crystal-halo-station-necklace",
      shortDescription: "Bead-station gold chain showcasing a rectangular slate-lavender stone framed in crystals.",
      description:
        "Understated sophistication — a translucent smoky-slate stone framed by shimmering pavé crystals and suspended from polished gold cube beads.",
      price: 749,
      originalPrice: 949,
      sku: "CBP-ARJ-123",
      material: "Anti-Tarnish Gold-Tone Steel, Resin Stone & CZ",
      color: "Smoky Lavender Slate & Gold",
      dimensions: "41 cm + 5 cm extender",
      weight: "11 g",
      careInstructions: "Wipe dry after wear.",
      specifications: JSON.stringify({ Chain: "Cube-Bead Station Chain", Stone: "Crystal-Halo Smoky Slate" }),
      stock: 12,
      lowStockThreshold: 4,
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "pendant-sets",
      image: "/images/products/poosha-slate-halo-necklace.jpeg",
      isDemo: false,
      variants: [{ name: "Slate & Gold", colorName: "Smoky Slate", colorHex: "#8A65A3", sku: "CBP-ARJ-123-SL", priceDelta: 0, stock: 12 }],
    },
    ...batch3Products,
    ...batch4Products,
  ] as SeedProductInput[];

  const ABSORBED_SLUGS = [
    "emerald-geometry-crystal-pendant",
    "floral-pearl-wreath-twisted-hoop-studs",
    "onyx-crystal-clover-pearl-studs",
    "navratna-polki-kundan-choker-set",
    "coral-rose-emerald-navratna-heritage-set",
    "peach-coral-seafoam-mint-jadau-set",
    "ruby-pink-baguette-cz-split-collar-set",
    "blush-pink-crochet-rose-tulle-bow-bouquet",
    "classic-velvet-red-crochet-rose-kraft-wrap",
    "bubblegum-pink-sunflower-crochet-stem",
    "ivory-meadow-daisy-crochet-waist-belt",
    "scarlet-blossom-resort-crochet-waist-belt",
  ];
  const absorbedProducts = await prisma.product.findMany({
    where: { slug: { in: ABSORBED_SLUGS } },
    select: { id: true },
  });
  if (absorbedProducts.length > 0) {
    const absorbedIds = absorbedProducts.map((x) => x.id);
    await prisma.orderItem.deleteMany({ where: { productId: { in: absorbedIds } } });
    await prisma.cartItem.deleteMany({ where: { productId: { in: absorbedIds } } });
    await prisma.wishlistItem.deleteMany({ where: { productId: { in: absorbedIds } } });
    await prisma.review.deleteMany({ where: { productId: { in: absorbedIds } } });
    await prisma.product.deleteMany({ where: { id: { in: absorbedIds } } });
  }

  for (const p of productsData) {
    const categoryId = categoryMap.get(p.categorySlug)!;
    const subcategoryId = subcategoryMap.get(p.subcategorySlug) ?? null;

    const imageRows = [
      { url: p.image, alt: p.title, sortOrder: 0, isPrimary: true },
      ...(p.extraImages || []).map((url, idx) => ({
        url,
        alt: `${p.title} view ${idx + 2}`,
        sortOrder: idx + 1,
        isPrimary: false,
      })),
    ];

    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (!existing) {
      await prisma.product.create({
        data: {
          title: p.title,
          slug: p.slug,
          shortDescription: p.shortDescription,
          description: p.description,
          price: p.price,
          originalPrice: null,
          sku: p.sku,
          material: p.material,
          color: p.color,
          dimensions: p.dimensions,
          weight: null,
          careInstructions: p.careInstructions,
          specifications: p.specifications,
          stock: p.stock,
          lowStockThreshold: p.lowStockThreshold,
          isFeatured: p.isFeatured,
          isBestSeller: p.isBestSeller,
          isNewArrival: p.isNewArrival,
          isActive: true,
          isDemo: p.isDemo ?? true,
          videoUrl: p.videoUrl ?? null,
          categoryId,
          subcategoryId,
          images: {
            create: imageRows,
          },
          variants: {
            create: p.variants,
          },
        },
      });
    } else {
      await prisma.product.update({
        where: { id: existing.id },
        data: {
          title: p.title,
          color: p.color,
          categoryId,
          subcategoryId,
          shortDescription: p.shortDescription,
          description: p.description,
          specifications: p.specifications,
          weight: null,
          originalPrice: null,
          isDemo: p.isDemo ?? false,
          videoUrl: p.videoUrl ?? null,
        },
      });

      await prisma.productImage.deleteMany({ where: { productId: existing.id } });
      await prisma.productImage.createMany({
        data: imageRows.map((row) => ({
          ...row,
          productId: existing.id,
        })),
      });

      const desiredSkus = new Set(p.variants.map((v) => v.sku));
      const existingVars = await prisma.productVariant.findMany({
        where: { productId: existing.id },
        select: { id: true, sku: true },
      });
      for (const v of p.variants) {
        const found = existingVars.find((ev) => ev.sku === v.sku);
        if (found) {
          await prisma.productVariant.update({
            where: { id: found.id },
            data: {
              name: v.name,
              colorName: v.colorName,
              colorHex: v.colorHex,
              imageUrl: v.imageUrl ?? null,
              priceDelta: v.priceDelta,
              stock: v.stock,
              isActive: true,
            },
          });
        } else {
          await prisma.productVariant.create({
            data: {
              productId: existing.id,
              name: v.name,
              colorName: v.colorName,
              colorHex: v.colorHex,
              imageUrl: v.imageUrl ?? null,
              sku: v.sku,
              priceDelta: v.priceDelta,
              stock: v.stock,
              isActive: true,
            },
          });
        }
      }
      const obsoleteVarIds = existingVars
        .filter((ev) => !desiredSkus.has(ev.sku))
        .map((ev) => ev.id);
      if (obsoleteVarIds.length > 0) {
        await prisma.cartItem.deleteMany({ where: { variantId: { in: obsoleteVarIds } } });
        try {
          await prisma.productVariant.deleteMany({ where: { id: { in: obsoleteVarIds } } });
        } catch {
          await prisma.productVariant.updateMany({
            where: { id: { in: obsoleteVarIds } },
            data: { isActive: false },
          });
        }
      }
    }
  }

  // 4. Announcements
  await prisma.announcement.deleteMany({});
  await prisma.announcement.createMany({
    data: [
      {
        text: "Complimentary Pan-India Shipping on curated orders above ₹1,499",
        linkUrl: "/shop",
        linkText: "Shop Now",
        sortOrder: 1,
        isActive: true,
      },
      {
        text: "Bespoke Crochet Orders Open — Upload any reference photo to customize your piece",
        linkUrl: "/customize-crochet",
        linkText: "Customize Crochet",
        sortOrder: 2,
        isActive: true,
      },
    ],
  });

  // 5. Homepage Editable Sections
  const sections = [
    {
      key: "hero",
      title: "Beautiful Finds. Thoughtfully Curated.",
      subtitle: "CROCHET ITEMS · ARTIFICIAL JEWELLERY · HOME DECOR · CANDLES",
      description:
        "Discover handcrafted crochet details, timeless jewellery, tactile home decor and little things that make everyday living beautiful.",
      imageUrl: "/images/hero-curated-stars.jpg",
      ctaText: "Explore Collections",
      ctaLink: "/shop",
      secondaryCtaText: "Customize Crochet",
      secondaryCtaLink: "/customize-crochet",
      metadata: JSON.stringify({ badge: "Indian Boutique Atelier" }),
    },
    {
      key: "brand_story",
      title: "Curated With Love, Chosen For You.",
      subtitle: "THE CURATEDBYPOOSHA PHILOSOPHY",
      description:
        "Born from a deep appreciation for quiet elegance and soulful craftsmanship, CuratedByPoosha brings together bespoke crochet jewellery, fashion accessories and home decor, contemporary artificial jewellery, tactile stone & ceramic accents, and slow-poured botanical candles.",
      imageUrl: "/images/brand-story.jpg",
      ctaText: "Read Our Story",
      ctaLink: "/about",
      secondaryCtaText: null,
      secondaryCtaLink: null,
      metadata: JSON.stringify({ foundedIn: "Bengaluru, India" }),
    },
    {
      key: "featured_banner",
      title: "The Gifting & Custom Crochet Edit",
      subtitle: "BESPOKE CREATIONS & SEASONAL CURATIONS",
      description:
        "Have a dream crochet piece in mind? Upload any inspiration photo or screenshot to customize crochet jewellery, fashion accessories, or home decor — or shop our ready-to-gift scented candle keepsakes.",
      imageUrl: "/images/featured-collection.jpg",
      ctaText: "Customize Crochet",
      ctaLink: "/customize-crochet",
      secondaryCtaText: "Shop Featured",
      secondaryCtaLink: "/shop?featured=true",
      metadata: JSON.stringify({ tag: "Made to Order & Gift-Ready" }),
    },
    {
      key: "instagram_gallery",
      title: "Inside Our World @curatedbypoosha",
      subtitle: "EDITORIAL MOMENTS & DAILY INSPIRATION",
      description: "Follow along for studio previews, styling notes, and small-batch drops.",
      imageUrl: "/images/hero-editorial.jpg",
      ctaText: "Follow @curatedbypoosha",
      ctaLink: "https://www.instagram.com/curatedbypoosha",
      secondaryCtaText: null,
      secondaryCtaLink: null,
      metadata: JSON.stringify({
        images: [
          { src: "/images/products/poosha-lavender-studs.jpeg", caption: "Lavender enamel floral pearl studs" },
          { src: "/images/products/poosha-heart-necklace.jpeg", caption: "Pavé crystal heart pendant" },
          { src: "/images/products/poosha-mirror-earrings.jpeg", caption: "Botanical pearl & clover edit" },
          { src: "/images/products/poosha-clover-bracelets.jpeg", caption: "Anti-tarnish clover bangles" },
        ],
      }),
    },
  ];

  for (const s of sections) {
    await prisma.homepageSection.upsert({
      where: { key: s.key },
      update: {
        title: s.title,
        subtitle: s.subtitle,
        description: s.description,
        imageUrl: s.imageUrl,
        ctaText: s.ctaText,
        ctaLink: s.ctaLink,
        secondaryCtaText: s.secondaryCtaText,
        secondaryCtaLink: s.secondaryCtaLink,
        metadata: s.metadata,
      },
      create: s,
    });
  }

  // 6. Coupons
  await prisma.coupon.deleteMany({ where: { code: "WELCOME10" } });

  const coupons = [
    {
      code: "FESTIVE200",
      description: "Flat ₹200 off on orders above ₹1,599",
      discountType: "FIXED",
      discountValue: 200,
      minOrderValue: 1599,
      maxDiscount: 200,
      usageLimit: 200,
      isActive: true,
    },
  ];

  for (const c of coupons) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
  }

  // 7. Site Settings & Policies
  const defaultFaq = [
    {
      q: "How can I customize a crochet item with my own photo?",
      a: "Visit our Customize Crochet page from the Crochet Items menu, upload any reference photo or screenshot, choose your preferred colors and sizing notes, and submit. Our studio team will review it and reach out with a custom quote and timeline.",
    },
    {
      q: "How long does delivery take across India?",
      a: "Ready-to-ship orders are dispatched within 24–48 business hours. Metro cities receive delivery in 2–4 business days, while pan-India standard delivery takes 4–7 business days. Custom crochet orders ship once handcrafted.",
    },
    {
      q: "How should I care for handmade crochet jewellery and decor?",
      a: "Store crochet jewellery flat in the provided cotton pouch away from moisture, direct perfume sprays, and sharp clasps. Gently spot-clean crochet decor with a dry or lightly dampened soft cloth.",
    },
    {
      q: "Is Cash on Delivery (COD) available?",
      a: "Yes, Cash on Delivery is available across serviceable Indian PIN codes with a nominal ₹49 COD handling fee, alongside zero-fee UPI, Credit/Debit Card, and Net Banking payments via Razorpay.",
    },
  ];

  await prisma.siteSetting.upsert({
    where: { id: "default" },
    update: {
      instagramUrl: "https://www.instagram.com/curatedbypoosha",
      faqJson: JSON.stringify(defaultFaq),
    },
    create: {
      id: "default",
      businessName: "CuratedByPoosha",
      businessEmail: "hello@curatedbypoosha.in",
      supportPhone: "+91 98765 43210",
      businessAddress: "Studio 14, Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038, India",
      gstNumber: "29AABCC1234D1Z5",
      shippingFlatRate: 99,
      freeShippingThreshold: 1499,
      codEnabled: true,
      codFee: 49,
      instagramUrl: "https://www.instagram.com/curatedbypoosha",
      pinterestUrl: "https://pinterest.com/curatedbypoosha",
      facebookUrl: "https://facebook.com/curatedbypoosha",
      whatsappNumber: "+91 98765 43210",
      privacyPolicy:
        "CuratedByPoosha respects your privacy. We collect only the contact, shipping, custom design reference, and order details necessary to fulfill your purchases and custom requests. Payment card and UPI details are processed securely by Razorpay and are never stored on our servers.",
      termsConditions:
        "By accessing and placing an order on CuratedByPoosha, you agree to provide accurate delivery and contact information. Because our crochet jewellery, crochet decor, and candles are handcrafted or curated in small batches, subtle natural variations in stitch, stone veining, and glaze are part of each piece's unique character. All prices are listed in Indian Rupees (INR).",
      shippingPolicy:
        "We offer complimentary pan-India shipping on orders above ₹1,499; orders below ₹1,499 carry a flat ₹99 shipping fee. Ready-to-ship pieces are dispatched within 1–2 business days via trusted Indian courier partners.",
      returnPolicy:
        "We accept returns or exchanges within 7 days of delivery for unused, unworn items in original packaging with tags intact, or immediately for any transit damage (please share an unboxing photo within 48 hours of delivery). Custom made-to-order crochet pieces and pierced earrings cannot be returned unless damaged or incorrect upon arrival.",
      faqJson: JSON.stringify(defaultFaq),
    },
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
