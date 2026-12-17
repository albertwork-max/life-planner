/** Identyfikator kategorii wydarzenia (dla kategorii domyślnych równy ich pierwotnej nazwie). */
export type TaskTag = string;

export interface Category {
  id: string;
  name: string;
  color: string; // hex, np. "#86a275"
}

export type Theme = "light" | "dark" | "system";

export interface Prefs {
  defaultDuration: number; // minuty
  theme: Theme;
  tileTitles: [string, string, string]; // tytuły kafelków ekranu Dziś
  focusMinutes: number; // timer: czas pracy
  breakMinutes: number; // timer: czas przerwy
  quote: string; // cytat na karcie powitania
  subtitles: Record<string, string>; // własne podtytuły zakładek (id sekcji → tekst)
}

/** Dane aktywności (testowe – przygotowane pod przyszłą integrację z Garmin). */
export interface Activity {
  steps: number;
  stepsGoal: number;
  kcal: number;
  kcalGoal: number;
  workouts: Workout[];
}

export interface Task {
  id: string;
  time: string; // "HH:MM"
  title: string;
  tag: TaskTag;
  done: boolean;
}

export interface Habit {
  id: string;
  title: string;
  hint: string;
  group: "Praca" | "Dla siebie";
  done: boolean;
}

export interface Reminder {
  id: string;
  text: string;
  when: string;
  done: boolean;
}

export interface CalendarEvent {
  id: string;
  dayIndex: number; // 0 = poniedziałek
  time: string;
  title: string;
  tag: TaskTag;
}

export interface Workout {
  id: string;
  day: string;
  time?: string; // "HH:MM"
  title: string;
  minutes: number;
  done: boolean;
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: string;
  done: boolean;
}

export interface Transaction {
  id: string;
  type: "expense" | "income";
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
  category: string;
}

/** Pełne, edytowalne listy kategorii (zastępują stałe domyślne + customCategories). */
export interface MoneyLists {
  expense: string[];
  income: string[];
  shopping: string[];
}

export interface MoneyState {
  budget: number;
  shopping: ShoppingItem[];
  transactions: Transaction[];
  customCategories: { expense: string[]; income: string[] };
  categoryColors?: Record<string, string>;
  lists?: MoneyLists;
}

export interface NoteColumn {
  id: string;
  title: string;
  hidden?: boolean;
  notes: { id: string; text: string }[];
}

export interface CalendarBlock {
  id: string;
  date: string; // YYYY-MM-DD
  time: string;
  title: string;
  tag: TaskTag;
  done: boolean;
}

// ---------- Jedno źródło prawdy: wydarzenia, nawyki, stan główny ----------
export type Repeat = "none" | "weekly" | "biweekly";
export type HabitRepeat = "daily" | Repeat;

export interface PlannerEvent {
  id: string;
  title: string;
  date: string; // data (dla cyklicznych: data pierwszego wystąpienia)
  time: string;
  duration: number; // minuty
  tag: TaskTag;
  repeat: Repeat;
  done: boolean; // dla jednorazowych
  doneDates: string[]; // dla cyklicznych: daty ukończonych wystąpień
  notes: string;
}

export interface HabitDef {
  id: string;
  title: string;
  hint: string;
  group: Habit["group"];
  repeat: HabitRepeat;
  start: string;
  doneDates: string[];
}

export interface CoreState {
  events: PlannerEvent[];
  habits: HabitDef[];
  dayNotes: Record<string, string>; // notatka dnia: data (YYYY-MM-DD) → tekst
  noteColumns: NoteColumn[];
  dayOrder: Record<string, string[]>;
  categories: Category[];
  prefs: Prefs;
  navOrder: string[];
  reminders: Reminder[];
  activity: Activity;
}

export interface TaskInput {
  title: string;
  time: string;
  tag: TaskTag;
  repeat: Repeat;
}
