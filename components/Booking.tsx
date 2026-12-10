"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Loader2, MessageCircle, MessageSquare, Minus, Phone, Plus } from "lucide-react";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { site } from "@/content/site";
import { dateKey, isWeekendKey, quote, todayInManila } from "@/lib/pricing";
import { Eyebrow, MaskLines, peso, Reveal } from "./ui";

const ease = [0.22, 1, 0.36, 1] as const;
const noop = () => () => {};
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type DayState = "booked" | "hold";
type Step = "details" | "pay" | "done";

const nice = (k: string) =>
  new Date(`${k}T00:00:00`).toLocaleDateString("en-PH", { weekday: "short", month: "long", day: "numeric" });

/** Mensaheng ipapadala ng customer sa Casa Yambao */
function bookingMessage(o: { date: string; rate: string; pax: number; total: number; down: number; name: string; phone: string; link: string }) {
  return [
    `Hi ${site.name}! I reserved a date on your website:`,
    ``,
    `📅 ${nice(o.date)}`,
    `🏊 ${o.rate} · ${o.pax} guests`,
    `💰 Total ${peso(o.total)} · Downpayment ${peso(o.down)}`,
    `👤 ${o.name} · ${o.phone}`,
    ``,
    `How can I pay the downpayment? ${o.link}`,
  ].join("\n");
}

/** Huling hakbang: diretso sa may-ari (Messenger o text) */
function SendToOwner({ message, bookingId }: { message: string; bookingId: string }) {
  const [copied, setCopied] = useState(false);
  const digits = site.contact.phone.replace(/\D/g, "");
  const enc = encodeURIComponent(message);

  // Kinokopya rin ang mensahe, kung sakaling hindi ito kusang lumabas sa Messenger
  const copy = () => {
    navigator.clipboard?.writeText(message).then(() => setCopied(true), () => {});
  };

  return (
    <motion.div
      key="done"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease }}
      className="flex flex-1 flex-col"
    >
      <div className="flex items-center gap-3">
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pool text-forest"
        >
          <Check className="h-5 w-5" strokeWidth={2.5} />
        </motion.span>
        <div>
          <p className="font-serif text-3xl leading-none">Date reserved!</p>
          <p className="mt-1 text-xs text-sand/60">We hold it for you for 24 hours.</p>
        </div>
      </div>

      <p className="mt-6 text-sm text-sand/80">
        <span className="font-semibold text-sand">Last step:</span> send us this message. We will reply with how to pay
        the downpayment, then your date is confirmed.
      </p>
      <pre className="mt-3 max-h-40 overflow-auto whitespace-pre-wrap rounded-2xl bg-sand/[0.06] p-4 font-sans text-xs leading-relaxed text-sand/75">
        {message}
      </pre>

      <div className="mt-auto space-y-2 pt-6">
        <a
          href={`${site.contact.messenger}?text=${enc}`}
          target="_blank"
          rel="noreferrer"
          onClick={copy}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0866ff] py-4 text-sm font-semibold text-white transition-transform active:scale-[0.98]"
        >
          <MessageCircle className="h-4 w-4" /> Send on Messenger
        </a>
        <div className="grid grid-cols-2 gap-2">
          <a href={`sms:${digits}?&body=${enc}`} className="flex items-center justify-center gap-2 rounded-full border border-sand/20 py-3.5 text-sm font-medium">
            <MessageSquare className="h-4 w-4" /> Text us
          </a>
          <a href={`tel:${digits}`} className="flex items-center justify-center gap-2 rounded-full border border-sand/20 py-3.5 text-sm font-medium">
            <Phone className="h-4 w-4" /> Call us
          </a>
        </div>
        <p className="pt-1 text-center text-[11px] text-sand/45">
          {copied ? "Message copied. If Messenger opens empty, just paste it." : (
            <>Your booking page: <a href={`/booking/${bookingId}`} className="underline underline-offset-2">open</a></>
          )}
        </p>
      </div>
    </motion.div>
  );
}

export function Booking() {
  // Petsa ngayon sa Pilipinas: sa browser lang kinukuha
  const today = useSyncExternalStore(noop, todayInManila, () => null);
  const [offset, setOffset] = useState(0);
  const [date, setDate] = useState<string | null>(null);
  const [rateId, setRateId] = useState<string>(site.rates.find((r) => r.highlight)?.id ?? site.rates[0].id);
  const [pax, setPax] = useState(20);

  // Availability galing sa database
  const [taken, setTaken] = useState<Record<string, DayState>>({});
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  // Form
  const [step, setStep] = useState<Step>("details");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const month = useMemo(() => {
    if (!today) return null;
    const [y, m] = today.split("-").map(Number);
    return new Date(y, m - 1 + offset, 1);
  }, [today, offset]);

  const cells = useMemo(() => {
    if (!month) return [];
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return [
      ...Array.from({ length: month.getDay() }, () => null),
      ...Array.from({ length: count }, (_, i) => dateKey(new Date(month.getFullYear(), month.getMonth(), i + 1))),
    ];
  }, [month]);

  // Kunin ang mga hindi na bakanteng araw tuwing magpapalit ng buwan
  useEffect(() => {
    if (!month) return;
    const from = dateKey(month);
    const to = dateKey(new Date(month.getFullYear(), month.getMonth() + 1, 0));
    const ctrl = new AbortController();
    fetch(`/api/availability?from=${from}&to=${to}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d: { dates?: Record<string, DayState> }) => {
        setTaken((prev) => ({ ...prev, ...(d.dates ?? {}) }));
        setLoading(false);
      })
      .catch(() => setLoading(false));
    return () => ctrl.abort();
  }, [month, reloadKey]);

  const rate = site.rates.find((r) => r.id === rateId)!;
  const price = quote(rate, date, pax);

  function pick(k: string) {
    setDate(k);
    setError(null);
    if (step === "done") setStep("details");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!date) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ date, package: rateId, guests: pax, name, phone, notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        if (res.status === 409) {
          setTaken((t) => ({ ...t, [date]: "hold" }));
          setDate(null);
          setStep("details");
          setReloadKey((n) => n + 1);
        }
        return;
      }
      setBookingId(data.id);
      setMessage(bookingMessage({
        date, rate: rate.name, pax, total: data.total, down: data.downpayment, name: name.trim(), phone,
        link: `${window.location.origin}/booking/${data.id}`,
      }));
      setTaken((t) => ({ ...t, [date]: "hold" }));
      setStep("done");
    } catch {
      setError("No internet connection. Please try again.");
    } finally {
      setSending(false);
    }
  }

  const canPrev = offset > 0;
  const formOk = name.trim().length >= 2 && phone.replace(/\D/g, "").length >= 10;

  return (
    <section id="rates" className="bg-sand-2/60">
      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32">
        <Eyebrow>Rates</Eyebrow>
        <h2 className="mt-6 font-serif text-[clamp(2.6rem,6vw,5rem)] leading-[0.95]">
          <MaskLines lines={["Pick your stay."]} />
        </h2>

        {/* Mga package */}
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {site.rates.map((r, i) => {
            const active = r.id === rateId;
            return (
              <Reveal key={r.id} delay={i * 0.08}>
                <button
                  onClick={() => setRateId(r.id)}
                  className={`relative h-full w-full overflow-hidden rounded-[28px] p-8 text-left transition-all duration-500 ${
                    active ? "bg-forest text-sand shadow-[0_30px_60px_-20px_rgba(13,36,32,0.5)]" : "bg-sand hover:bg-white"
                  }`}
                >
                  {r.highlight && (
                    <span className="absolute right-6 top-6 rounded-full bg-sun px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-forest">
                      Most booked
                    </span>
                  )}
                  <p className="font-serif text-4xl">{r.name}</p>
                  <p className="mt-1 text-sm opacity-60">{r.time}</p>
                  <div className="mt-10 flex items-end gap-2">
                    <span className="font-serif text-5xl">{peso(r.weekday)}</span>
                    <span className="mb-1.5 text-xs opacity-60">weekdays</span>
                  </div>
                  <p className="mt-1 text-sm opacity-70">{peso(r.weekend)} Fri – Sun</p>
                  <div className={`mt-8 border-t pt-5 text-sm opacity-75 ${active ? "border-sand/15" : "border-forest/10"}`}>
                    Good for {r.includedPax} guests · up to {r.maxPax} (+{peso(r.extraPerPax)} per extra head)
                  </div>
                </button>
              </Reveal>
            );
          })}
        </div>

        {/* Booking: calendar + form */}
        <div id="book" className="mt-20 grid scroll-mt-28 gap-6 lg:grid-cols-[1.25fr_1fr]">
          <Reveal>
            <div className="rounded-[28px] bg-sand p-5 sm:p-10">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-forest/50">Step 1 · Choose a date</p>
                  <p className="mt-2 flex items-center gap-3 font-serif text-3xl sm:text-4xl">
                    {month ? month.toLocaleDateString("en-PH", { month: "long", year: "numeric" }) : " "}
                    {loading && <Loader2 className="h-4 w-4 animate-spin text-forest/40" />}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    disabled={!canPrev}
                    onClick={() => setOffset((o) => o - 1)}
                    className="grid h-11 w-11 place-items-center rounded-full border border-forest/15 transition-colors hover:bg-forest hover:text-sand disabled:pointer-events-none disabled:opacity-30"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    disabled={offset >= 11}
                    onClick={() => setOffset((o) => o + 1)}
                    className="grid h-11 w-11 place-items-center rounded-full border border-forest/15 transition-colors hover:bg-forest hover:text-sand disabled:pointer-events-none disabled:opacity-30"
                    aria-label="Next month"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-7 gap-1.5 text-center text-[11px] uppercase tracking-wider text-forest/45">
                {DAYS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={month ? dateKey(month) : "empty"}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.35, ease }}
                  className="mt-3 grid grid-cols-7 gap-1.5"
                >
                  {cells.map((k, i) => {
                    if (!k) return <span key={`e${i}`} />;
                    const past = !today || k <= today;
                    const state = taken[k];
                    const selected = k === date;
                    const disabled = past || Boolean(state);
                    return (
                      <button
                        key={k}
                        disabled={disabled}
                        onClick={() => pick(k)}
                        title={state === "hold" ? "On hold (waiting for payment)" : state === "booked" ? "Booked" : undefined}
                        className={`relative aspect-square rounded-2xl text-sm transition-all duration-300 ${
                          selected
                            ? "scale-105 bg-forest text-sand"
                            : state === "booked"
                              ? "cursor-not-allowed text-forest/30 line-through"
                              : state === "hold"
                                ? "cursor-not-allowed bg-sun/15 text-forest/40"
                                : past
                                  ? "text-forest/20"
                                  : "hover:bg-pool-soft"
                        }`}
                      >
                        {Number(k.slice(8))}
                        {!disabled && isWeekendKey(k) && !selected && (
                          <span className="absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-sun" />
                        )}
                      </button>
                    );
                  })}
                </motion.div>
              </AnimatePresence>

              <div className="mt-6 flex flex-wrap gap-5 text-xs text-forest/60">
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-forest" /> Selected</span>
                <span className="flex items-center gap-2"><span className="text-forest/30 line-through">12</span> Booked</span>
                <span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-sun/30" /> On hold</span>
                <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-sun" /> Weekend rate</span>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="relative flex h-full min-h-[560px] flex-col overflow-hidden rounded-[28px] bg-forest p-6 text-sand sm:p-10">
              <AnimatePresence mode="wait" initial={false}>
                {step === "details" && (
                  <motion.div
                    key="details"
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.4, ease }}
                    className="flex flex-1 flex-col"
                  >
                    <p className="text-xs uppercase tracking-[0.25em] text-sand/50">Step 2 · Your booking</p>

                    <div className="mt-6 grid grid-cols-3 gap-1 rounded-full bg-sand/10 p-1">
                      {site.rates.map((r) => (
                        <button
                          key={r.id}
                          onClick={() => setRateId(r.id)}
                          className={`relative rounded-full py-2.5 text-xs font-medium transition-colors ${r.id === rateId ? "text-forest" : "text-sand/70"}`}
                        >
                          {r.id === rateId && (
                            <motion.span layoutId="ratePill" className="absolute inset-0 rounded-full bg-sand" transition={{ duration: 0.4, ease }} />
                          )}
                          <span className="relative">{r.name}</span>
                        </button>
                      ))}
                    </div>

                    <div className="mt-8 flex items-center justify-between">
                      <span className="text-sm text-sand/70">Guests</span>
                      <div className="flex items-center gap-4">
                        <button onClick={() => setPax((p) => Math.max(1, p - 1))} className="grid h-9 w-9 place-items-center rounded-full border border-sand/20 hover:bg-sand/10" aria-label="Less guests">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-serif text-3xl tabular-nums">{pax}</span>
                        <button onClick={() => setPax((p) => Math.min(rate.maxPax, p + 1))} className="grid h-9 w-9 place-items-center rounded-full border border-sand/20 hover:bg-sand/10" aria-label="More guests">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <dl className="mt-8 space-y-3 border-t border-sand/10 pt-6 text-sm">
                      <div className="flex justify-between"><dt className="text-sand/60">Date</dt><dd>{date ? nice(date) : "Pick a date"}</dd></div>
                      <div className="flex justify-between"><dt className="text-sand/60">{rate.name} ({date && isWeekendKey(date) ? "weekend" : "weekday"})</dt><dd>{peso(price.base)}</dd></div>
                      <div className="flex justify-between"><dt className="text-sand/60">Extra guests</dt><dd>{peso(price.extra)}</dd></div>
                    </dl>

                    <div className="mt-6 flex items-end justify-between border-t border-sand/10 pt-6">
                      <div>
                        <p className="text-xs uppercase tracking-[0.2em] text-sand/50">Total</p>
                        <motion.p key={price.total} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="font-serif text-5xl">
                          {peso(price.total)}
                        </motion.p>
                      </div>
                      <p className="text-right text-xs text-sand/60">
                        {site.downpaymentPercent}% downpayment
                        <br />
                        <span className="text-base text-pool-soft">{peso(price.downpayment)}</span> to confirm
                      </p>
                    </div>

                    {error && <p className="mt-6 rounded-2xl bg-red-500/15 p-3 text-sm text-red-200">{error}</p>}

                    <div className="mt-auto pt-8">
                      <motion.button
                        disabled={!date}
                        onClick={() => { setError(null); setStep("pay"); }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full rounded-full bg-sand py-4 text-sm font-semibold text-forest transition-opacity disabled:opacity-40"
                      >
                        {date ? "Reserve this date" : "Choose a date first"}
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {step === "pay" && date && (
                  <motion.form
                    key="pay"
                    onSubmit={submit}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 30 }}
                    transition={{ duration: 0.4, ease }}
                    className="flex flex-1 flex-col"
                  >
                    <button type="button" onClick={() => setStep("details")} className="flex items-center gap-2 self-start text-xs uppercase tracking-[0.25em] text-sand/50 hover:text-sand">
                      <ArrowLeft className="h-3.5 w-3.5" /> Step 3 · Your details
                    </button>

                    <div className="mt-5 rounded-2xl bg-sand/[0.06] p-4 text-sm">
                      <p className="text-sand/60">{nice(date)} · {rate.name} · {pax} guests</p>
                      <p className="mt-1">
                        Total <span className="font-semibold">{peso(price.total)}</span> · Downpayment{" "}
                        <span className="font-semibold text-pool-soft">{peso(price.downpayment)}</span>
                      </p>
                      <p className="mt-2 text-xs text-sand/55">No payment here. You will pay {site.name} directly after you message them.</p>
                    </div>

                    <div className="mt-5 space-y-3">
                      <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" maxLength={80}
                        className="w-full rounded-2xl border border-sand/15 bg-transparent px-4 py-3.5 text-sm outline-none placeholder:text-sand/40 focus:border-pool" />
                      <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile number (09xx xxx xxxx)" inputMode="tel" autoComplete="tel" maxLength={16}
                        className="w-full rounded-2xl border border-sand/15 bg-transparent px-4 py-3.5 text-sm outline-none placeholder:text-sand/40 focus:border-pool" />
                      <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (optional): occasion, arrival time…" rows={2} maxLength={500}
                        className="w-full resize-none rounded-2xl border border-sand/15 bg-transparent px-4 py-3.5 text-sm outline-none placeholder:text-sand/40 focus:border-pool" />
                    </div>

                    {error && <p className="mt-4 rounded-2xl bg-red-500/15 p-3 text-sm text-red-200">{error}</p>}

                    <div className="mt-auto pt-6">
                      <motion.button
                        type="submit"
                        disabled={!formOk || sending}
                        whileTap={{ scale: 0.98 }}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-sand py-4 text-sm font-semibold text-forest transition-opacity disabled:opacity-40"
                      >
                        {sending && <Loader2 className="h-4 w-4 animate-spin" />}
                        {sending ? "Reserving…" : "Reserve & message us"}
                      </motion.button>
                      <p className="mt-3 text-center text-[11px] text-sand/45">
                        Free to reserve. We hold your date for 24 hours.
                      </p>
                    </div>
                  </motion.form>
                )}

                {step === "done" && bookingId && <SendToOwner message={message} bookingId={bookingId} />}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
