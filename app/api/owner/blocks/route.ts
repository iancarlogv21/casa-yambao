import { isOwner } from "@/lib/server/auth";
import { blockDate, DateTakenError, unblockDate } from "@/lib/server/store";

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const deny = () => Response.json({ error: "Unauthorized" }, { status: 401 });

/** POST { date, note? } → isara ang araw (hal. nag-book sa Messenger). */
export async function POST(request: Request) {
  if (!(await isOwner())) return deny();
  const { date, note } = (await request.json().catch(() => ({}))) as { date?: string; note?: string };
  if (!date || !DATE.test(date)) return Response.json({ error: "Invalid date" }, { status: 400 });
  try {
    await blockDate(date, note?.slice(0, 120) || "Booked outside the website");
    return Response.json({ ok: true });
  } catch (e) {
    if (e instanceof DateTakenError) {
      return Response.json({ error: "A customer already booked this date" }, { status: 409 });
    }
    return Response.json({ error: "Could not block date" }, { status: 500 });
  }
}

/** DELETE { date } → buksan ulit ang araw */
export async function DELETE(request: Request) {
  if (!(await isOwner())) return deny();
  const { date } = (await request.json().catch(() => ({}))) as { date?: string };
  if (!date || !DATE.test(date)) return Response.json({ error: "Invalid date" }, { status: 400 });
  try {
    await unblockDate(date);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Could not unblock date" }, { status: 500 });
  }
}
