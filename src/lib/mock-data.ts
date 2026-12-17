import { defaultDuration } from "./events";
import { SECTIONS } from "./sections";
import { toISODate } from "./money";
import type { Habit, Task } from "./types";

export const DEFAULT_CATEGORIES: import("./types").Category[] = [
  { id: "Konsultacja", name: "Konsultacja", color: "#86a275" },
  { id: "Jadłospis", name: "Jadłospis", color: "#c9a24a" },
  { id: "Administracja", name: "Administracja", color: "#8a928c" },
  { id: "Własne", name: "Własne", color: "#cf7f5c" },
];
export const DEFAULT_QUOTE = "Małe, regularne kroki budują trwałe nawyki — zaczynając od moich własnych.";
export const DEFAULT_PREFS: import("./types").Prefs = {
  defaultDuration: 60,
  theme: "system",
  tileTitles: ["Praca i dietetyka", "Nawyki i dla siebie", "Aktywność"],
  focusMinutes: 25,
  breakMinutes: 5,
  quote: DEFAULT_QUOTE,
  subtitles: {},
};

export const dailyIntention = DEFAULT_QUOTE;

export const initialTasks: Task[] = [
  { id: "t1", time: "08:30", title: "Przegląd dzienników żywieniowych podopiecznych", tag: "Administracja", done: true },
  { id: "t2", time: "09:30", title: "Konsultacja wstępna – Anna Kowalska", tag: "Konsultacja", done: true },
  { id: "t3", time: "11:00", title: "Kontrola postępów – Marek Nowak (4. tydzień)", tag: "Konsultacja", done: false },
  { id: "t4", time: "12:30", title: "Ułożenie jadłospisu 1800 kcal – Ewa Wiśniewska", tag: "Jadłospis", done: false },
  { id: "t5", time: "14:00", title: "Przygotowanie zaleceń po konsultacji (Anna K.)", tag: "Jadłospis", done: false },
  { id: "t6", time: "15:30", title: "Faktury i potwierdzenia wizyt na jutro", tag: "Administracja", done: false },
  { id: "t7", time: "17:30", title: "Spacer i kolacja bez telefonu", tag: "Własne", done: false },
];

export const initialHabits: Habit[] = [
  { id: "h1", title: "Woda 2,5 l", hint: "Butelka na biurku", group: "Dla siebie", done: true },
  { id: "h2", title: "Posiłek o stałej porze", hint: "Obiad ok. 13:30", group: "Dla siebie", done: true },
  { id: "h3", title: "Przerwa od ekranu / ruch", hint: "5 minut co godzinę", group: "Dla siebie", done: false },
  { id: "h4", title: "Sprawdzenie wiadomości od podopiecznych", hint: "Rano i po południu", group: "Praca", done: true },
];

export const initialNote =
  "Przypomnieć Markowi o wypełnieniu dziennika na weekend.\nZamówić nowe wagi z analizą składu ciała.";

// ---------- Zadania i przypomnienia ----------
export const initialReminders: import("./types").Reminder[] = [
  { id: "r1", text: "Odpisać Annie K. w sprawie suplementacji witaminy D", when: "Dziś", done: false },
  { id: "r2", text: "Wysłać jadłospis Ewie Wiśniewskiej", when: "Jutro", done: false },
  { id: "r3", text: "Zamówić nowe wagi z analizą składu ciała", when: "W tym tygodniu", done: false },
  { id: "r4", text: "Opłacić składkę za gabinet", when: "W tym tygodniu", done: true },
];
export const REMINDER_WHEN = ["Dziś", "Jutro", "W tym tygodniu"] as const;

// ---------- Kalendarz (tydzień pon–nd; dziś bierze zadania ze stanu) ----------
export const weekEvents: import("./types").CalendarEvent[] = [
  { id: "e1", dayIndex: 0, time: "09:00", title: "Konsultacja – Piotr Zieliński", tag: "Konsultacja" },
  { id: "e2", dayIndex: 0, time: "13:00", title: "Jadłospis – Karolina M.", tag: "Jadłospis" },
  { id: "e3", dayIndex: 1, time: "10:00", title: "Kontrola postępów – Julia B.", tag: "Konsultacja" },
  { id: "e4", dayIndex: 1, time: "15:00", title: "Rozliczenia miesięczne", tag: "Administracja" },
  { id: "e5", dayIndex: 2, time: "09:30", title: "Konsultacja wstępna – Anna Kowalska", tag: "Konsultacja" },
  { id: "e6", dayIndex: 2, time: "11:00", title: "Kontrola postępów – Marek Nowak", tag: "Konsultacja" },
  { id: "e7", dayIndex: 3, time: "09:00", title: "Webinar: dieta w insulinooporności", tag: "Własne" },
  { id: "e8", dayIndex: 3, time: "14:00", title: "Konsultacja – Tomasz W.", tag: "Konsultacja" },
  { id: "e9", dayIndex: 3, time: "16:00", title: "Przygotowanie jadłospisów na weekend", tag: "Jadłospis" },
  { id: "e10", dayIndex: 4, time: "10:30", title: "Konsultacja – Magdalena S.", tag: "Konsultacja" },
  { id: "e11", dayIndex: 4, time: "13:00", title: "Przegląd tygodnia i plan na kolejny", tag: "Administracja" },
  { id: "e12", dayIndex: 5, time: "09:00", title: "Joga i długi spacer", tag: "Własne" },
  { id: "e13", dayIndex: 6, time: "11:00", title: "Meal prep na nowy tydzień", tag: "Własne" },
];

// ---------- Ruch i regeneracja ----------
export const stepsGoal = 10000;
export const initialSteps = 7420;
export const weekSteps = [
  { day: "Pn", steps: 8900 }, { day: "Wt", steps: 11200 }, { day: "Śr", steps: 7420 },
  { day: "Cz", steps: 0 }, { day: "Pt", steps: 0 }, { day: "So", steps: 0 }, { day: "Nd", steps: 0 },
];
export const sleepData = {
  lastNight: "7 h 20 min",
  quality: 82,
  week: [
    { day: "Pn", hours: 6.8 }, { day: "Wt", hours: 7.5 }, { day: "Śr", hours: 7.3 },
    { day: "Cz", hours: 0 }, { day: "Pt", hours: 0 }, { day: "So", hours: 0 }, { day: "Nd", hours: 0 },
  ],
};
export const initialKcal = 1840;
export const kcalGoal = 2300;
export const initialWorkouts: import("./types").Workout[] = [
  { id: "w1", day: "Pon", time: "07:30", title: "Trening siłowy – góra ciała", minutes: 45, done: true },
  { id: "w2", day: "Śr", time: "18:00", title: "Szybki marsz + mobilizacja", minutes: 35, done: true },
  { id: "w3", day: "Pt", time: "07:30", title: "Trening siłowy – dół ciała", minutes: 50, done: false },
  { id: "w4", day: "Ndz", time: "10:00", title: "Joga regeneracyjna", minutes: 30, done: false },
];
export const recoveryTips = [
  "Wieczorem ogranicz ekran na 30 minut przed snem.",
  "Po treningu: białko + węglowodany w ciągu 2 godzin.",
  "Jeden dzień w tygodniu tylko lekki ruch.",
];

// ---------- Zakupy i wydatki ----------
import type { MoneyState } from "./types";

export const SHOPPING_CATEGORIES = ["Spożywcze", "Dom i chemia", "Zdrowie", "Inne"] as const;
export const EXPENSE_CATEGORIES = [
  "Zakupy spożywcze", "Dom i rachunki", "Transport", "Zdrowie i ruch", "Praca / Gabinet", "Rozrywka",
];
export const INCOME_CATEGORIES = ["Konsultacje", "Jadłospisy", "Wypłata", "Inne"];
export const QUICK_ITEMS = ["Jajka", "Owsianka", "Warzywa", "Pierś z kurczaka", "Kawa"];
export const DEFAULT_BUDGET = 4500;

export function makeInitialMoney(today: Date): MoneyState {
  const y = today.getFullYear();
  const m = today.getMonth();
  const day = (d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return {
    budget: DEFAULT_BUDGET,
    customCategories: { expense: [], income: [] },
    shopping: [
      { id: "s1", name: "Jajka", category: "Spożywcze", done: false },
      { id: "s2", name: "Pierś z kurczaka 600 g", category: "Spożywcze", done: false },
      { id: "s3", name: "Brokuły", category: "Spożywcze", done: true },
      { id: "s4", name: "Płyn do naczyń", category: "Dom i chemia", done: false },
      { id: "s5", name: "Witamina D3", category: "Zdrowie", done: false },
    ],
    transactions: [
      { id: "x1", type: "income", title: "Wypłata", amount: 3200, date: day(1), category: "Wypłata" },
      { id: "x2", type: "expense", title: "Czynsz i rachunki", amount: 1450, date: day(2), category: "Dom i rachunki" },
      { id: "x3", type: "income", title: "Konsultacja + jadłospis – Anna K.", amount: 350, date: day(3), category: "Konsultacje" },
      { id: "x4", type: "expense", title: "Zakupy Lidl", amount: 187.4, date: day(4), category: "Zakupy spożywcze" },
      { id: "x5", type: "income", title: "Konsultacja – Marek N.", amount: 200, date: day(5), category: "Konsultacje" },
      { id: "x6", type: "expense", title: "Bilet miesięczny", amount: 110, date: day(6), category: "Transport" },
      { id: "x7", type: "expense", title: "Karnet na siłownię", amount: 149, date: day(7), category: "Zdrowie i ruch" },
      { id: "x8", type: "income", title: "Jadłospis 1800 kcal – Ewa W.", amount: 250, date: day(8), category: "Jadłospisy" },
      { id: "x9", type: "expense", title: "Program do jadłospisów (abonament)", amount: 79, date: day(9), category: "Praca / Gabinet" },
      { id: "x10", type: "expense", title: "Kino", amount: 42, date: day(10), category: "Rozrywka" },
      { id: "x11", type: "expense", title: "Zakupy Biedronka", amount: 96.2, date: day(11), category: "Zakupy spożywcze" },
      { id: "x12", type: "income", title: "Konsultacja – Julia B.", amount: 180, date: day(12), category: "Konsultacje" },
    ],
  };
}

// ---------- Notatnik ----------
export const initialNoteColumns: import("./types").NoteColumn[] = [
  {
    id: "n1", title: "Pomysły i treści",
    notes: [
      { id: "n1a", text: "Post: 5 błędów przy liczeniu kalorii" },
      { id: "n1b", text: "Mini-poradnik: śniadania na wynos" },
    ],
  },
  {
    id: "n2", title: "Uwagi po konsultacjach",
    notes: [
      { id: "n2a", text: "Anna K. – skłonność do podjadania wieczorem, wrócić do tematu snu" },
      { id: "n2b", text: "Marek N. – świetne postępy, zwiększyć białko po treningu" },
    ],
  },
  {
    id: "n3", title: "Sprawy bieżące",
    notes: [
      { id: "n3a", text: "Odnowić certyfikat szkoleniowy" },
      { id: "n3b", text: "Nowe zdjęcia do strony gabinetu" },
    ],
  },
];

// ---------- Kalendarz: dodatkowe wpisy (przesunięcie w dniach względem dziś) ----------
const extraEvents: { offset: number; time: string; title: string; tag: import("./types").TaskTag }[] = [
  { offset: -340, time: "10:00", title: "Konsultacja – Anna Kowalska (start współpracy)", tag: "Konsultacja" },
  { offset: -312, time: "14:00", title: "Plan roku – cele gabinetu", tag: "Własne" },
  { offset: -285, time: "11:00", title: "Konsultacja – Marek N. (start współpracy)", tag: "Konsultacja" },
  { offset: -251, time: "13:30", title: "Jadłospis 1600 kcal – Karolina M.", tag: "Jadłospis" },
  { offset: -224, time: "09:30", title: "Kontrola postępów – Anna K. (8. tydzień)", tag: "Konsultacja" },
  { offset: -196, time: "15:00", title: "Rozliczenie półroczne", tag: "Administracja" },
  { offset: -170, time: "10:00", title: "Konferencja: dietetyka kliniczna", tag: "Własne" },
  { offset: -141, time: "12:00", title: "Konsultacja – Ewa W. (start współpracy)", tag: "Konsultacja" },
  { offset: -118, time: "16:00", title: "Warsztat: planowanie posiłków", tag: "Własne" },
  { offset: -95, time: "11:30", title: "Jadłospis wegetariański – Julia B.", tag: "Jadłospis" },
  { offset: -80, time: "10:30", title: "Kontrola postępów – Tomasz W.", tag: "Konsultacja" },
  { offset: -62, time: "10:00", title: "Konsultacja – Julia B. (start współpracy)", tag: "Konsultacja" },
  { offset: -48, time: "13:00", title: "Szkolenie: żywienie w sporcie", tag: "Własne" },
  { offset: -33, time: "11:30", title: "Kontrola postępów – Marek N. (2. tydzień)", tag: "Konsultacja" },
  { offset: -27, time: "15:00", title: "Rozliczenie kwartalne", tag: "Administracja" },
  { offset: -19, time: "09:00", title: "Konsultacja wstępna – Tomasz W.", tag: "Konsultacja" },
  { offset: -12, time: "14:30", title: "Jadłospis 2200 kcal – Tomasz W.", tag: "Jadłospis" },
  { offset: -6, time: "16:00", title: "Przegląd materiałów edukacyjnych", tag: "Własne" },
  { offset: -3, time: "10:00", title: "Konsultacja – Karolina M.", tag: "Konsultacja" },
  { offset: 2, time: "12:00", title: "Wysyłka jadłospisów do podopiecznych", tag: "Jadłospis" },
  { offset: 6, time: "10:30", title: "Spacer z rodziną", tag: "Własne" },
  { offset: 8, time: "09:30", title: "Konsultacja – Anna Kowalska (kontrola)", tag: "Konsultacja" },
  { offset: 8, time: "14:00", title: "Faktury za miesiąc", tag: "Administracja" },
  { offset: 11, time: "11:00", title: "Webinar: mikrobiom jelitowy", tag: "Własne" },
  { offset: 15, time: "10:00", title: "Kontrola postępów – Marek N. (6. tydzień)", tag: "Konsultacja" },
  { offset: 15, time: "13:00", title: "Jadłospis świąteczny – lekki", tag: "Jadłospis" },
  { offset: 19, time: "15:30", title: "Podsumowanie roku – cele na kolejny", tag: "Własne" },
  { offset: 24, time: "10:00", title: "Konsultacja – Ewa W.", tag: "Konsultacja" },
  { offset: 31, time: "09:00", title: "Konsultacja – Piotr Z.", tag: "Konsultacja" },
  { offset: 38, time: "12:30", title: "Ułożenie jadłospisów – nowy kwartał", tag: "Jadłospis" },
  { offset: 52, time: "10:00", title: "Konferencja dietetyczna", tag: "Własne" },
  { offset: 75, time: "11:00", title: "Kontrola postępów – Julia B.", tag: "Konsultacja" },
  { offset: 96, time: "14:00", title: "Odnowienie ubezpieczenia OC", tag: "Administracja" },
  { offset: 130, time: "09:30", title: "Konsultacja – Magdalena S. (kontrola)", tag: "Konsultacja" },
  { offset: 170, time: "18:00", title: "Urlop – wyjazd w góry", tag: "Własne" },
  { offset: 220, time: "10:00", title: "Szkolenie z dietoterapii", tag: "Własne" },
  { offset: 280, time: "13:00", title: "Konsultacja – Tomasz W. (kontrola)", tag: "Konsultacja" },
];

/** Bloki startowe kalendarza: bieżący tydzień (weekEvents) + dodatkowe wpisy. Dzisiejsze dni biorą zadania z widoku „Dziś". */
export function makeInitialCalendar(today: Date): import("./types").CalendarBlock[] {
  const y = today.getFullYear();
  const m = today.getMonth();
  const d = today.getDate();
  const idx = (today.getDay() + 6) % 7;
  const at = (off: number) => toISODate(new Date(y, m, d + off));
  const todayISO = at(0);
  return [
    ...weekEvents.map((e) => ({ id: `cw-${e.id}`, date: at(e.dayIndex - idx), time: e.time, title: e.title, tag: e.tag, done: e.dayIndex < idx })),
    ...extraEvents.map((e, i) => ({ id: `cx-${i}`, date: at(e.offset), time: e.time, title: e.title, tag: e.tag, done: e.offset < 0 })),
  ].filter((b) => b.date !== todayISO);
}

export function makeInitialActivity(): import("./types").Activity {
  return { steps: initialSteps, stepsGoal, kcal: initialKcal, kcalGoal, workouts: initialWorkouts };
}

// ---------- Stan główny (wydarzenia, nawyki, notatki) ----------
export function makeInitialCore(today: Date, blocks?: import("./types").CalendarBlock[]): import("./types").CoreState {
  const todayISO = toISODate(today);
  const y = today.getFullYear();
  const m = today.getMonth();
  const d = today.getDate();
  const monday = -((today.getDay() + 6) % 7);
  const at = (off: number) => toISODate(new Date(y, m, d + off));
  const ev = (o: {
    id: string; date: string; time: string; title: string; tag: import("./types").TaskTag;
    done?: boolean; repeat?: import("./types").Repeat;
  }): import("./types").PlannerEvent => ({
    id: o.id, date: o.date, time: o.time, title: o.title, tag: o.tag, duration: defaultDuration(o.tag),
    repeat: o.repeat ?? "none", done: o.done ?? false, doneDates: [], notes: "",
  });
  return {
    events: [
      ...initialTasks.map((t) => ev({ ...t, date: todayISO })),
      ...(blocks ?? makeInitialCalendar(today)).map((b) => ev(b)),
      ev({ id: "rw1", date: at(monday - 28), time: "08:30", title: "Przegląd tygodnia – dzienniki podopiecznych", tag: "Administracja", repeat: "weekly" }),
      ev({ id: "rb1", date: at(monday + 4 - 14), time: "15:00", title: "Faktury i rozliczenia", tag: "Administracja", repeat: "biweekly" }),
      ev({ id: "rw2", date: at(monday + 5 - 21), time: "10:00", title: "Zakupy na cały tydzień", tag: "Własne", repeat: "weekly" }),
    ],
    habits: initialHabits.map((h) => ({
      id: h.id, title: h.title, hint: h.hint, group: h.group, repeat: "daily" as const, start: todayISO,
      doneDates: h.done ? [todayISO] : [],
    })),
    dayNotes: { [todayISO]: initialNote },
    noteColumns: initialNoteColumns,
    dayOrder: {},
    categories: DEFAULT_CATEGORIES,
    prefs: DEFAULT_PREFS,
    navOrder: SECTIONS.map((x) => x.id),
    reminders: initialReminders,
    activity: makeInitialActivity(),
  };
}
