import type { Metadata } from "next";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata: Metadata = buildNoIndexMetadata(
  "Wishlist",
  "Your saved CuratedByPoosha favorites."
);

export default function WishlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
