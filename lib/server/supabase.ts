import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/** Supabase gamit ang service role. Sa server lang ito tumatakbo, hindi napupunta sa browser. */
export function db(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  }
  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

export const isConfigured = () => Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

export type BookingRow = {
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
  status: "pending" | "approved" | "declined" | "expired";
  created_at: string;
  expires_at: string;
  decided_at: string | null;
};
