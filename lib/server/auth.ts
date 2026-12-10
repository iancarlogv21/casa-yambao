import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "cy_owner";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 araw, para hindi laging mag-login ang may-ari

const DEV = process.env.NODE_ENV !== "production";

function secret() {
  const s = process.env.OWNER_SECRET;
  if (s && s.length >= 24) return s;
  // Sa localhost lang pwedeng walang OWNER_SECRET (pang-demo)
  if (DEV) return "casa-yambao-local-demo-secret-only";
  throw new Error("OWNER_SECRET must be set (at least 24 characters)");
}

/** Password ng may-ari. Sa localhost, "casayambao" kung walang nakalagay. */
const ownerPassword = () => process.env.OWNER_PASSWORD || (DEV ? "casayambao" : "");

export function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkPassword(input: string) {
  const pw = ownerPassword();
  if (!pw) return false;
  return safeEqual(sign(`pw:${input}`), sign(`pw:${pw}`));
}

export async function startSession() {
  const exp = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${exp}.${sign(`session:${exp}`)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isOwner() {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return false;
  const [exp, sig] = raw.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(`session:${exp}`));
}

/** Link na pwedeng pindutin ng may-ari sa notification para mag-approve agad */
export function quickActionSig(id: string, action: "approve" | "decline") {
  return sign(`quick:${id}:${action}`);
}

export function checkQuickAction(id: string, action: string, sig: string) {
  if (action !== "approve" && action !== "decline") return false;
  return safeEqual(sig, quickActionSig(id, action));
}
