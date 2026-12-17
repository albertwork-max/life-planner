"use client";

import { addDays, toMin, fmtHours, fmtWindow, freeWindows, iso, longDay, plannedMinutes, plural, startOfWeek, WEEKDAYS, type CalItem } from "@/lib/calendar";
import Card from "../Card";
import Agenda from "./Agenda";

export default function DayView({
  cursor,
  todayISO,
  itemsOn,
  allOn,
  filtered,
  onSelect,
  onToggle,
  onOpen,
  onReorder,
  onAdd,
}: {
  cursor: Date;
  todayISO: string;
  itemsOn: (d: Date) => CalItem[];
  allOn: (d: Date) => CalItem[];
  filtered: boolean;
  onSelect: (d: Date) => void;
  onToggle: (i: CalItem) => void;
  onOpen: (i: CalItem) => void;
  onReorder: (ids: string[]) => void;
  onAdd: (date: string) => void;
}) {
  const monday = startOfWeek(cursor);
  const cursorISO = iso(cursor);
  // Ściśle chronologicznie po godzinie rozpoczęcia (przy równych godzinach – według tytułu).
  const items = [...itemsOn(cursor)].sort((a, b) => toMin(a.time) - toMin(b.time) || a.title.localeCompare(b.title, "pl"));
  const all = allOn(cursor);
  const isToday = cursorISO === todayISO;
  // Licznik i okienka liczone z widocznych wydarzeń tego dnia (z filtrem) – bez wydarzeń nic się nie wyświetla.
  const planned = plannedMinutes(items);
  const free = freeWindows(items).slice(0, 3);

  return (
    <>
      <div className="mb-5 grid grid-cols-7 gap-1.5 sm:gap-3">
        {WEEKDAYS.map((d, i) => {
          const day = addDays(monday, i);
          const active = iso(day) === cursorISO;
          const isToday = iso(day) === todayISO;
          const count = itemsOn(day).length;
          return (
            <button
              key={d}
              onClick={() => onSelect(day)}
              aria-pressed={active}
              aria-current={isToday ? "date" : undefined}
              className={`rounded-2xl border px-1 py-3 text-center transition sm:py-4 ${
                active
                  ? "border-sage-500 bg-sage-500 text-white shadow-card"
                  : isToday
                    ? "border-sage-200 bg-sage-100 hover:bg-sage-200"
                    : "border-ink/5 bg-white/70 hover:bg-sage-50"
              }`}
            >
              <p className={`text-[11px] uppercase tracking-wider sm:text-xs ${active ? "text-white/80" : "text-ink-mute"}`}>{d}</p>
              <p className={`font-serif text-xl sm:text-2xl ${isToday && !active ? "text-sage-600" : ""}`}>{day.getDate()}</p>
              <p className={`text-[10px] font-medium uppercase leading-none tracking-wider ${isToday ? (active ? "text-white" : "text-sage-600") : "invisible"}`} aria-hidden>
                dziś
              </p>
              <div className="mt-1 flex justify-center gap-0.5">
                {Array.from({ length: Math.min(count, 4) }).map((_, k) => (
                  <span key={k} className={`h-1.5 w-1.5 rounded-full ${active ? "bg-white/90" : "bg-sage-400"}`} />
                ))}
              </div>
            </button>
          );
        })}
      </div>

      <Card
        title={isToday ? "Plan na dziś" : longDay(cursor).replace(/^./, (c) => c.toUpperCase())}
        aside={<span className="hidden text-sm text-ink-mute sm:inline">{plural(items.length)}</span>}
      >
        {items.length > 0 && (
          <p className="-mt-2 mb-4 text-xs leading-relaxed text-ink-mute">
            Zaplanowano {fmtHours(planned)}
            {free.length > 0 && <> · wolne okienka: {free.map(fmtWindow).join(", ")}</>}
          </p>
        )}
        <Agenda items={items} onToggle={onToggle} onOpen={onOpen} onAddEmpty={() => onAdd(cursorISO)} filtered={filtered && all.length > 0} />
      </Card>
    </>
  );
}
