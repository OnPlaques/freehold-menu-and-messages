import { business, type MenuItem } from "./business";
export const MAX_PER_DISH = 50;
export function validKenyanPhone(value: string) {
  return /^(?:0[17]\d{8}|\+254[17]\d{8})$/.test(value.replace(/[\s-]/g, ""));
}
export function todayEAT(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  return ["year", "month", "day"]
    .map((type) => parts.find((p) => p.type === type)?.value ?? "")
    .join("-");
}
export function basketTotal(items: MenuItem[], basket: Record<string, number>) {
  const active = items.filter((i) => (basket[i.id] ?? 0) > 0);
  if (active.some((i) => i.price === null)) return null;
  return active.reduce((sum, i) => sum + (i.price ?? 0) * (basket[i.id] ?? 0), 0);
}
export function canSendOrder(items: MenuItem[], basket: Record<string, number>) {
  return validKenyanPhone(business.whatsapp) && items.some((i) => (basket[i.id] ?? 0) > 0);
}
export function internationalPhone(phone: string) {
  return phone.replace(/[\s+-]/g, "").replace(/^0/, "254");
}
export function callUrl(phone: string) {
  return `tel:+${internationalPhone(phone)}`;
}
export function whatsappUrl(phone: string, message: string) {
  return `https://wa.me/${internationalPhone(phone)}?text=${encodeURIComponent(message)}`;
}
export function priceLabel(value: number | null) {
  return value === null ? "Price to be confirmed" : `KSh ${value.toLocaleString("en-KE")}`;
}
