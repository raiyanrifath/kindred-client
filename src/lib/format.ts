/**
 * Kindred is a Bangladesh-focused platform, so every event time is shown and
 * entered in Bangladesh Standard Time (UTC+6, no daylight saving). Using one
 * fixed time zone means the server and the browser always print the same
 * text, whatever time zone the computer or hosting server uses.
 */
export const APP_TIME_ZONE = "Asia/Dhaka";
export const APP_TIME_ZONE_LABEL = "Bangladesh time (GMT+6)";
const OFFSET_MS = 6 * 60 * 60 * 1000;

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: APP_TIME_ZONE,
});
const timeFormatter = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: APP_TIME_ZONE,
});
const longDateFormatter = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: APP_TIME_ZONE,
});
const monthFormatter = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: APP_TIME_ZONE });
const dayFormatter = new Intl.DateTimeFormat("en-GB", { day: "2-digit", timeZone: APP_TIME_ZONE });
const memberSinceFormatter = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: APP_TIME_ZONE });

/** "Sat, 22 Nov 2026" */
export const formatEventDate = (iso: string) => dateFormatter.format(new Date(iso));
/** "Saturday, 22 November 2026" */
export const formatLongDate = (iso: string) => longDateFormatter.format(new Date(iso));
/** "9:00 AM" */
export const formatEventTime = (iso: string) => timeFormatter.format(new Date(iso));
/** { month: "Nov", day: "22" } for date badges */
export const dateParts = (iso: string) => ({
  month: monthFormatter.format(new Date(iso)),
  day: dayFormatter.format(new Date(iso)),
});
/** "November 2026" */
export const formatMonthYear = (iso: string) => memberSinceFormatter.format(new Date(iso));

export const isPast = (iso: string) => new Date(iso).getTime() < Date.now();

/** Date -> "2026-11-22T09:00" (Bangladesh time) for <input type="datetime-local">. */
export function toDateTimeLocalValue(date: Date) {
  return new Date(date.getTime() + OFFSET_MS).toISOString().slice(0, 16);
}

/** "2026-11-22T09:00" (Bangladesh time) -> ISO string in UTC. */
export function fromDateTimeLocalValue(value: string) {
  const date = new Date(`${value}:00+06:00`);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

/** "Today", "Tomorrow", "In 5 days", ... or "Ended" */
export function relativeDays(iso: string) {
  const target = new Date(iso);
  if (target.getTime() < Date.now()) return "Ended";
  const dayIndex = (d: Date) => Math.floor((d.getTime() + OFFSET_MS) / 86_400_000);
  const days = dayIndex(target) - dayIndex(new Date());
  if (days <= 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days < 7) return `In ${days} days`;
  if (days < 14) return "Next week";
  if (days < 60) return `In ${Math.round(days / 7)} weeks`;
  return `In ${Math.round(days / 30)} months`;
}

export function initials(name: string | null | undefined) {
  if (!name) return "K";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase() || "K";
}

export const formatNumber = (n: number) => new Intl.NumberFormat("en-US").format(n);
