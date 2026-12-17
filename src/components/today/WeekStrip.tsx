"use client";

import { addDays, iso, startOfWeek, WEEKDAYS } from "@/lib/calendar";
import { usePlanner } from "@/lib/planner-store";

export default function WeekStrip({ selected, onSelect }: { selected: string; onSelect: (date: string) => void }) {
  const { now, todayISO, itemsOn } = usePlanner();
  const start = startOfWeek(now);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return (
    <nav aria-label="Bieżący tydzień" className="-mx-1 overflow-x-auto px-1 py-1">
      <ul className="grid min-w-[21rem] grid-cols-7 gap-2 sm:gap-3">
        {days.map((d, i) => {
          const date = iso(d);
          const items = itemsOn(date);
          const active = date === selected;
          const isToday = date === todayISO;
          return (
            <li key={date}>
              <button
                onClick={() => onSelect(date)}
                aria-pressed={active}
                aria-current={isToday ? "date" : undefined}
                aria-label={`${WEEKDAYS[i]} ${d.getDate()}, zaplanowane: ${items.length}`}
                className={`flex w-full flex-col items-center gap-1 rounded-2xl border px-1 py-3 transition ${
                  active
                    ? "border-sage-500 bg-sage-500 text-white shadow-card"
                    : isToday
                      ? "border-sage-200 bg-sage-100 hover:bg-sage-200"
                      : "border-ink/5 bg-white/70 hover:bg-sage-50"
                }`}
              >
                <span className={`text-xs ${active ? "text-white/80" : "text-ink-mute"}`}>{WEEKDAYS[i]}</span>
                <span className={`font-serif text-xl leading-none ${isToday && !active ? "text-sage-600" : ""}`}>{d.getDate()}</span>
                <span className={`text-[10px] font-medium uppercase leading-none tracking-wider ${isToday ? (active ? "text-white" : "text-sage-600") : "invisible"}`} aria-hidden>
                  dziś
                </span>
                <span className="flex h-2 items-center gap-0.5" aria-hidden>
                  {items.slice(0, 3).map((it) => (
                    <span key={it.id} className={`h-1.5 w-1.5 rounded-full ${active ? "bg-white/90" : it.done ? "bg-ink/20" : "bg-sage-400"}`} />
                  ))}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
