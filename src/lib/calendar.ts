import { toISODate } from "./money";
import type { Repeat, TaskTag } from "./types";

export type CalMode = "day" | "week" | "month" | "year";

export interface CalItem {
  id: string;
  date: string;
  time: string;
  title: string;
  tag: TaskTag;
  done: boolean;
  duration: number;
  repeat: Repeat;
}

export const WEEKDAYS = ["Pon", "Wt", "Śr", "Czw", "Pt", "Sob", "Ndz"];
export const iso = toISODate;

export function parseISO(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const startOfWeek = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));
export const daysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();

export function addMonths(d: Date, n: number): Date {
  const t = new Date(d.getFullYear(), d.getMonth() + n, 1);
  t.setDate(Math.min(d.getDate(), daysInMonth(t.getFullYear(), t.getMonth())));
  return t;
}

/** Wszystkie dni siatki miesiąca (pełne tygodnie pon–ndz). */
export function monthGrid(y: number, m: number): Date[] {
  const first = new Date(y, m, 1);
  const lead = (first.getDay() + 6) % 7;
  const total = Math.ceil((lead + daysInMonth(y, m)) / 7) * 7;
  return Array.from({ length: total }, (_, i) => addDays(first, i - lead));
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const dm = new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "long" });

export const monthName = (m: number) => cap(new Intl.DateTimeFormat("pl-PL", { month: "long" }).format(new Date(2026, m, 1)));
export const longDay = (d: Date) => new Intl.DateTimeFormat("pl-PL", { weekday: "long", day: "numeric", month: "long" }).format(d);

export function periodTitle(mode: CalMode, d: Date): string {
  if (mode === "day") return new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "long", year: "numeric" }).format(d);
  if (mode === "week") {
    const mon = startOfWeek(d);
    const sun = addDays(mon, 6);
    if (mon.getMonth() === sun.getMonth()) return `${mon.getDate()}–${dm.format(sun)} ${sun.getFullYear()}`;
    if (mon.getFullYear() === sun.getFullYear()) return `${dm.format(mon)} – ${dm.format(sun)} ${sun.getFullYear()}`;
    return `${dm.format(mon)} ${mon.getFullYear()} – ${dm.format(sun)} ${sun.getFullYear()}`;
  }
  if (mode === "month") return `${monthName(d.getMonth())} ${d.getFullYear()}`;
  return String(d.getFullYear());
}

export function shiftPeriod(mode: CalMode, d: Date, dir: 1 | -1): Date {
  if (mode === "day") return addDays(d, dir);
  if (mode === "week") return addDays(d, 7 * dir);
  if (mode === "month") return addMonths(d, dir);
  return addMonths(d, 12 * dir);
}

export function pl(n: number, one: string, few: string, many: string): string {
  const last = n % 10;
  const teen = n % 100 >= 12 && n % 100 <= 14;
  if (n === 1) return one;
  return last >= 2 && last <= 4 && !teen ? few : many;
}

export const plural = (n: number) => `${n} ${pl(n, "wydarzenie", "wydarzenia", "wydarzeń")}`;

// ---------- Godziny i wolne okienka ----------
export const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
};
export const fromMin = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

export function fmtHours(min: number): string {
  if (min <= 0) return "0 h";
  if (min < 60) return `${min} min`;
  return `${(Math.round(min / 6) / 10).toString().replace(".", ",")} h`;
}

function busyIntervals(items: CalItem[]): [number, number][] {
  const sorted = items.map((i) => [toMin(i.time), toMin(i.time) + i.duration] as [number, number]).sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [];
  for (const iv of sorted) {
    const last = merged[merged.length - 1];
    if (last && iv[0] <= last[1]) last[1] = Math.max(last[1], iv[1]);
    else merged.push([iv[0], iv[1]]);
  }
  return merged;
}

export const plannedMinutes = (items: CalItem[]) => busyIntervals(items).reduce((s, [a, b]) => s + (b - a), 0);

/** Wolne okienka (min. 60 min) w oknie dnia 8:00–18:00. */
export function freeWindows(items: CalItem[], from = 8 * 60, to = 18 * 60, minLen = 60): [number, number][] {
  const out: [number, number][] = [];
  let cur = from;
  for (const [a, b] of busyIntervals(items)) {
    if (b <= from || a >= to) continue;
    if (a - cur >= minLen) out.push([cur, a]);
    cur = Math.max(cur, b);
  }
  if (to - cur >= minLen) out.push([cur, to]);
  return out;
}
export const fmtWindow = ([a, b]: [number, number]) => `${fromMin(a)}–${fromMin(b)}`;
