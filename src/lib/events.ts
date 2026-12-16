import { addDays, iso, parseISO, type CalItem } from "./calendar";
import type { HabitDef, HabitRepeat, PlannerEvent, Repeat, TaskTag } from "./types";

export const PERIOD: Record<Repeat, number> = { none: 0, weekly: 7, biweekly: 14 };
export const REPEATS: Repeat[] = ["none", "weekly", "biweekly"];
export const REPEAT_LABEL: Record<Repeat, string> = { none: "Jednorazowe", weekly: "Co tydzień", biweekly: "Co 2 tygodnie" };
export const HABIT_REPEAT_LABEL: Record<HabitRepeat, string> = {
  daily: "Codziennie",
  none: "Jednorazowo",
  weekly: "Co tydzień",
  biweekly: "Co 2 tygodnie",
};
/** 5, 10, 15 min, a dalej co 15 minut do 4 h. */
export const DURATIONS = [5, 10, 15, 30, 45, 60, 75, 90, 105, 120, 135, 150, 165, 180, 195, 210, 225, 240];
export function durationLabel(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r === 0 ? `${h} h` : `${h} h ${r} min`;
}

export function defaultDuration(tag: TaskTag): number {
  return tag === "Jadłospis" ? 90 : tag === "Administracja" ? 45 : 60;
}

export function diffDays(a: string, b: string): number {
  return Math.round((parseISO(b).getTime() - parseISO(a).getTime()) / 864e5);
}
export const shiftISO = (s: string, n: number) => iso(addDays(parseISO(s), n));

export function occursOn(ev: { date: string; repeat: Repeat }, day: string): boolean {
  if (ev.repeat === "none") return ev.date === day;
  const d = diffDays(ev.date, day);
  return d >= 0 && d % PERIOD[ev.repeat] === 0;
}

export const occDone = (ev: PlannerEvent, day: string) => (ev.repeat === "none" ? ev.done : ev.doneDates.includes(day));

export function nextOccurrence(ev: PlannerEvent, from: string): string {
  if (ev.repeat === "none" || ev.date >= from) return ev.date;
  const step = PERIOD[ev.repeat];
  return shiftISO(ev.date, Math.ceil(diffDays(ev.date, from) / step) * step);
}

export function habitOccursOn(h: HabitDef, day: string): boolean {
  if (day < h.start) return false;
  if (h.repeat === "daily") return true;
  return occursOn({ date: h.start, repeat: h.repeat }, day);
}

/** Wystąpienia wydarzeń w danym dniu; własna kolejność (po przeciągnięciu) ma pierwszeństwo przed godziną. */
export function itemsFor(events: PlannerEvent[], dayOrder: Record<string, string[]>, day: string): CalItem[] {
  const out: CalItem[] = [];
  for (const e of events) {
    if (occursOn(e, day)) out.push({ id: e.id, date: day, time: e.time, title: e.title, tag: e.tag, done: occDone(e, day), duration: e.duration, repeat: e.repeat });
  }
  const order = dayOrder[day];
  if (!order) return out.sort((a, b) => a.time.localeCompare(b.time));
  // Własna kolejność dnia; nowe/przesunięte pozycje wchodzą według godziny, a nie na koniec listy.
  const listed = order.map((id) => out.find((i) => i.id === id)).filter((i): i is CalItem => !!i);
  const rest = out.filter((i) => !order.includes(i.id)).sort((a, b) => a.time.localeCompare(b.time));
  for (const item of rest) {
    const at = listed.findIndex((l) => l.time > item.time);
    listed.splice(at < 0 ? listed.length : at, 0, item);
  }
  return listed;
}

const ACC = ["niedzielę", "poniedziałek", "wtorek", "środę", "czwartek", "piątek", "sobotę"];
export function moveLabel(toISO: string, todayISO: string): string {
  const d = parseISO(toISO);
  const base = ACC[d.getDay()];
  if (!todayISO || Math.abs(diffDays(todayISO, toISO)) <= 6) return base;
  return `${base}, ${new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "long" }).format(d)}`;
}
