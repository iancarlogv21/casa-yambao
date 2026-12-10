import "server-only";
import { randomUUID } from "node:crypto";
import { db, isConfigured } from "./supabase";

/**
 * Lahat ng pagbasa/pagsulat ng booking ay dumadaan dito.
 *  - May SUPABASE_URL at key  → totoong database (Supabase)
 *  - Wala                      → DEMO MODE: naka-save sa memory ng server
 *    (nawawala pag ni-restart; para sa pag-demo sa may-ari nang walang setup)
 */

export type Status = "pending" | "approved" | "declined" | "expired";

export type Booking = {
  id: string;
  stay_date: string;
  package: string;
  guests: number;
  name: string;
  phone: string;
  notes: string | null;
  total: number;
  downpayment: number;
  proof_path: string;
  status: Status;
  created_at: string;
  expires_at: string;
  decided_at: string | null;
};

export type NewBooking = Omit<Booking, "id" | "status" | "created_at" | "expires_at" | "decided_at" | "proof_path">;

export class DateTakenError extends Error {}

const HOLD_MS = 24 * 60 * 60 * 1000;
const live = (b: Pick<Booking, "status" | "expires_at">) =>
  b.status === "approved" || (b.status === "pending" && new Date(b.expires_at).getTime() > Date.now());

export const isDemo = () => !isConfigured();

/* ───────────── Demo (memory) ───────────── */
type Mem = { bookings: Map<string, Booking>; blocks: Map<string, string> };
const g = globalThis as unknown as { __cyMem?: Mem };
function mem(): Mem {
  if (!g.__cyMem) {
    g.__cyMem = { bookings: new Map(), blocks: new Map() };
    seedDemo(g.__cyMem);
  }
  return g.__cyMem;
}

/** Ilang sample na booking para hindi blangko ang demo */
function seedDemo(m: Mem) {
  const today = new Date();
  const add = (days: number) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const now = new Date().toISOString();
  const sample: [number, string, number, Status][] = [
    [3, "Dela Cruz Family", 25, "approved"],
    [9, "ABC Corp Team Building", 38, "approved"],
    [16, "Santos Birthday", 30, "approved"],
  ];
  for (const [days, name, guests, status] of sample) {
    const id = randomUUID();
    m.bookings.set(id, {
      id, stay_date: add(days), package: "22h", guests, name, phone: "09171234567", notes: null,
      total: 13000, downpayment: 6500, proof_path: "", status, created_at: now,
      expires_at: new Date(Date.now() + HOLD_MS).toISOString(), decided_at: now,
    });
  }
  m.blocks.set(add(12), "Booked via Messenger");
}

/* ───────────── API ───────────── */

export async function unavailableDates(from: string, to: string) {
  const out: Record<string, "booked" | "hold"> = {};
  const mark = (b: Pick<Booking, "stay_date" | "status" | "expires_at">) => {
    if (!live(b)) return;
    out[b.stay_date] = b.status === "approved" ? "booked" : (out[b.stay_date] ?? "hold");
  };

  if (isDemo()) {
    for (const b of mem().bookings.values()) if (b.stay_date >= from && b.stay_date <= to) mark(b);
    for (const d of mem().blocks.keys()) if (d >= from && d <= to) out[d] = "booked";
    return out;
  }

  const supa = db();
  const [{ data: rows, error: e1 }, { data: blocks, error: e2 }] = await Promise.all([
    supa.from("bookings").select("stay_date,status,expires_at").in("status", ["pending", "approved"]).gte("stay_date", from).lte("stay_date", to),
    supa.from("blocked_dates").select("stay_date").gte("stay_date", from).lte("stay_date", to),
  ]);
  if (e1 || e2) throw e1 ?? e2;
  for (const b of rows ?? []) mark(b as Booking);
  for (const b of blocks ?? []) out[b.stay_date] = "booked";
  return out;
}

export async function createBooking(input: NewBooking): Promise<string> {
  if (isDemo()) {
    const m = mem();
    if (m.blocks.has(input.stay_date)) throw new DateTakenError();
    for (const b of m.bookings.values()) {
      if (b.stay_date !== input.stay_date) continue;
      if (b.status === "pending" && !live(b)) b.status = "expired";
      if (live(b)) throw new DateTakenError();
    }
    const id = randomUUID();
    m.bookings.set(id, {
      ...input, id, proof_path: "", status: "pending", created_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + HOLD_MS).toISOString(), decided_at: null,
    });
    return id;
  }

  const { data, error } = await db().rpc("request_booking", {
    p_stay_date: input.stay_date, p_package: input.package, p_guests: input.guests, p_name: input.name,
    p_phone: input.phone, p_notes: input.notes, p_total: input.total, p_downpayment: input.downpayment,
    p_proof_path: "",
  });
  if (error) {
    if (error.message?.includes("DATE_TAKEN")) throw new DateTakenError();
    throw error;
  }
  return data as string;
}

export async function getBooking(id: string): Promise<Booking | null> {
  if (isDemo()) return mem().bookings.get(id) ?? null;
  const { data } = await db().from("bookings").select("*").eq("id", id).maybeSingle<Booking>();
  return data ?? null;
}

/** Desisyon ng may-ari. Pending lang ang pwedeng baguhin. */
export async function setStatus(id: string, status: "approved" | "declined"): Promise<Booking | null> {
  const decided_at = new Date().toISOString();
  if (isDemo()) {
    const b = mem().bookings.get(id);
    if (!b || b.status !== "pending") return null;
    Object.assign(b, { status, decided_at });
    return b;
  }
  const { data, error } = await db()
    .from("bookings").update({ status, decided_at }).eq("id", id).eq("status", "pending").select().maybeSingle<Booking>();
  if (error) throw error;
  return data ?? null;
}

/** Para sa owner page: darating na booking (pending na buhay pa + approved) at mga sinarang araw */
export async function ownerOverview(today: string) {
  let bookings: Booking[];
  let blocks: { stay_date: string; note: string | null }[];
  if (isDemo()) {
    bookings = [...mem().bookings.values()].filter((b) => b.stay_date >= today);
    blocks = [...mem().blocks.entries()].filter(([d]) => d >= today).map(([stay_date, note]) => ({ stay_date, note }));
  } else {
    const supa = db();
    const [{ data: rows, error }, { data: bl }] = await Promise.all([
      supa.from("bookings").select("*").gte("stay_date", today).in("status", ["pending", "approved"]).returns<Booking[]>(),
      supa.from("blocked_dates").select("stay_date,note").gte("stay_date", today),
    ]);
    if (error) throw error;
    bookings = rows ?? [];
    blocks = bl ?? [];
  }
  bookings = bookings.filter(live).sort((a, b) => a.stay_date.localeCompare(b.stay_date));
  blocks.sort((a, b) => a.stay_date.localeCompare(b.stay_date));
  return { bookings, blocks };
}

export async function blockDate(date: string, note: string) {
  if (isDemo()) {
    const taken = [...mem().bookings.values()].some((b) => b.stay_date === date && live(b));
    if (taken) throw new DateTakenError();
    mem().blocks.set(date, note);
    return;
  }
  const { data: rows } = await db().from("bookings").select("status,expires_at").eq("stay_date", date).in("status", ["pending", "approved"]);
  if ((rows ?? []).some((r) => live(r as Booking))) throw new DateTakenError();
  const { error } = await db().from("blocked_dates").upsert({ stay_date: date, note });
  if (error) throw error;
}

export async function unblockDate(date: string) {
  if (isDemo()) {
    mem().blocks.delete(date);
    return;
  }
  const { error } = await db().from("blocked_dates").delete().eq("stay_date", date);
  if (error) throw error;
}
