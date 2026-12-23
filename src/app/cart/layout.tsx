import type { Metadata } from "next";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata: Metadata = buildNoIndexMetadata(
  "Shopping Bag",
  "Review items in your CuratedByPoosha shopping bag."
);

export default function CartLayout({ children }: { children: React.ReactNode }) {
  return children;
}
