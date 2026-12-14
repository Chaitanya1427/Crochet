import { PrismaClient } from "../src/generated/prisma";
import bcrypt from "bcryptjs";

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
        { name: "Necklaces", slug: "necklaces", sortOrder: 2 },
        { name: "Pendant Sets", slug: "pendant-sets", sortOrder: 3 },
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

  // 3. Curated Sample Products (each with its own unique bespoke studio photograph, marked isDemo: true)
  const productsData = [
    {
      title: "Daisy Pearl Drop Crochet Earrings",
      slug: "daisy-pearl-drop-crochet-earrings",
      shortDescription: "Hand-crocheted ivory floral drops finished with freshwater pearl centers.",
      description:
        "Delicately micro-crocheted by hand using combed ivory mercerized cotton thread and accented with warm champagne-gold wire and luminous freshwater pearl centers. Featherlight for all-day festive and daytime wear.",
      price: 799,
      originalPrice: 999,
      sku: "CBP-CRJ-001",
      material: "Mercerized Cotton & Freshwater Pearl",
      color: "Ivory & Champagne",
      dimensions: "4.8 cm drop × 2.6 cm width",
      weight: "6 g (pair)",
      careInstructions: "Store flat in the provided linen pouch. Keep away from water and perfume.",
      specifications: JSON.stringify({
        Craft: "100% Hand Micro-Crochet",
        Hooks: "Hypoallergenic Brass Gold-Plated",
        Finish: "Matte Cotton with Natural Pearl",
        Origin: "Handcrafted in India",
      }),
      stock: 18,
      lowStockThreshold: 5,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "crochet-items",
      subcategorySlug: "crochet-jewellery",
      image: "/images/products/crochet-daisy-earrings.jpg",
      variants: [
        { name: "Ivory & Champagne", colorName: "Ivory", colorHex: "#FAF8FC", sku: "CBP-CRJ-001-IV", priceDelta: 0, stock: 12 },
        { name: "Muted Rose Edition", colorName: "Muted Rose", colorHex: "#DFC4E6", sku: "CBP-CRJ-001-RS", priceDelta: 50, stock: 6 },
      ],
    },
    {
      title: "Blush Rose Micro-Crochet Choker",
      slug: "blush-rose-micro-crochet-choker",
      shortDescription: "Romantic dusty-rose floral crochet collar with antique brass extender.",
      description:
        "A botanical statement crafted stitch by stitch in muted rose and cream cotton yarn. Designed to sit gracefully at the collarbone with an adjustable antique brass clasp.",
      price: 1299,
      originalPrice: 1599,
      sku: "CBP-CRJ-002",
      material: "Combed Cotton & Antique Brass",
      color: "Muted Rose & Cream",
      dimensions: "34 cm + 6 cm extender",
      weight: "14 g",
      careInstructions: "Spot clean gently with a dry soft cloth. Avoid tugging delicate petals.",
      specifications: JSON.stringify({
        Craft: "Hand-Stitched Micro-Crochet",
        Clasp: "Antique Brass Lobster Clasp",
        Fit: "Adjustable Choker Length",
        Origin: "Handcrafted in India",
      }),
      stock: 10,
      lowStockThreshold: 4,
      isFeatured: true,
      isBestSeller: false,
      isNewArrival: true,
      categorySlug: "crochet-items",
      subcategorySlug: "crochet-fashion-accessories",
      image: "/images/products/crochet-rose-necklace.jpg",
      variants: [
        { name: "Muted Rose & Cream", colorName: "Muted Rose", colorHex: "#DFC4E6", sku: "CBP-CRJ-002-RS", priceDelta: 0, stock: 10 },
      ],
    },
    {
      title: "Ivory Heirloom Crochet Pendant Set",
      slug: "ivory-heirloom-crochet-pendant-set",
      shortDescription: "Matching hand-crocheted medallion pendant necklace and pearl-center studs.",
      description:
        "Thoughtfully paired for intimate celebrations and understated gifting, this two-piece set pairs a lacy ivory crochet pendant with dainty matching pearl-center stud earrings.",
      price: 1699,
      originalPrice: 1999,
      sku: "CBP-CRJ-003",
      material: "Mercerized Cotton, Faux Pearl & Brass",
      color: "Warm Ivory",
      dimensions: "Chain 42 cm | Pendant 3.2 cm",
      weight: "18 g",
      careInstructions: "Store in airtight keepsake box away from humidity.",
      specifications: JSON.stringify({
        "Set Includes": "1 Pendant Necklace + 1 Pair Studs",
        Craft: "Artisanal Crochet Lacework",
        Packaging: "Signature Gift Box Included",
      }),
      stock: 4,
      lowStockThreshold: 5,
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: false,
      categorySlug: "crochet-items",
      subcategorySlug: "crochet-jewellery",
      image: "/images/products/crochet-pearl-set.jpg",
      variants: [
        { name: "Warm Ivory", colorName: "Warm Ivory", colorHex: "#FAF8FC", sku: "CBP-CRJ-003-IV", priceDelta: 0, stock: 4 },
      ],
    },
    {
      title: "Champagne Kundan Chandbali Earrings",
      slug: "champagne-kundan-chandbali-earrings",
      shortDescription: "Sculptural crescent chandbalis with champagne kundan stones and pearl drops.",
      description:
        "Inspired by heritage Indian silhouettes and refined for contemporary wardrobes, these champagne-gold plated crescent chandbalis shimmer with uncut-look stones, soft blush accents, and cascading pearls.",
      price: 1499,
      originalPrice: 1899,
      sku: "CBP-ARJ-001",
      material: "18k Champagne-Gold Plated Brass & Faux Pearls",
      color: "Champagne Gold & Blush",
      dimensions: "5.5 cm length × 3.4 cm width",
      weight: "22 g (pair)",
      careInstructions: "Wipe with a soft microfiber cloth after use. Keep away from moisture and sprays.",
      specifications: JSON.stringify({
        Plating: "Anti-Tarnish Champagne Gold Tone",
        Stones: "Hand-Set Glass Kundan & Shell Pearls",
        Closure: "Push-Back Post with Support",
      }),
      stock: 15,
      lowStockThreshold: 5,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "artificial-jewellery",
      subcategorySlug: "earrings",
      image: "/images/products/kundan-crescent-earrings.jpg",
      variants: [
        { name: "Champagne & Blush Pearl", colorName: "Champagne Gold", colorHex: "#C7B1DF", sku: "CBP-ARJ-001-CG", priceDelta: 0, stock: 15 },
      ],
    },
    {
      title: "Fluted Ivory Ceramic Vase",
      slug: "fluted-ivory-ceramic-vase",
      shortDescription: "Architectural matte-glazed stoneware vase for dried botanicals and fresh stems.",
      description:
        "Wheel-formed and finished in a velvety warm-ivory matte glaze, our Fluted Ceramic Vase adds sculptural rhythm to coffee tables, bookshelves, and bedside consoles.",
      price: 1599,
      originalPrice: 1899,
      sku: "CBP-DEC-001",
      material: "High-Fired Matte Stoneware Ceramic",
      color: "Warm Ivory",
      dimensions: "22 cm height × 11.5 cm diameter",
      weight: "680 g",
      careInstructions: "Watertight interior. Hand wash gently with mild soap and soft sponge.",
      specifications: JSON.stringify({
        Finish: "Satin-Matte Glaze",
        Usage: "Fresh & Dried Floral Arrangements",
        Protection: "Felt-Padded Base",
      }),
      stock: 11,
      lowStockThreshold: 4,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "home-decor",
      subcategorySlug: "table-decor",
      image: "/images/products/fluted-ceramic-vase.jpg",
      variants: [
        { name: "Matte Warm Ivory", colorName: "Warm Ivory", colorHex: "#FAF8FC", sku: "CBP-DEC-001-IV", priceDelta: 0, stock: 11 },
      ],
    },
    {
      title: "Hand-Carved Travertine Trinket Tray",
      slug: "hand-carved-travertine-trinket-tray",
      shortDescription: "Natural porous beige travertine oval vanity dish for jewellery and keepsakes.",
      description:
        "Cut from genuine natural travertine stone with organic veining and tactile matte finish. Ideal for resting everyday rings, earrings, watches, or sculptural candles on your dresser.",
      price: 1199,
      originalPrice: 1450,
      sku: "CBP-DEC-002",
      material: "100% Natural Travertine Marble",
      color: "Soft Beige",
      dimensions: "20 cm × 11 cm × 2 cm",
      weight: "520 g",
      careInstructions: "Wipe with a damp cloth. Avoid acidic cleaners to preserve natural stone pores.",
      specifications: JSON.stringify({
        Stone: "Natural Unsealed Honed Travertine",
        Note: "Each piece carries unique natural veining",
        Protection: "Non-slip cork dots underneath",
      }),
      stock: 9,
      lowStockThreshold: 4,
      isFeatured: false,
      isBestSeller: true,
      isNewArrival: false,
      categorySlug: "home-decor",
      subcategorySlug: "decorative-accessories",
      image: "/images/products/travertine-trinket-tray.jpg",
      variants: [
        { name: "Natural Beige Stone", colorName: "Soft Beige", colorHex: "#EAE2F3", sku: "CBP-DEC-002-BG", priceDelta: 0, stock: 9 },
      ],
    },
    {
      title: "Rose & Oud Frosted Jar Soy Candle",
      slug: "rose-oud-frosted-jar-soy-candle",
      shortDescription: "Hand-poured 100% natural soy wax candle with Damascus rose, sandalwood & warm oud.",
      description:
        "Poured in small batches into a reusable frosted blush-beige glass vessel with a brushed brass lid. Clean-burning cotton wick delivers up to 42 hours of soft floral-woody ambiance.",
      price: 899,
      originalPrice: 1099,
      sku: "CBP-CND-001",
      material: "100% Natural Soy Wax & Essential Oil Blend",
      color: "Muted Blush Frosted Glass",
      dimensions: "180 g net wax | 8.5 cm height",
      weight: "420 g gross",
      careInstructions: "Trim wick to 5 mm before each lighting. Allow full melt pool on first burn.",
      specifications: JSON.stringify({
        "Burn Time": "Approx. 40–42 hours",
        Notes: "Damascus Rose, Mysore Sandalwood, Warm Oud",
        Wick: "Lead-Free Braided Cotton",
      }),
      stock: 22,
      lowStockThreshold: 5,
      isFeatured: true,
      isBestSeller: true,
      isNewArrival: true,
      categorySlug: "candles",
      subcategorySlug: "scented-candles",
      image: "/images/products/rose-oud-jar-candle.jpg",
      variants: [
        { name: "180g Single Wick", colorName: "Blush Glass", colorHex: "#DFC4E6", sku: "CBP-CND-001-180", priceDelta: 0, stock: 16 },
        { name: "Gift Wrapped Edition", colorName: "Blush + Ribbon Box", colorHex: "#C7B1DF", sku: "CBP-CND-001-GFT", priceDelta: 150, stock: 6 },
      ],
    },
  ];

  for (const p of productsData) {
    const categoryId = categoryMap.get(p.categorySlug)!;
    const subcategoryId = subcategoryMap.get(p.subcategorySlug) ?? null;

    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (!existing) {
      await prisma.product.create({
        data: {
          title: p.title,
          slug: p.slug,
          shortDescription: p.shortDescription,
          description: p.description,
          price: p.price,
          originalPrice: p.originalPrice,
          sku: p.sku,
          material: p.material,
          color: p.color,
          dimensions: p.dimensions,
          weight: p.weight,
          careInstructions: p.careInstructions,
          specifications: p.specifications,
          stock: p.stock,
          lowStockThreshold: p.lowStockThreshold,
          isFeatured: p.isFeatured,
          isBestSeller: p.isBestSeller,
          isNewArrival: p.isNewArrival,
          isActive: true,
          isDemo: true,
          categoryId,
          subcategoryId,
          images: {
            create: [
              {
                url: p.image,
                alt: p.title,
                sortOrder: 0,
                isPrimary: true,
              },
            ],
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
          categoryId,
          subcategoryId,
          shortDescription: p.shortDescription,
          description: p.description,
        },
      });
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
      {
        text: "Use code WELCOME10 for 10% off your first CuratedByPoosha order (min ₹799)",
        linkUrl: "/shop",
        linkText: "Claim Offer",
        sortOrder: 3,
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
      imageUrl: "/images/hero-editorial.jpg",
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
          { src: "/images/products/crochet-daisy-earrings.jpg", caption: "Hand-stitched daisy drops" },
          { src: "/images/products/kundan-crescent-earrings.jpg", caption: "Champagne chandbali styling" },
          { src: "/images/products/fluted-ceramic-vase.jpg", caption: "Quiet morning corners" },
          { src: "/images/products/rose-oud-jar-candle.jpg", caption: "Evening Rose & Oud glow" },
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
  const coupons = [
    {
      code: "WELCOME10",
      description: "10% off on orders above ₹799 (up to ₹350)",
      discountType: "PERCENTAGE",
      discountValue: 10,
      minOrderValue: 799,
      maxDiscount: 350,
      usageLimit: 500,
      isActive: true,
    },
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
