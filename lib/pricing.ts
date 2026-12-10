import { site, type Rate } from "@/content/site";

/** YYYY-MM-DD gamit ang local na petsa */
export const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Petsa ngayon sa Pilipinas (YYYY-MM-DD), para pareho sa server at browser */
export const todayInManila = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());

/** Biyernes hanggang Linggo = weekend rate */
export const isWeekendKey = (key: string) => {
  const day = new Date(`${key}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 5 || day === 6;
};

export const findRate = (id: string): Rate | undefined => site.rates.find((r) => r.id === id);

export function quote(rate: Rate, dateKeyStr: string | null, guests: number) {
  const base = dateKeyStr && isWeekendKey(dateKeyStr) ? rate.weekend : rate.weekday;
  const extra = Math.max(0, guests - rate.includedPax) * rate.extraPerPax;
  const total = base + extra;
  const downpayment = Math.round((total * site.downpaymentPercent) / 100);
  return { base, extra, total, downpayment };
}
