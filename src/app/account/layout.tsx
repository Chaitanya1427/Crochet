import type { Metadata } from "next";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata: Metadata = buildNoIndexMetadata(
  "My Account",
  "Manage your CuratedByPoosha profile, saved addresses, and order history."
);

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return children;
}
