import { checkQuickAction } from "@/lib/server/auth";
import { getBooking, setStatus } from "@/lib/server/store";

/**
 * Link galing sa Telegram notification. Ang GET ay nagpapakita lang ng kumpirmasyon
 * (para hindi aksidenteng ma-approve ng link preview); ang POST ang talagang nagbabago.
 */
const page = (title: string, body: string) =>
  new Response(
    `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{font-family:system-ui,sans-serif;background:#0d2420;color:#f5f0e6;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}
.c{max-width:380px;width:100%;background:#143530;border-radius:24px;padding:28px}h1{font-size:22px;margin:0 0 8px}p{opacity:.8;line-height:1.5}
button,a.b{display:block;width:100%;text-align:center;border:0;border-radius:999px;padding:16px;font-size:16px;font-weight:600;margin-top:16px;cursor:pointer;text-decoration:none}
.ok{background:#f5f0e6;color:#0d2420}.no{background:#c0392b;color:#fff}.ghost{background:transparent;color:#bfe8e3;border:1px solid #bfe8e355}</style></head>
<body><div class="c">${body}</div></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export async function GET(request: Request) {
  const u = new URL(request.url);
  const id = u.searchParams.get("id") ?? "";
  const action = u.searchParams.get("action") ?? "";
  const sig = u.searchParams.get("sig") ?? "";
  if (!checkQuickAction(id, action, sig)) return page("Invalid link", "<h1>Invalid link</h1>");

  const b = await getBooking(id);
  if (!b) return page("Not found", "<h1>Booking not found</h1>");
  if (b.status !== "pending") {
    return page("Done", `<h1>Already ${esc(b.status)}</h1><a class="b ghost" href="/owner">Open owner page</a>`);
  }

  const approve = action === "approve";
  return page(
    approve ? "Approve booking" : "Decline booking",
    `<h1>${approve ? "Approve" : "Decline"} this booking?</h1>
     <p>${esc(b.name)} · ${esc(b.stay_date)}</p>
     <form method="post"><input type="hidden" name="id" value="${esc(id)}"><input type="hidden" name="action" value="${esc(action)}"><input type="hidden" name="sig" value="${esc(sig)}">
     <button class="${approve ? "ok" : "no"}">${approve ? "Yes, approve" : "Yes, decline"}</button></form>
     <a class="b ghost" href="/owner">Open owner page</a>`,
  );
}

export async function POST(request: Request) {
  const f = await request.formData();
  const id = String(f.get("id") ?? "");
  const action = String(f.get("action") ?? "");
  const sig = String(f.get("sig") ?? "");
  if (!checkQuickAction(id, action, sig)) return page("Invalid link", "<h1>Invalid link</h1>");

  const row = await setStatus(id, action === "approve" ? "approved" : "declined");
  if (!row) return page("Done", `<h1>This booking was already handled</h1><a class="b ghost" href="/owner">Open owner page</a>`);
  return page(
    "Done",
    `<h1>${action === "approve" ? "✅ Approved" : "❌ Declined"}</h1><p>${esc(row.name)} · ${esc(row.stay_date)}. The calendar is updated.</p>
     <a class="b ghost" href="/owner">Open owner page</a>`,
  );
}
