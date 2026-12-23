import type { Metadata } from "next";
import { buildPublicMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPublicMetadata({
  title: "Customize Crochet",
  description:
    "Upload your inspiration photo and customize bespoke handmade crochet earrings, necklaces, bouquets, or home decor with CuratedByPoosha.",
  path: "/customize-crochet",
});

export default function CustomizeCrochetLayout({ children }: { children: React.ReactNode }) {
  return children;
}
