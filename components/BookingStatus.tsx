"use client";

import { motion } from "framer-motion";
import { Check, Clock, Loader2, X } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { findRate } from "@/lib/pricing";

type Status = {
  stay_date: string;
  package: string;
  guests: number;
  total: number;
  downpayment: number;
  status: "pending" | "approved" | "declined" | "expired";
  name: string;
};

const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;

const LOOK = {
  pending: { icon: Clock, title: "Date on hold", text: "Message us on Messenger to pay the downpayment. Your date is confirmed once we receive it. This page updates by itself.", color: "bg-sun text-forest" },
  approved: { icon: Check, title: "You're booked!", text: "See you by the pool. Please bring a valid ID and pay the balance on arrival.", color: "bg-pool text-forest" },
  declined: { icon: X, title: "Booking declined", text: "Please message us on Facebook so we can help you pick another date.", color: "bg-red-400 text-white" },
  expired: { icon: X, title: "Hold expired", text: "The 24-hour hold ended. Message us if you already paid, or reserve another date.", color: "bg-forest/30 text-forest" },
} as const;

/** Page kung saan nakikita ng customer ang status ng booking niya */
export function BookingStatus() {
  const { id } = useParams<{ id: string }>();
  const [b, setB] = useState<Status | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch(`/api/bookings/${id}`, { cache: "no-store" })
        .then(async (r) => {
          if (!alive) return;
          if (r.ok) setB(await r.json());
          else setMissing(true);
        })
        .catch(() => {});
    load();
    const t = setInterval(load, 15_000);
    return () => { alive = false; clearInterval(t); };
  }, [id]);

  if (missing) {
    return (
      <main className="grid min-h-svh place-items-center bg-sand p-6 text-center">
        <div>
          <p className="font-serif text-4xl">Booking not found</p>
          <Link href="/" className="mt-6 inline-block rounded-full bg-forest px-6 py-3 text-sm text-sand">Back to {site.name}</Link>
        </div>
      </main>
    );
  }
  if (!b) {
    return <main className="grid min-h-svh place-items-center bg-sand"><Loader2 className="h-6 w-6 animate-spin text-forest/40" /></main>;
  }

  const look = LOOK[b.status];
  const Icon = look.icon;
  const date = new Date(`${b.stay_date}T00:00:00`).toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

  return (
    <main className="grid min-h-svh place-items-center bg-sand p-5">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md overflow-hidden rounded-[32px] bg-white shadow-[0_30px_80px_-30px_rgba(13,36,32,0.4)]"
      >
        <div className="bg-forest p-8 text-center text-sand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={site.logo} alt="" className="mx-auto h-16 w-16 rounded-full" />
          <motion.span
            key={b.status}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className={`mx-auto mt-6 grid h-16 w-16 place-items-center rounded-full ${look.color}`}
          >
            <Icon className="h-7 w-7" strokeWidth={2.5} />
          </motion.span>
          <h1 className="mt-5 font-serif text-4xl">{look.title}</h1>
          <p className="mx-auto mt-2 max-w-xs text-sm text-sand/70">{look.text}</p>
        </div>
        <dl className="space-y-3 p-8 text-sm">
          <div className="flex justify-between"><dt className="text-forest/55">Name</dt><dd>{b.name}</dd></div>
          <div className="flex justify-between"><dt className="text-forest/55">Date</dt><dd className="text-right">{date}</dd></div>
          <div className="flex justify-between"><dt className="text-forest/55">Package</dt><dd>{findRate(b.package)?.name}</dd></div>
          <div className="flex justify-between"><dt className="text-forest/55">Guests</dt><dd>{b.guests}</dd></div>
          <div className="flex justify-between border-t border-forest/10 pt-3"><dt className="text-forest/55">Downpayment</dt><dd>{peso(b.downpayment)}</dd></div>
          <div className="flex justify-between font-semibold"><dt>Balance on arrival</dt><dd>{peso(b.total - b.downpayment)}</dd></div>
        </dl>
        <div className="flex gap-2 px-8 pb-8">
          <a href={site.contact.messenger} className="flex-1 rounded-full bg-forest py-3.5 text-center text-sm font-semibold text-sand">Message us</a>
          <Link href="/" className="flex-1 rounded-full border border-forest/15 py-3.5 text-center text-sm font-medium">Website</Link>
        </div>
      </motion.div>
    </main>
  );
}
