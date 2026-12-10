import { isOwner } from "@/lib/server/auth";
import { isDemo, ownerOverview, setStatus } from "@/lib/server/store";
import { todayInManila } from "@/lib/pricing";

const deny = () => Response.json({ error: "Unauthorized" }, { status: 401 });

/** Lahat ng darating na booking + mga sinarang araw */
export async function GET() {
  if (!(await isOwner())) return deny();
  try {
    const { bookings, blocks } = await ownerOverview(todayInManila());
    return Response.json(
      { bookings, blocks, demo: isDemo() },
      { headers: { "cache-control": "no-store" } },
    );
  } catch {
    return Response.json({ error: "Could not load bookings" }, { status: 500 });
  }
}

/** PATCH { id, action: "approve" | "decline" } */
export async function PATCH(request: Request) {
  if (!(await isOwner())) return deny();
  const { id, action } = (await request.json().catch(() => ({}))) as { id?: string; action?: string };
  if (!id || (action !== "approve" && action !== "decline")) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }
  const row = await setStatus(id, action === "approve" ? "approved" : "declined");
  if (!row) return Response.json({ error: "Booking is no longer pending" }, { status: 409 });
  return Response.json({ ok: true });
}
