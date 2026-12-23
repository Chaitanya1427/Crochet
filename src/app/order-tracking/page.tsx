import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata: Metadata = buildNoIndexMetadata(
  "Order Tracking",
  "Track your CuratedByPoosha order."
);

export default function OrderTrackingRedirectPage() {
  redirect("/track-order");
}
