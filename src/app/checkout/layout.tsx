import type { Metadata } from "next";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata: Metadata = buildNoIndexMetadata(
  "Checkout",
  "Complete your CuratedByPoosha order securely."
);

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
