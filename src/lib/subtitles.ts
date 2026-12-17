/** Zakładki z edytowalnym podtytułem pod nagłówkiem (bez ekranu Dziś – tam jest cytat). */
export const SUBTITLE_FIELDS = [
  { id: "tasks", label: "Zadania i przypomnienia", fallback: "Co na dziś i o czym nie chcę zapomnieć." },
  { id: "calendar", label: "Kalendarz", fallback: "Konsultacje, jadłospisy i własne wydarzenia w jednym miejscu." },
  { id: "timer", label: "Timer skupienia", fallback: "Domyślnie: czasy pracy i przerwy z timera" },
  { id: "movement", label: "Ruch i regeneracja", fallback: "Energia dietetyka to też jego narzędzie pracy." },
  { id: "money", label: "Zakupy i wydatki", fallback: "Domyślnie: budżet i lista zakupów z nazwą miesiąca" },
  { id: "notes", label: "Notatnik", fallback: "Pomysły, uwagi i sprawy bieżące w jednym miejscu." },
  { id: "settings", label: "Ustawienia", fallback: "Kategorie wydarzeń, preferencje planera oraz kopia zapasowa danych." },
] as const;
