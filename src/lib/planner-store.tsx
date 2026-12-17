"use client";

import { createId } from "@/lib/id";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { isBlocks, isCore, isMoney, normalizeCore } from "./backup";
import { findCategory } from "./categories";
import { iso, pl, type CalItem } from "./calendar";
import { diffDays, habitOccursOn, HABIT_REPEAT_LABEL, itemsFor, moveLabel, occDone, shiftISO } from "./events";
import { makeInitialCore, makeInitialMoney } from "./mock-data";
import type { Activity, Category, CoreState, Habit, HabitDef, HabitRepeat, MoneyState, NoteColumn, PlannerEvent, Prefs, Reminder, Repeat, TaskTag } from "./types";

const CORE_KEY = "planner-core-v1";
const MONEY_KEY = "planner-money-v1";
const OLD_CALENDAR_KEY = "planner-calendar-v1";

export type TagFilter = string; // "all" lub identyfikator kategorii
export interface Toast {
  id: number;
  message: string;
  undo?: () => void;
}
export interface NewEventInput {
  title: string;
  date: string;
  time: string;
  tag: TaskTag;
  repeat: Repeat;
  duration?: number;
  notes?: string;
}

interface PlannerCtx {
  now: Date;
  todayISO: string;
  core: CoreState;
  money: MoneyState;
  itemsOn: (day: string) => CalItem[];
  habitsOn: (day: string) => Habit[];
  toggleItem: (id: string, day: string) => void;
  addEvent: (i: NewEventInput) => string;
  updateEvent: (id: string, patch: Partial<PlannerEvent>) => void;
  moveEvent: (id: string, from: string, to: string) => void;
  changeRepeat: (id: string, next: Repeat, day: string) => void;
  removeEvent: (id: string) => void;
  reorderDay: (day: string, ids: string[]) => void;
  toggleHabit: (id: string, day: string) => void;
  addHabit: (h: { title: string; group: Habit["group"]; repeat: HabitRepeat; hint?: string; start?: string }) => void;
  updateHabit: (id: string, patch: Partial<Pick<HabitDef, "title" | "group" | "hint">>) => void;
  removeHabit: (id: string) => void;
  category: (id: string) => Category;
  addCategory: (name: string, color: string) => string;
  updateCategory: (id: string, patch: Partial<Pick<Category, "name" | "color">>) => void;
  deleteCategory: (id: string, replacementId: string) => void;
  setPrefs: (patch: Partial<Prefs>) => void;
  setNavOrder: (ids: string[]) => void;
  setReminders: (fn: (r: Reminder[]) => Reminder[]) => void;
  setActivity: (patch: Partial<Activity>) => void;
  setDayNote: (day: string, v: string) => void;
  setNoteColumns: (fn: (c: NoteColumn[]) => NoteColumn[]) => void;
  setMoney: (fn: (m: MoneyState) => MoneyState) => void;
  moveUnfinishedToTomorrow: () => number;
  replaceAll: (core: CoreState, money: MoneyState) => void;
  resetAll: () => void;
  toast: Toast | null;
  showToast: (message: string, undo?: () => void) => void;
  dismissToast: () => void;
  filter: TagFilter;
  setFilter: (f: TagFilter) => void;
  detail: { id: string; date: string } | null;
  openDetail: (id: string, date: string) => void;
  closeDetail: () => void;
  addDate: string | null;
  openAddEvent: (date?: string) => void;
  closeAddEvent: () => void;
  focusRequest: { date: string; seq: number; mode?: "day" } | null;
  requestFocus: (date: string, mode?: "day") => void;
}

const Ctx = createContext<PlannerCtx | null>(null);

export function usePlanner(): PlannerCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePlanner poza PlannerProvider");
  return c;
}

function readJSON(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function writeJSON(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {}
}

export function PlannerProvider({ children }: { children: React.ReactNode }) {
  const [now, setNow] = useState<Date | null>(null);
  const [core, setCore] = useState<CoreState | null>(null);
  const [money, setMoneyState] = useState<MoneyState | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [filter, setFilter] = useState<TagFilter>("all");
  const [detail, setDetail] = useState<{ id: string; date: string } | null>(null);
  const [addDate, setAddDate] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState<{ date: string; seq: number; mode?: "day" } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Odczyt z localStorage po zamontowaniu (bez błędów hydratacji); przy braku danych – dane startowe.
  useEffect(() => {
    const n = new Date();
    const savedCore = readJSON(CORE_KEY);
    let c: CoreState;
    if (isCore(savedCore)) c = normalizeCore(savedCore);
    else {
      const old = readJSON(OLD_CALENDAR_KEY); // migracja z dawnego kalendarza
      c = makeInitialCore(n, isBlocks(old) ? old : undefined);
    }
    const savedMoney = readJSON(MONEY_KEY);
    setNow(n);
    setCore(c);
    setMoneyState(isMoney(savedMoney) ? savedMoney : makeInitialMoney(n));
  }, []);

  useEffect(() => {
    if (core) writeJSON(CORE_KEY, core);
  }, [core]);
  useEffect(() => {
    if (money) writeJSON(MONEY_KEY, money);
  }, [money]);

  // Motyw: klasa "dark" na <html> wg preferencji; dla "system" – nasłuch zmian ustawienia systemu.
  const theme = core?.prefs.theme;
  useEffect(() => {
    if (!theme) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => document.documentElement.classList.toggle("dark", theme === "dark" || (theme === "system" && mq.matches));
    apply();
    if (theme !== "system") return;
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  if (!now || !core || !money) return <div className="min-h-screen" aria-busy="true" />;

  const todayISO = iso(now);
  const patchCore = (fn: (c: CoreState) => CoreState) => setCore((c) => (c ? fn(c) : c));
  const mapEvents = (fn: (e: PlannerEvent) => PlannerEvent) => patchCore((c) => ({ ...c, events: c.events.map(fn) }));

  const dismissToast = () => {
    if (timer.current) clearTimeout(timer.current);
    setToast(null);
  };
  const showToast = (message: string, undo?: () => void) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: Date.now(), message, undo });
    timer.current = setTimeout(() => setToast(null), 4000);
  };

  const restoreEvent = (prev: PlannerEvent) => mapEvents((e) => (e.id === prev.id ? prev : e));

  const value: PlannerCtx = {
    now,
    todayISO,
    core,
    money,
    itemsOn: (day) => itemsFor(core.events, core.dayOrder, day),
    habitsOn: (day) =>
      core.habits
        .filter((h) => habitOccursOn(h, day))
        .map((h) => ({ id: h.id, title: h.title, hint: h.hint, group: h.group, done: h.doneDates.includes(day) })),

    toggleItem: (id, day) =>
      mapEvents((e) => {
        if (e.id !== id) return e;
        if (e.repeat === "none") return { ...e, done: !e.done };
        return { ...e, doneDates: occDone(e, day) ? e.doneDates.filter((d) => d !== day) : [...e.doneDates, day] };
      }),

    addEvent: (i) => {
      const id = createId();
      const ev: PlannerEvent = {
        id, title: i.title, date: i.date, time: i.time, tag: i.tag, repeat: i.repeat,
        duration: i.duration ?? core.prefs.defaultDuration, done: false, doneDates: [], notes: i.notes ?? "",
      };
      patchCore((c) => ({ ...c, events: [...c.events, ev] }));
      // Nowe wydarzenie ma być od razu widoczne – nie chowamy go za filtrem innej kategorii.
      if (filter !== "all" && filter !== i.tag) setFilter("all");
      return id;
    },

    updateEvent: (id, patch) => mapEvents((e) => (e.id === id ? { ...e, ...patch } : e)),

    moveEvent: (id, from, to) => {
      const ev = core.events.find((e) => e.id === id);
      if (!ev || from === to) return;
      const delta = diffDays(from, to);
      const next: PlannerEvent =
        ev.repeat === "none"
          ? { ...ev, date: to }
          : { ...ev, date: shiftISO(ev.date, delta), doneDates: ev.doneDates.map((d) => shiftISO(d, delta)) };
      mapEvents((e) => (e.id === id ? next : e));
      showToast(`${ev.repeat === "none" ? "Przeniesiono" : "Przeniesiono serię"} na ${moveLabel(to, todayISO)}`, () => restoreEvent(ev));
    },

    changeRepeat: (id, next, day) =>
      mapEvents((e) => {
        if (e.id !== id || e.repeat === next) return e;
        if (next === "none") return { ...e, repeat: "none", date: day, done: occDone(e, day), doneDates: [] };
        if (e.repeat === "none") return { ...e, repeat: next, doneDates: e.done ? [e.date] : [], done: false };
        return { ...e, repeat: next };
      }),

    removeEvent: (id) => {
      const idx = core.events.findIndex((e) => e.id === id);
      if (idx < 0) return;
      const ev = core.events[idx];
      patchCore((c) => ({ ...c, events: c.events.filter((e) => e.id !== id) }));
      showToast("Usunięto wpis", () =>
        patchCore((c) => {
          const events = [...c.events];
          events.splice(Math.min(idx, events.length), 0, ev);
          return { ...c, events };
        }),
      );
    },

    reorderDay: (day, ids) => patchCore((c) => ({ ...c, dayOrder: { ...c.dayOrder, [day]: ids } })),

    toggleHabit: (id, day) =>
      patchCore((c) => ({
        ...c,
        habits: c.habits.map((h) =>
          h.id === id ? { ...h, doneDates: h.doneDates.includes(day) ? h.doneDates.filter((d) => d !== day) : [...h.doneDates, day] } : h,
        ),
      })),

    addHabit: (h) =>
      patchCore((c) => ({
        ...c,
        habits: [
          ...c.habits,
          { id: createId(), title: h.title, hint: h.hint?.trim() || HABIT_REPEAT_LABEL[h.repeat], group: h.group, repeat: h.repeat, start: h.start ?? todayISO, doneDates: [] },
        ],
      })),

    updateHabit: (id, patch) => patchCore((c) => ({ ...c, habits: c.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)) })),
    removeHabit: (id) => {
      const idx = core.habits.findIndex((h) => h.id === id);
      if (idx < 0) return;
      const h = core.habits[idx];
      patchCore((c) => ({ ...c, habits: c.habits.filter((x) => x.id !== id) }));
      showToast("Usunięto nawyk", () =>
        patchCore((c) => {
          const habits = [...c.habits];
          habits.splice(Math.min(idx, habits.length), 0, h);
          return { ...c, habits };
        }),
      );
    },

    category: (id) => findCategory(core.categories, id),

    addCategory: (name, color) => {
      const id = createId();
      patchCore((c) => ({ ...c, categories: [...c.categories, { id, name, color }] }));
      return id;
    },
    updateCategory: (id, patch) => patchCore((c) => ({ ...c, categories: c.categories.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
    deleteCategory: (id, replacementId) => {
      const moved = core.events.filter((e) => e.tag === id).length;
      const target = findCategory(core.categories, replacementId);
      patchCore((c) => ({
        ...c,
        categories: c.categories.filter((x) => x.id !== id),
        events: c.events.map((e) => (e.tag === id ? { ...e, tag: replacementId } : e)),
      }));
      if (filter === id) setFilter("all");
      showToast(moved > 0 ? `Usunięto kategorię. ${moved} ${pl(moved, "wydarzenie", "wydarzenia", "wydarzeń")} przeniesiono do: ${target.name}` : "Usunięto kategorię");
    },
    setNavOrder: (ids) => patchCore((c) => ({ ...c, navOrder: ids })),
    setPrefs: (patch) => patchCore((c) => ({ ...c, prefs: { ...c.prefs, ...patch } })),

    setReminders: (fn) => patchCore((c) => ({ ...c, reminders: fn(c.reminders) })),
    setActivity: (patch) => patchCore((c) => ({ ...c, activity: { ...c.activity, ...patch } })),
    setDayNote: (day, v) =>
      patchCore((c) => {
        const dayNotes = { ...c.dayNotes };
        if (v) dayNotes[day] = v;
        else delete dayNotes[day];
        return { ...c, dayNotes };
      }),
    setNoteColumns: (fn) => patchCore((c) => ({ ...c, noteColumns: fn(c.noteColumns) })),
    setMoney: (fn) => setMoneyState((m) => (m ? fn(m) : m)),

    moveUnfinishedToTomorrow: () => {
      const items = itemsFor(core.events, core.dayOrder, todayISO).filter((i) => !i.done && i.repeat === "none");
      if (items.length === 0) return 0;
      const ids = new Set(items.map((i) => i.id));
      const tomorrow = shiftISO(todayISO, 1);
      mapEvents((e) => (ids.has(e.id) ? { ...e, date: tomorrow } : e));
      showToast(`Przeniesiono ${items.length} ${pl(items.length, "zadanie", "zadania", "zadań")} na jutro`, () =>
        mapEvents((e) => (ids.has(e.id) ? { ...e, date: todayISO } : e)),
      );
      return items.length;
    },

    replaceAll: (c, m) => {
      setCore(c);
      setMoneyState(m);
      setDetail(null);
    },
    resetAll: () => {
      const n = new Date();
      setCore(makeInitialCore(n));
      setMoneyState(makeInitialMoney(n));
      setDetail(null);
    },

    toast,
    showToast,
    dismissToast,
    filter,
    setFilter,
    detail,
    openDetail: (id, date) => setDetail({ id, date }),
    closeDetail: () => setDetail(null),
    addDate,
    openAddEvent: (date) => setAddDate(date ?? todayISO),
    closeAddEvent: () => setAddDate(null),
    focusRequest,
    requestFocus: (date, mode) => setFocusRequest((f) => ({ date, mode, seq: (f?.seq ?? 0) + 1 })),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
