// Ini-install ang database (tables, function, storage bucket) sa Supabase.
// Gamit: node --env-file=.env.local scripts/setup-db.mjs
// Kailangan ang DATABASE_URL sa .env.local (Supabase → Connect → Session pooler).
import { readFileSync } from "node:fs";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("Missing DATABASE_URL in .env.local");
  process.exit(1);
}

const sql = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");
const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });

try {
  await client.connect();
  await client.query(sql);
  const { rows } = await client.query(
    `select
       (select count(*) from information_schema.tables where table_schema='public' and table_name in ('bookings','blocked_dates'))::int as tables,
       (select count(*) from pg_proc where proname='request_booking')::int as fn,
       (select count(*) from storage.buckets where id='proofs')::int as bucket`,
  );
  console.log("Database ready:", rows[0]);
} catch (e) {
  console.error("Setup failed:", e.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
