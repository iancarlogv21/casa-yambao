import type { Metadata } from "next";
import { Loader2 } from "lucide-react";
import { Suspense } from "react";
import { BookingStatus } from "@/components/BookingStatus";

export const metadata: Metadata = {
  title: "Your booking · Casa Yambao",
  robots: { index: false, follow: false },
};

export default function BookingStatusPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-svh place-items-center bg-sand">
          <Loader2 className="h-6 w-6 animate-spin text-forest/40" />
        </main>
      }
    >
      <BookingStatus />
    </Suspense>
  );
}
