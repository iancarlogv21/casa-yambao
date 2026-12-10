import type { Metadata, Viewport } from "next";
import { OwnerApp } from "@/components/owner/OwnerApp";

export const metadata: Metadata = {
  title: "Owner · Casa Yambao",
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: "Casa Yambao", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#0d2420",
  maximumScale: 1,
};

export default function OwnerPage() {
  return <OwnerApp />;
}
