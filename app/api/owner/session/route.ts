import { checkPassword, endSession, isOwner, startSession } from "@/lib/server/auth";

// Simpleng proteksyon laban sa paulit-ulit na hula ng password
const attempts = new Map<string, { n: number; until: number }>();

export async function GET() {
  return Response.json({ owner: await isOwner() });
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const a = attempts.get(ip);
  if (a && a.until > Date.now()) {
    return Response.json({ error: "Too many tries. Wait a few minutes." }, { status: 429 });
  }

  const { password } = (await request.json().catch(() => ({}))) as { password?: string };
  if (!password || !checkPassword(password)) {
    const n = (a?.n ?? 0) + 1;
    attempts.set(ip, { n, until: n >= 5 ? Date.now() + 5 * 60_000 : 0 });
    return Response.json({ error: "Wrong password" }, { status: 401 });
  }

  attempts.delete(ip);
  await startSession();
  return Response.json({ ok: true });
}

export async function DELETE() {
  await endSession();
  return Response.json({ ok: true });
}
