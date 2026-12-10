import { getBooking } from "@/lib/server/store";

const UUID = /^[0-9a-f-]{36}$/i;

/** GET /api/bookings/:id → status ng booking para sa customer (walang ibang personal na detalye) */
export async function GET(_req: Request, ctx: RouteContext<"/api/bookings/[id]">) {
  const { id } = await ctx.params;
  const b = UUID.test(id) ? await getBooking(id) : null;
  if (!b) return Response.json({ error: "Not found" }, { status: 404 });

  // Kapag lumampas ang 24 oras na pending, ituring na expired
  const status = b.status === "pending" && new Date(b.expires_at).getTime() < Date.now() ? "expired" : b.status;

  return Response.json(
    {
      id: b.id,
      stay_date: b.stay_date,
      package: b.package,
      guests: b.guests,
      total: b.total,
      downpayment: b.downpayment,
      expires_at: b.expires_at,
      name: b.name.split(" ")[0],
      status,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
