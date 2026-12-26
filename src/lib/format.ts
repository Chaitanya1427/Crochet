export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDiscountPercent(price: number, originalPrice?: number | null): number {
  if (!originalPrice || originalPrice <= price) return 0;
  return Math.round(((originalPrice - price) / originalPrice) * 100);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Resolve the gallery image index for a product variant.
 * Prefers exact imageUrl match, then filename token overlap, then 1:1 positional index.
 */
export function resolveVariantImageIndex(
  variant:
    | { name?: string | null; colorName?: string | null; imageUrl?: string | null }
    | null
    | undefined,
  variantIndex: number,
  totalVariants: number,
  images: Array<{ url: string }>
): number {
  if (!variant || images.length === 0) return -1;
  if (variant.imageUrl) {
    const exact = images.findIndex((im) => im.url === variant.imageUrl);
    if (exact >= 0) return exact;
  }
  const stopWords = new Set([
    "and",
    "with",
    "set",
    "the",
    "tone",
    "gold",
    "silver",
    "white",
    "pearl",
  ]);
  const tokens = `${variant.name || ""} ${variant.colorName || ""}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3 && !stopWords.has(t));
  if (tokens.length > 0) {
    let bestIdx = -1;
    let bestScore = 0;
    images.forEach((im, idx) => {
      const urlLower = im.url.toLowerCase();
      const score = tokens.reduce(
        (acc, tok) => acc + (urlLower.includes(tok) ? 1 : 0),
        0
      );
      if (score > bestScore) {
        bestScore = score;
        bestIdx = idx;
      }
    });
    if (bestIdx >= 0) return bestIdx;
  }
  if (
    totalVariants > 1 &&
    images.length >= totalVariants &&
    variantIndex >= 0 &&
    variantIndex < images.length
  ) {
    return variantIndex;
  }
  return -1;
}

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export interface PincodeEstimate {
  valid: boolean;
  serviceable: boolean;
  zone: string;
  estimatedDays: string;
  codAvailable: boolean;
  message: string;
}

export function checkIndianPincode(pincode: string): PincodeEstimate {
  const clean = pincode.trim();
  if (!/^[1-9][0-9]{5}$/.test(clean)) {
    return {
      valid: false,
      serviceable: false,
      zone: "Invalid",
      estimatedDays: "",
      codAvailable: false,
      message: "Please enter a valid 6-digit Indian PIN code.",
    };
  }

  const firstDigit = clean[0];
  const prefix2 = Number(clean.slice(0, 2));

  // Major metro corridors: Bengaluru (56), Mumbai (40), Delhi NCR (11, 12, 20), Chennai (60), Hyderabad (50), Kolkata (70), Pune (41)
  const metroPrefixes = [11, 12, 20, 40, 41, 50, 56, 60, 70];
  if (metroPrefixes.includes(prefix2)) {
    return {
      valid: true,
      serviceable: true,
      zone: "Metro Priority",
      estimatedDays: "2–4 business days",
      codAvailable: true,
      message: `Express delivery available to ${clean}. Estimated arrival in 2–4 business days. Cash on Delivery eligible.`,
    };
  }

  // North-East & Island prefixes (78-79, 744)
  if (prefix2 === 78 || prefix2 === 79 || clean.startsWith("744") || firstDigit === "9") {
    return {
      valid: true,
      serviceable: true,
      zone: "Remote / North-East",
      estimatedDays: "6–8 business days",
      codAvailable: true,
      message: `Standard insured delivery to ${clean} in 6–8 business days.`,
    };
  }

  return {
    valid: true,
    serviceable: true,
    zone: "Standard Pan-India",
    estimatedDays: "4–6 business days",
    codAvailable: true,
    message: `Delivery available to ${clean} in 4–6 business days. Cash on Delivery eligible.`,
  };
}
