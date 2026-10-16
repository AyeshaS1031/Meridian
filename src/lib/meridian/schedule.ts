import type { Status } from "./types";

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export const CRON_PRESETS = {
  daily: "0 8 * * *",
  weekdays: "0 8 * * 1-5",
  mwf: "0 8 * * 1,3,5",
  weekends: "0 8 * * 0,6",
} as const;

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !ISO.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

export function localToday(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function prettyDate(iso: string, today?: string): string {
  if (!isIsoDate(iso)) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  const label = `${MONTHS[m - 1]} ${d}`;
  if (today && today.slice(0, 4) !== iso.slice(0, 4)) return `${label}, ${y}`;
  return label;
}

export function weekdayName(iso: string): string {
  if (!isIsoDate(iso)) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()] ?? "";
}

export function cronDays(cron: string): number[] | "all" {
  const dow = cron.trim().split(/\s+/)[4] ?? "*";
  if (dow === "*" || dow === "?") return "all";
  const days = new Set<number>();
  for (const chunk of dow.split(",")) {
    if (!chunk) continue;
    if (chunk.includes("-")) {
      const [rawA, rawB] = chunk.split("-").map(Number);
      if (Number.isNaN(rawA) || Number.isNaN(rawB)) continue;
      const start = Math.min(rawA, rawB);
      const end = Math.max(rawA, rawB);
      for (let n = start; n <= end; n += 1) days.add(((n % 7) + 7) % 7);
    } else {
      const n = Number(chunk);
      if (!Number.isNaN(n)) days.add(((n % 7) + 7) % 7);
    }
  }
  return [...days].sort((a, b) => a - b);
}

export function normalizeCron(input: unknown): string {
  const value = typeof input === "string" ? input.trim() : "";
  const known = Object.values(CRON_PRESETS) as string[];
  if (known.includes(value)) return value;
  const days = cronDays(value || CRON_PRESETS.daily);
  if (days === "all" || days.length === 0) return CRON_PRESETS.daily;
  return `0 8 * * ${days.join(",")}`;
}

export function cronLabel(cron: string): string {
  const days = cronDays(cron);
  if (days === "all") return "Every day";
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const key = days.join(",");
  if (key === "1,2,3,4,5") return "Weekdays";
  if (key === "0,6") return "Weekends";
  if (key === "1,3,5") return "Mon, Wed, Fri";
  return days.map((d) => names[d]).join(", ");
}

export function isScheduled(cron: string, iso: string, pausedUntil: string | null): boolean {
  if (pausedUntil && iso <= pausedUntil) return false;
  if (!isIsoDate(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const days = cronDays(cron);
  if (days === "all") return true;
  return days.includes(dow);
}

export function computeStreak(
  cron: string,
  pausedUntil: string | null,
  logged: Set<string>,
  today: string,
): number {
  let streak = 0;
  for (let i = 0; i < 420; i += 1) {
    const date = addDays(today, -i);
    if (!isScheduled(cron, date, pausedUntil)) continue;
    if (logged.has(date)) streak += 1;
    else if (date === today) continue;
    else break;
  }
  return streak;
}

export function consecutiveMisses(
  cron: string,
  pausedUntil: string | null,
  logged: Set<string>,
  today: string,
): number {
  let missed = 0;
  for (let i = 1; i < 90; i += 1) {
    const date = addDays(today, -i);
    if (!isScheduled(cron, date, pausedUntil)) continue;
    if (logged.has(date)) break;
    missed += 1;
  }
  return missed;
}

export function pastScheduled(cron: string, today: string, lookback: number): string[] {
  const dates: string[] = [];
  for (let i = 1; i <= lookback; i += 1) {
    const date = addDays(today, -i);
    if (isScheduled(cron, date, null)) dates.push(date);
  }
  return dates;
}

export function spreadDates(today: string, count: number, span = 14): string[] {
  if (count <= 0) return [];
  return Array.from({ length: count }, (_, i) =>
    addDays(today, Math.max(1, Math.round(((i + 1) * span) / count))),
  );
}

export function shiftDays(targetDate: string | null, today: string): number {
  if (!targetDate || targetDate >= today) return 7;
  return Math.max(7, daysBetween(targetDate, today) + 7);
}

export function asStatus(value: unknown): Status {
  if (value === "doing" || value === "done" || value === "todo") return value;
  return "todo";
}
