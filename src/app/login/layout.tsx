import type { Metadata } from "next";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata: Metadata = buildNoIndexMetadata(
  "Sign In or Register",
  "Access your CuratedByPoosha customer account."
);

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
