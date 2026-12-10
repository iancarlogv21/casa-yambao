import "server-only";
import { quickActionSig } from "./auth";
import { findRate } from "@/lib/pricing";
import { site } from "@/content/site";

const peso = (n: number) => `₱${n.toLocaleString("en-PH")}`;

/**
 * Padadalhan ng mensahe ang may-ari sa Telegram (libre).
 * Kung walang TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID, hindi ito gagawa ng kahit ano;
 * makikita pa rin nila ang booking sa /owner.
 */
export async function notifyOwner(b: {
  id: string;
  stay_date: string;
  package: string;
  guests: number;
  name: string;
  phone: string;
  total: number;
  downpayment: number;
}) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  const base = process.env.SITE_URL ?? "http://localhost:3001";
  if (!token || !chat) return;

  const quick = (action: "approve" | "decline") =>
    `${base}/api/owner/quick?id=${b.id}&action=${action}&sig=${quickActionSig(b.id, action)}`;

  const date = new Date(`${b.stay_date}T00:00:00`).toLocaleDateString("en-PH", {
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const text = [
    `🌴 New reservation · ${site.name}`,
    ``,
    `📅 ${date}`,
    `🏊 ${findRate(b.package)?.name ?? b.package} · ${b.guests} guests`,
    `👤 ${b.name} · ${b.phone}`,
    `💰 Total ${peso(b.total)} · Downpayment ${peso(b.downpayment)}`,
    ``,
    `They will message you on Messenger. The date is on hold for 24 hours. Once they have paid you, tap Approve.`,
  ].join("\n");

  const body = {
    chat_id: chat,
    text,
    reply_markup: {
      inline_keyboard: [
        [
          { text: "✅ Approve", url: quick("approve") },
          { text: "❌ Decline", url: quick("decline") },
        ],
        [{ text: "Open owner page", url: `${base}/owner` }],
      ],
    },
  };

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    // Hindi dapat pumalya ang booking dahil lang hindi naipadala ang notification
  }
}
