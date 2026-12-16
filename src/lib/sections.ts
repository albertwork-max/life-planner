export interface SectionDef {
  id: string;
  label: string;
  short?: string;
  icon: string;
}

/** Sekcje aplikacji w kolejności domyślnej (Ustawienia są zawsze osobnym, przypiętym przyciskiem). */
export const SECTIONS = [
  { id: "today", label: "Dziś", icon: "☀" },
  { id: "tasks", label: "Zadania", icon: "✓" },
  { id: "calendar", label: "Kalendarz", icon: "▦" },
  { id: "timer", label: "Timer", icon: "◔" },
  { id: "movement", label: "Ruch", icon: "♡" },
  { id: "money", label: "Zakupy i wydatki", short: "Finanse", icon: "❀" },
  { id: "notes", label: "Notatnik", icon: "✎" },
] as const satisfies readonly SectionDef[];

export type SectionId = (typeof SECTIONS)[number]["id"];

export const SETTINGS_SECTION: SectionDef = { id: "settings", label: "Ustawienia", icon: "⚙" };

/** Układa sekcje według zapisanej kolejności; nieznane identyfikatory są pomijane, brakujące dopisywane na końcu. */
export function orderSections(order?: string[]): SectionDef[] {
  const out: SectionDef[] = [];
  for (const id of order ?? []) {
    const s = SECTIONS.find((x) => x.id === id);
    if (s && !out.includes(s)) out.push(s);
  }
  for (const s of SECTIONS) if (!out.includes(s)) out.push(s);
  return out;
}
