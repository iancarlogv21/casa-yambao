"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Inbox, Loader2, LogOut, MessageSquare, Phone, Users, X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { dateKey, findRate, todayInManila } from "@/lib/pricing";

type Booking = {
  id: string;
  stay_date: string;
  package: string;
  guests: number;
  name: string;
  phone: string;
  notes: string | null;
  total: number;
  downpayment: number;
  status: "pending" | "approved";
  created_at: string;
  expires_at: string;
};
type Block = { stay_date: string; note: string | null };
type Tab = "requests" | "calendar" | "upcoming";

const ease = [0.22, 1, 0.36, 1] as const;
const noop = () => () => {};
const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;
const nice = (k: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }) =>
  new Date(`${k}T00:00:00`).toLocaleDateString("en-PH", opts);

function hoursLeft(iso: string) {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return "expired";
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return h > 0 ? `${h}h ${m}m left` : `${m}m left`;
}

/* ───────────────── Login ───────────────── */
function Login({ onIn }: { onIn: () => void }) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    const r = await fetch("/api/owner/session", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    setBusy(false);
    if (r.ok) onIn();
    else setErr((await r.json().catch(() => ({}))).error ?? "Wrong password");
  }

  return (
    <div className="grid min-h-svh place-items-center bg-forest px-6 text-sand">
      <motion.form
        onSubmit={go}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        className="w-full max-w-sm text-center"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={site.logo} alt="" className="mx-auto h-24 w-24 rounded-full" />
        <h1 className="mt-6 font-serif text-4xl">Owner login</h1>
        <p className="mt-2 text-sm text-sand/60">Bookings for {site.name}</p>
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          placeholder="Password"
          autoFocus
          className="mt-8 w-full rounded-2xl border border-sand/15 bg-sand/5 px-5 py-4 text-center text-base outline-none focus:border-pool"
        />
        {err && <p className="mt-3 text-sm text-red-300">{err}</p>}
        <button disabled={!pw || busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-sand py-4 font-semibold text-forest disabled:opacity-40">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Log in
        </button>
        <p className="mt-6 text-xs text-sand/40">You stay logged in on this phone for 30 days.</p>
      </motion.form>
    </div>
  );
}

/* ───────────────── Request card ───────────────── */
function RequestCard({ b, onDecide }: { b: Booking; onDecide: (id: string, a: "approve" | "decline") => Promise<void> }) {
  const [busy, setBusy] = useState<null | "approve" | "decline">(null);
  const rate = findRate(b.package);

  async function decide(a: "approve" | "decline") {
    if (a === "decline" && !confirm(`Decline ${b.name}'s booking? The date will open again.`)) return;
    setBusy(a);
    await onDecide(b.id, a);
    setBusy(null);
  }

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 80, transition: { duration: 0.3 } }}
      transition={{ duration: 0.45, ease }}
      className="overflow-hidden rounded-[26px] bg-white shadow-[0_10px_40px_-20px_rgba(13,36,32,0.35)]"
    >
      <div className="flex items-start justify-between gap-3 bg-sun/15 px-5 py-4">
        <div>
          <p className="font-serif text-3xl leading-none">{nice(b.stay_date)}</p>
          <p className="mt-1.5 text-sm text-forest/60">
            {rate?.name ?? b.package} · {b.guests} guests
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-medium text-forest/70">
          <Clock className="h-3 w-3" /> {hoursLeft(b.expires_at)}
        </span>
      </div>

      <div className="flex gap-4 p-5">
        <div className="min-w-0 flex-1 text-sm">
          <p className="truncate text-base font-semibold">{b.name}</p>
          <div className="mt-1 flex gap-2">
            <a href={`tel:${b.phone}`} className="flex items-center gap-1 rounded-full bg-forest/5 px-2.5 py-1 text-xs"><Phone className="h-3 w-3" /> Call</a>
            <a href={`sms:${b.phone}`} className="flex items-center gap-1 rounded-full bg-forest/5 px-2.5 py-1 text-xs"><MessageSquare className="h-3 w-3" /> Text</a>
          </div>
          <p className="mt-2 text-forest/60">{b.phone}</p>
          <p className="mt-1">
            Downpayment <span className="font-semibold">{peso(b.downpayment)}</span> <span className="text-forest/50">of {peso(b.total)}</span>
          </p>
          {b.notes && <p className="mt-2 rounded-xl bg-forest/5 p-2 text-xs text-forest/70">“{b.notes}”</p>}
        </div>
      </div>

      <div className="grid grid-cols-[1fr_2fr] gap-2 px-5 pb-5">
        <button onClick={() => decide("decline")} disabled={!!busy} className="flex items-center justify-center gap-1.5 rounded-full border border-forest/15 py-3.5 text-sm font-medium disabled:opacity-50">
          {busy === "decline" ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />} Decline
        </button>
        <button onClick={() => decide("approve")} disabled={!!busy} className="flex items-center justify-center gap-1.5 rounded-full bg-forest py-3.5 text-sm font-semibold text-sand disabled:opacity-50">
          {busy === "approve" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Approve
        </button>
      </div>
    </motion.li>
  );
}

/* ───────────────── Calendar ───────────────── */
function OwnerCalendar({
  today, bookings, blocks, onToggle,
}: {
  today: string;
  bookings: Booking[];
  blocks: Block[];
  onToggle: (date: string, block: boolean) => Promise<string | null>;
}) {
  const [offset, setOffset] = useState(0);
  const [sel, setSel] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const month = useMemo(() => {
    const [y, m] = today.split("-").map(Number);
    return new Date(y, m - 1 + offset, 1);
  }, [today, offset]);

  const byDate = useMemo(() => {
    const map: Record<string, { kind: "booked" | "pending" | "blocked"; label: string }> = {};
    for (const b of blocks) map[b.stay_date] = { kind: "blocked", label: b.note ?? "Closed" };
    for (const b of bookings) map[b.stay_date] = { kind: b.status === "approved" ? "booked" : "pending", label: b.name };
    return map;
  }, [bookings, blocks]);

  const cells = useMemo(() => {
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [
      ...Array.from({ length: month.getDay() }, () => null),
      ...Array.from({ length: count }, (_, i) => dateKey(new Date(month.getFullYear(), month.getMonth(), i + 1))),
    ];
  }, [month]);

  const info = sel ? byDate[sel] : undefined;

  async function toggle() {
    if (!sel) return;
    setBusy(true);
    const err = await onToggle(sel, info?.kind !== "blocked");
    setBusy(false);
    if (err) setMsg(err);
    else setSel(null);
  }

  return (
    <div>
      <div className="rounded-[26px] bg-white p-4 shadow-[0_10px_40px_-20px_rgba(13,36,32,0.35)]">
        <div className="flex items-center justify-between px-1">
          <p className="font-serif text-3xl">{month.toLocaleDateString("en-PH", { month: "long", year: "numeric" })}</p>
          <div className="flex gap-1.5">
            <button disabled={offset <= 0} onClick={() => setOffset((o) => o - 1)} className="grid h-10 w-10 place-items-center rounded-full bg-forest/5 disabled:opacity-30" aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
            <button onClick={() => setOffset((o) => o + 1)} className="grid h-10 w-10 place-items-center rounded-full bg-forest/5" aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-7 text-center text-[10px] uppercase tracking-wider text-forest/40">
          {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i}>{d}</span>)}
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1">
          {cells.map((k, i) => {
            if (!k) return <span key={`e${i}`} />;
            const past = k < today;
            const st = byDate[k];
            const color =
              st?.kind === "booked" ? "bg-forest text-sand"
              : st?.kind === "pending" ? "bg-sun/40"
              : st?.kind === "blocked" ? "bg-forest/15 text-forest/60 line-through"
              : "bg-pool-soft/40";
            return (
              <button
                key={k}
                disabled={past}
                onClick={() => { setSel(k); setMsg(null); }}
                className={`aspect-square rounded-xl text-sm font-medium transition-transform active:scale-95 ${past ? "text-forest/20" : color} ${sel === k ? "ring-2 ring-pool ring-offset-2" : ""}`}
              >
                {Number(k.slice(8))}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-3 px-1 text-[11px] text-forest/60">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-pool-soft/60" /> Open</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-sun/50" /> Waiting approval</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-forest" /> Booked</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-forest/15" /> Closed by you</span>
        </div>
      </div>

      {/* Bottom sheet ng napiling araw */}
      <AnimatePresence>
        {sel && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.4, ease }}
            className="fixed inset-x-0 bottom-0 z-40 rounded-t-[28px] bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.3)]"
          >
            <div className="mx-auto max-w-md">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-serif text-3xl">{nice(sel, { weekday: "long", month: "long", day: "numeric" })}</p>
                  <p className="mt-1 text-sm text-forest/60">
                    {info?.kind === "booked" && `Booked · ${info.label}`}
                    {info?.kind === "pending" && `Waiting for your approval · ${info.label}`}
                    {info?.kind === "blocked" && `Closed · ${info.label}`}
                    {!info && "Open for booking"}
                  </p>
                </div>
                <button onClick={() => setSel(null)} className="grid h-9 w-9 place-items-center rounded-full bg-forest/5" aria-label="Close"><X className="h-4 w-4" /></button>
              </div>
              {msg && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{msg}</p>}
              {(!info || info.kind === "blocked") && (
                <button onClick={toggle} disabled={busy} className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-forest py-4 font-semibold text-sand disabled:opacity-50">
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  {info?.kind === "blocked" ? "Open this date again" : "Close this date (booked elsewhere)"}
                </button>
              )}
              {info && info.kind !== "blocked" && (
                <p className="mt-6 text-sm text-forest/60">This date has a website booking. Manage it in the Requests or Upcoming tab.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────────────── App ───────────────── */
export function OwnerApp() {
  const today = useSyncExternalStore(noop, todayInManila, () => null);
  const [auth, setAuth] = useState<"checking" | "in" | "out">("checking");
  const [tab, setTab] = useState<Tab>("requests");
  const [data, setData] = useState<{ bookings: Booking[]; blocks: Block[]; demo?: boolean } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/owner/bookings", { cache: "no-store" });
    if (r.status === 401) return setAuth("out");
    if (r.ok) {
      setData(await r.json());
      setAuth("in");
    }
  }, []);

  // Unang load + awtomatikong refresh kada 20 segundo (para lumabas agad ang bagong request)
  useEffect(() => {
    let alive = true;
    const tick = () => { if (alive && document.visibilityState === "visible") load(); };
    fetch("/api/owner/session").then((r) => r.json()).then((d) => {
      if (!alive) return;
      if (d.owner) load();
      else setAuth("out");
    });
    const id = setInterval(tick, 20_000);
    document.addEventListener("visibilitychange", tick);
    return () => { alive = false; clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  async function decide(id: string, action: "approve" | "decline") {
    const r = await fetch("/api/owner/bookings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, action }),
    });
    setToast(r.ok ? (action === "approve" ? "Approved · date is now booked" : "Declined · date is open again") : "Already handled");
    await load();
  }

  async function toggleBlock(date: string, block: boolean) {
    const r = await fetch("/api/owner/blocks", {
      method: block ? "POST" : "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ date }),
    });
    if (!r.ok) return (await r.json().catch(() => ({}))).error ?? "Something went wrong";
    setToast(block ? "Date closed" : "Date open again");
    await load();
    return null;
  }

  async function logout() {
    await fetch("/api/owner/session", { method: "DELETE" });
    setAuth("out");
    setData(null);
  }

  if (auth === "checking" || !today) {
    return <div className="grid min-h-svh place-items-center bg-forest"><Loader2 className="h-6 w-6 animate-spin text-sand/50" /></div>;
  }
  if (auth === "out") return <Login onIn={load} />;

  const pending = data?.bookings.filter((b) => b.status === "pending") ?? [];
  const upcoming = data?.bookings.filter((b) => b.status === "approved") ?? [];

  const tabs: { id: Tab; label: string; icon: typeof Inbox; count?: number }[] = [
    { id: "requests", label: "Requests", icon: Inbox, count: pending.length },
    { id: "calendar", label: "Calendar", icon: CalendarDays },
    { id: "upcoming", label: "Upcoming", icon: Users, count: upcoming.length },
  ];

  return (
    <div className="min-h-svh bg-sand pb-28">
      <header className="sticky top-0 z-30 bg-forest px-5 pb-5 pt-[max(1.25rem,env(safe-area-inset-top))] text-sand">
        <div className="mx-auto flex max-w-md items-center justify-between">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={site.logo} alt="" className="h-10 w-10 rounded-full" />
            <div>
              <p className="font-serif text-xl leading-none">{site.name}</p>
              <p className="mt-1 text-[11px] text-sand/55">{nice(today, { weekday: "long", month: "long", day: "numeric" })}</p>
            </div>
          </div>
          <button onClick={logout} className="grid h-10 w-10 place-items-center rounded-full bg-sand/10" aria-label="Log out"><LogOut className="h-4 w-4" /></button>
        </div>
        {data?.demo && (
          <p className="mx-auto mt-4 max-w-md rounded-xl bg-sun/20 px-3 py-2 text-center text-[11px] text-sun">
            Demo mode · bookings reset when the server restarts
          </p>
        )}
      </header>

      <main className="mx-auto max-w-md px-4 pt-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease }}
          >
            {tab === "requests" && (
              <>
                <h1 className="px-1 font-serif text-4xl">New requests</h1>
                <p className="mt-1 px-1 text-sm text-forest/60">They will message you on Messenger. Once they have paid you, tap Approve. The calendar updates by itself.</p>
                {pending.length === 0 ? (
                  <div className="mt-10 rounded-[26px] border border-dashed border-forest/15 p-10 text-center text-sm text-forest/50">
                    No new reservations. We will show them here as soon as someone reserves a date.
                  </div>
                ) : (
                  <ul className="mt-5 space-y-4">
                    <AnimatePresence>
                      {pending.map((b) => <RequestCard key={b.id} b={b} onDecide={decide} />)}
                    </AnimatePresence>
                  </ul>
                )}
              </>
            )}

            {tab === "calendar" && data && (
              <>
                <h1 className="px-1 font-serif text-4xl">Calendar</h1>
                <p className="mb-5 mt-1 px-1 text-sm text-forest/60">Someone booked on Messenger or by phone? Tap the date and close it.</p>
                <OwnerCalendar today={today} bookings={data.bookings} blocks={data.blocks} onToggle={toggleBlock} />
              </>
            )}

            {tab === "upcoming" && (
              <>
                <h1 className="px-1 font-serif text-4xl">Upcoming guests</h1>
                {upcoming.length === 0 ? (
                  <div className="mt-10 rounded-[26px] border border-dashed border-forest/15 p-10 text-center text-sm text-forest/50">No confirmed bookings yet.</div>
                ) : (
                  <ul className="mt-5 space-y-3">
                    {upcoming.map((b) => (
                      <li key={b.id} className="flex items-center gap-4 rounded-[22px] bg-white p-4 shadow-[0_10px_40px_-24px_rgba(13,36,32,0.35)]">
                        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-forest text-sand">
                          <div className="text-center leading-none">
                            <p className="text-[10px] uppercase">{nice(b.stay_date, { month: "short" })}</p>
                            <p className="mt-0.5 font-serif text-2xl">{Number(b.stay_date.slice(8))}</p>
                          </div>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{b.name}</p>
                          <p className="text-xs text-forest/60">{findRate(b.package)?.name} · {b.guests} guests · balance {peso(b.total - b.downpayment)}</p>
                        </div>
                        <a href={`tel:${b.phone}`} className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-forest/5" aria-label={`Call ${b.name}`}><Phone className="h-4 w-4" /></a>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Tab bar sa ibaba, parang app */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-forest/10 bg-sand/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">
        <div className="mx-auto grid max-w-md grid-cols-3">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)} className={`relative flex flex-col items-center gap-1 py-3 text-[11px] ${active ? "text-forest" : "text-forest/45"}`}>
                <span className="relative">
                  <Icon className="h-5 w-5" />
                  {!!t.count && (
                    <span className={`absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9px] font-bold ${t.id === "requests" ? "bg-red-500 text-white" : "bg-forest text-sand"}`}>
                      {t.count}
                    </span>
                  )}
                </span>
                {t.label}
                {active && <motion.span layoutId="tabDot" className="absolute top-0 h-0.5 w-10 rounded-full bg-forest" />}
              </button>
            );
          })}
        </div>
      </nav>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-x-0 bottom-24 z-50 mx-auto w-fit rounded-full bg-forest px-5 py-3 text-sm text-sand shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
