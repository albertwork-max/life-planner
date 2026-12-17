import { DEFAULT_CATEGORIES, DEFAULT_PREFS, initialReminders, makeInitialActivity } from "./mock-data";
import { orderSections } from "./sections";
import type { CalendarBlock, CoreState, MoneyState } from "./types";

const REPEATS = ["none", "weekly", "biweekly"];
const HABIT_REPEATS = ["daily", ...REPEATS];
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isStr = (x: unknown): x is string => typeof x === "string";
const isStrArr = (x: unknown): x is string[] => Array.isArray(x) && x.every(isStr);

function isEvent(e: unknown): boolean {
  return (
    isObj(e) && isStr(e.id) && isStr(e.title) && isStr(e.date) && isStr(e.time) && typeof e.duration === "number" &&
    isStr(e.tag) && isStr(e.repeat) && REPEATS.includes(e.repeat) && typeof e.done === "boolean" &&
    isStrArr(e.doneDates) && isStr(e.notes)
  );
}
function isHabit(h: unknown): boolean {
  return (
    isObj(h) && isStr(h.id) && isStr(h.title) && isStr(h.hint) && (h.group === "Praca" || h.group === "Dla siebie") &&
    isStr(h.repeat) && HABIT_REPEATS.includes(h.repeat) && isStr(h.start) && isStrArr(h.doneDates)
  );
}
function isNoteColumn(c: unknown): boolean {
  return isObj(c) && isStr(c.id) && isStr(c.title) && (c.hidden === undefined || typeof c.hidden === "boolean") && Array.isArray(c.notes) && c.notes.every((n) => isObj(n) && isStr(n.id) && isStr(n.text));
}

const posNum = (v: unknown, d: number) => (typeof v === "number" && v >= 1 && v <= 600 ? Math.round(v) : d);
function isReminder(r: unknown): boolean {
  return isObj(r) && isStr(r.id) && isStr(r.text) && isStr(r.when) && typeof r.done === "boolean";
}
function isWorkout(w: unknown): boolean {
  return isObj(w) && isStr(w.id) && isStr(w.day) && isStr(w.title) && typeof w.minutes === "number" && typeof w.done === "boolean";
}

function isCategory(c: unknown): boolean {
  return isObj(c) && isStr(c.id) && isStr(c.name) && isStr(c.color) && /^#[0-9a-fA-F]{6}$/.test(c.color);
}

/** Stan główny z kopii/localStorage – kategorie i preferencje mogą jeszcze nie istnieć (starsze zapisy). */
export type RawCore = Omit<CoreState, "categories" | "prefs" | "navOrder" | "reminders" | "activity" | "dayNotes"> & {
  dayNote?: string; // starszy format: jedna notatka
  dayNotes?: Record<string, string>;
  categories?: CoreState["categories"];
  prefs?: Partial<CoreState["prefs"]>;
  navOrder?: string[];
  reminders?: CoreState["reminders"];
  activity?: Partial<CoreState["activity"]>;
};

export function normalizeCore(raw: RawCore): CoreState {
  const { dayNote, ...c } = raw;
  const localToday = new Date();
  const todayKey = `${localToday.getFullYear()}-${String(localToday.getMonth() + 1).padStart(2, "0")}-${String(localToday.getDate()).padStart(2, "0")}`;
  return {
    ...c,
    // Migracja: dotychczasowa pojedyncza notatka trafia do bieżącego dnia.
    dayNotes: c.dayNotes ?? (dayNote ? { [todayKey]: dayNote } : {}),
    categories: c.categories && c.categories.length > 0 ? c.categories : DEFAULT_CATEGORIES,
    prefs: {
      defaultDuration: c.prefs?.defaultDuration ?? DEFAULT_PREFS.defaultDuration,
      theme: c.prefs?.theme ?? DEFAULT_PREFS.theme,
      tileTitles:
        Array.isArray(c.prefs?.tileTitles) && c.prefs.tileTitles.length === 3 && c.prefs.tileTitles.every((s) => isStr(s) && s.trim())
          ? (c.prefs.tileTitles as [string, string, string])
          : DEFAULT_PREFS.tileTitles,
      focusMinutes: posNum(c.prefs?.focusMinutes, DEFAULT_PREFS.focusMinutes),
      breakMinutes: posNum(c.prefs?.breakMinutes, DEFAULT_PREFS.breakMinutes),
      quote: isStr(c.prefs?.quote) && c.prefs.quote.trim() ? c.prefs.quote : DEFAULT_PREFS.quote,
      subtitles:
        isObj(c.prefs?.subtitles) && Object.values(c.prefs.subtitles).every(isStr) ? (c.prefs.subtitles as Record<string, string>) : {},
    },
    navOrder: orderSections(c.navOrder).map((s) => s.id),
    reminders: c.reminders ?? initialReminders,
    activity: { ...makeInitialActivity(), ...(c.activity ?? {}) },
  };
}

export function isCore(x: unknown): x is RawCore {
  return (
    isObj(x) &&
    (x.categories === undefined || (Array.isArray(x.categories) && x.categories.every(isCategory))) &&
    (x.navOrder === undefined || isStrArr(x.navOrder)) &&
    (x.prefs === undefined || (isObj(x.prefs) && typeof x.prefs.defaultDuration === "number" && (x.prefs.theme === undefined || ["light", "dark", "system"].includes(x.prefs.theme as string)))) &&
    (x.reminders === undefined || (Array.isArray(x.reminders) && x.reminders.every(isReminder))) &&
    (x.activity === undefined || (isObj(x.activity) && (x.activity.workouts === undefined || (Array.isArray(x.activity.workouts) && x.activity.workouts.every(isWorkout))) && ["steps", "stepsGoal", "kcal", "kcalGoal"].every((k) => (x.activity as Record<string, unknown>)[k] === undefined || typeof (x.activity as Record<string, unknown>)[k] === "number"))) &&
    isObj(x) && Array.isArray(x.events) && x.events.every(isEvent) && Array.isArray(x.habits) && x.habits.every(isHabit) &&
    (x.dayNote === undefined || isStr(x.dayNote)) &&
    (x.dayNotes === undefined || (isObj(x.dayNotes) && Object.values(x.dayNotes).every(isStr))) &&
    Array.isArray(x.noteColumns) && x.noteColumns.every(isNoteColumn) &&
    isObj(x.dayOrder) && Object.values(x.dayOrder).every(isStrArr)
  );
}

export function isMoney(x: unknown): x is MoneyState {
  const o = x as MoneyState;
  return (
    isObj(x) && Array.isArray(o.shopping) && Array.isArray(o.transactions) && typeof o.budget === "number" &&
    Array.isArray(o.customCategories?.expense) && Array.isArray(o.customCategories?.income) &&
    (o.lists === undefined || (isObj(o.lists) && isStrArr(o.lists.expense) && isStrArr(o.lists.income) && isStrArr(o.lists.shopping))) &&
    o.transactions.every((t) => isObj(t) && isStr(t.id) && isStr(t.title) && typeof t.amount === "number" && isStr(t.date) && isStr(t.category) && (t.type === "expense" || t.type === "income")) &&
    o.shopping.every((i) => isObj(i) && isStr(i.id) && isStr(i.name) && isStr(i.category) && typeof i.done === "boolean")
  );
}

/** Dawny format kalendarza (planner-calendar-v1) – używany do migracji. */
export function isBlocks(x: unknown): x is CalendarBlock[] {
  return (
    Array.isArray(x) &&
    x.every((b) => isObj(b) && isStr(b.id) && isStr(b.date) && isStr(b.time) && isStr(b.title) && isStr(b.tag) && typeof b.done === "boolean")
  );
}

export function buildBackup(core: CoreState, money: MoneyState) {
  return { app: "life-planner", version: 1, exportedAt: new Date().toISOString(), data: { core, money } };
}

export type ParsedBackup = { ok: true; core: CoreState; money: MoneyState; exportedAt: string } | { ok: false; error: string };

export function parseBackup(text: string): ParsedBackup {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: "Plik nie jest poprawnym JSON-em." };
  }
  if (!isObj(json) || json.app !== "life-planner" || !isObj(json.data)) return { ok: false, error: "To nie jest kopia zapasowa life-planner." };
  if (!isCore(json.data.core)) return { ok: false, error: "Dane planera w pliku są uszkodzone lub w nieobsługiwanym formacie." };
  if (!isMoney(json.data.money)) return { ok: false, error: "Dane zakupów i wydatków w pliku są uszkodzone." };
  return { ok: true, core: normalizeCore(json.data.core), money: json.data.money, exportedAt: isStr(json.exportedAt) ? json.exportedAt : "" };
}

export function summarize(core: CoreState, money: MoneyState): [string, number][] {
  return [
    ["Wydarzenia i zadania", core.events.length],
    ["Nawyki", core.habits.length],
    ["Przypomnienia", core.reminders.length],
    ["Kategorie wydarzeń", core.categories.length],
    ["Notatki", core.noteColumns.reduce((s, c) => s + c.notes.length, 0)],
    ["Transakcje", money.transactions.length],
    ["Produkty na liście zakupów", money.shopping.length],
  ];
}
