import { isDemo, unavailableDates } from "@/lib/server/store";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** GET /api/availability?from=2026-12-01&to=2026-12-31 → { dates: { "2026-12-12": "booked" } } */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const from = url.searchParams.get("from") ?? "";
  const to = url.searchParams.get("to") ?? "";
  if (!DATE.test(from) || !DATE.test(to)) {
    return Response.json({ error: "Invalid range" }, { status: 400 });
  }
  try {
    const dates = await unavailableDates(from, to);
    return Response.json({ dates, demo: isDemo() }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not load availability" }, { status: 500 });
  }
}
