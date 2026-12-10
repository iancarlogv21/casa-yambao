import { after } from "next/server";
import { findRate, quote, todayInManila } from "@/lib/pricing";
import { notifyOwner } from "@/lib/server/notify";
import { createBooking, DateTakenError } from "@/lib/server/store";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

const bad = (error: string, status = 400) => Response.json({ error }, { status });

/**
 * POST /api/bookings (JSON)
 * Reservation lang: hina-hold ang petsa habang nag-uusap ang customer at may-ari
 * sa Messenger. Ang bayad at usapan ay diretso sa may-ari, hindi sa website.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return bad("Invalid request");

  const stayDate = String(body.date ?? "");
  const pkg = String(body.package ?? "");
  const guests = Number(body.guests);
  const name = String(body.name ?? "").trim();
  const phone = String(body.phone ?? "").replace(/[^\d+]/g, "");
  const notes = String(body.notes ?? "").trim().slice(0, 500);

  // Sinusuri lahat sa server; hindi pinagkakatiwalaan ang presyo galing sa browser
  const rate = findRate(pkg);
  if (!DATE.test(stayDate) || stayDate <= todayInManila()) return bad("Please choose a future date.");
  if (!rate) return bad("Please choose a package.");
  if (!Number.isInteger(guests) || guests < 1 || guests > rate.maxPax) {
    return bad(`Guests must be between 1 and ${rate.maxPax}.`);
  }
  if (name.length < 2 || name.length > 80) return bad("Please enter your name.");
  if (phone.length < 10 || phone.length > 15) return bad("Please enter a valid mobile number.");

  const { total, downpayment } = quote(rate, stayDate, guests);

  let id: string;
  try {
    id = await createBooking(
      { stay_date: stayDate, package: rate.id, guests, name, phone, notes: notes || null, total, downpayment },
    );
  } catch (e) {
    if (e instanceof DateTakenError) {
      return bad("Sorry, someone just reserved that date. Please choose another one.", 409);
    }
    return bad("Something went wrong. Please try again.", 500);
  }

  // Abisuhan ang may-ari pagkatapos sumagot (hindi na pinaghihintay ang customer)
  after(() => notifyOwner({ id, stay_date: stayDate, package: rate.id, guests, name, phone, total, downpayment }));

  return Response.json({ id, total, downpayment }, { status: 201 });
}
