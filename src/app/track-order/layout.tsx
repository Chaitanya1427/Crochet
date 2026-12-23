import type { Metadata } from "next";
import { buildPublicMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPublicMetadata({
  title: "Track Your Order",
  description: "Check live order status, shipment tracking, and delivery updates for your CuratedByPoosha order.",
  path: "/track-order",
});

export default function TrackOrderLayout({ children }: { children: React.ReactNode }) {
  return children;
}
