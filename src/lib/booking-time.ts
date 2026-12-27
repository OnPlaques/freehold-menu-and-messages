// All booking times are East Africa Time (UTC+3, no daylight saving). Formatting is done by hand so
// the server and every phone print exactly the same text.
const OFFSET = 3 * 60 * 60 * 1000;
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const SLOT_MINUTES = 15;
export const MAX_DAYS_AHEAD = 90;
export const MAX_GUESTS = 30;

export function eatParts(at: string | number) {
  const iso = new Date(new Date(at).getTime() + OFFSET).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}
export function startsAtIso(date: string, time: string) {
  return new Date(`${date}T${time}:00+03:00`).toISOString();
}
export function addDays(date: string, days: number) {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}
export function dayLabel(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}
export function timeLabel(time: string) {
  const [h = 0, m = 0] = time.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}
export function clockLabel(at: string | number) {
  return timeLabel(eatParts(at).time);
}
export function isDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(`${value}T00:00:00Z`))
  );
}
export function isTime(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export type BookingHours = { opensAt: string; lastArrival: string };

function minutes(time: string) {
  const [h = 0, m = 0] = time.split(":").map(Number);
  return h * 60 + m;
}
/** Arrival times a guest can pick on a date: opening to closing, leaving out times already gone. */
export function arrivalTimes(hours: BookingHours, date: string, now: number) {
  const slots: string[] = [];
  const last = minutes(hours.lastArrival);
  for (let at = minutes(hours.opensAt); at <= last; at += SLOT_MINUTES) {
    const time = `${String(Math.floor(at / 60)).padStart(2, "0")}:${String(at % 60).padStart(2, "0")}`;
    if (Date.parse(startsAtIso(date, time)) > now) slots.push(time);
  }
  return slots;
}
/** The first day that still has an arrival time left. */
export function firstBookableDate(hours: BookingHours, now: number) {
  const today = eatParts(now).date;
  return arrivalTimes(hours, today, now).length > 0 ? today : addDays(today, 1);
}
