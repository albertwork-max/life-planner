"use client";

import { useState } from "react";
import { tint } from "@/lib/categories";
import { usePlanner } from "@/lib/planner-store";
import { addDays, fmtHours, fmtWindow, freeWindows, iso, plannedMinutes, plural, startOfWeek, WEEKDAYS, type CalItem } from "@/lib/calendar";
import EmptyState from "./EmptyState";

export default function WeekView({
  cursor,
  todayISO,
  itemsOn,
  onOpenDay,
  onOpen,
  onMove,
  onAdd,
}: {
  cursor: Date;
  todayISO: string;
  itemsOn: (d: Date) => CalItem[];
  onOpenDay: (d: Date) => void;
  onOpen: (i: CalItem) => void;
  onMove: (id: string, from: string, to: string) => void;
  onAdd: (date: string) => void;
}) {
  const { category } = usePlanner();
  const monday = startOfWeek(cursor);
  const days = WEEKDAYS.map((_, i) => addDays(monday, i));
  const [drag, setDrag] = useState<{ id: string; from: string } | null>(null);
  const [over, setOver] = useState<string | null>(null);

  // Liczniki opierają się wyłącznie na wydarzeniach widocznych w danym dniu (z uwzględnieniem filtra).
  const minutes = days.map((d) => plannedMinutes(itemsOn(d)));
  const total = minutes.reduce((s, m) => s + m, 0);
  const quietest = minutes.indexOf(Math.min(...minutes));
  const dayName = (d: Date) => new Intl.DateTimeFormat("pl-PL", { weekday: "long" }).format(d);

  return (
    <>
      <p className="mb-3 text-sm text-ink-mute">
        {total > 0 ? (
          <>
            Zaplanowano {fmtHours(total)} w tym tygodniu · najwięcej wolnego: {dayName(days[quietest])}
          </>
        ) : (
          <>Brak zaplanowanych wydarzeń w tym tygodniu</>
        )}
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {days.map((day, i) => {
          const dISO = iso(day);
          const items = itemsOn(day);
          const today = dISO === todayISO;
          const target = drag !== null && over === dISO;
          const longest = freeWindows(items).sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0];
          return (
            <section
              key={dISO}
              aria-label={`${WEEKDAYS[i]} ${day.getDate()}`}
              onDragOver={(e) => {
                if (!drag) return;
                e.preventDefault();
                if (over !== dISO) setOver(dISO);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (drag && drag.from !== dISO) onMove(drag.id, drag.from, dISO);
                setDrag(null);
                setOver(null);
              }}
              className={`min-w-0 rounded-2xl border p-3 shadow-card transition ${
                target ? "border-sage-400 bg-sage-100 ring-2 ring-sage-300" : today ? "border-sage-300 bg-sage-50" : "border-ink/5 bg-white/70"
              }`}
            >
              <button onClick={() => onOpenDay(day)} aria-label={`Otwórz dzień ${day.getDate()}`} className="mb-3 flex w-full flex-wrap items-baseline justify-between gap-1 text-left">
                <span>
                  <span className="mr-1.5 text-xs uppercase tracking-wider text-ink-mute">{WEEKDAYS[i]}</span>
                  <span className={`font-serif text-2xl ${today ? "text-sage-600" : ""}`}>{day.getDate()}</span>
                </span>
                <span className="whitespace-nowrap rounded-full bg-cream-100 px-2 py-0.5 text-[11px] text-ink-soft">{plural(items.length)}</span>
              </button>
              {items.length === 0 ? (
                <EmptyState compact text="Brak wydarzeń" onAdd={() => onAdd(dISO)} />
              ) : (
                <ul className="space-y-1.5">
                  {items.map((e) => (
                    <li
                      key={e.id}
                      draggable
                      onDragStart={(ev) => {
                        ev.dataTransfer.effectAllowed = "move";
                        ev.dataTransfer.setData("text/plain", e.id);
                        setDrag({ id: e.id, from: dISO });
                      }}
                      onDragEnd={() => {
                        setDrag(null);
                        setOver(null);
                      }}
                      className={drag?.id === e.id ? "opacity-40" : ""}
                    >
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => onOpen(e)}
                        onKeyDown={(k) => {
                          if (k.key === "Enter" || k.key === " ") {
                            k.preventDefault();
                            onOpen(e);
                          }
                        }}
                        style={e.done ? undefined : { borderLeftColor: category(e.tag).color, backgroundColor: tint(category(e.tag).color, 0.16) }}
                        className={`cursor-grab break-words rounded-lg border-l-4 px-2 py-1.5 text-xs leading-snug transition active:cursor-grabbing ${
                          e.done ? "border-ink/20 bg-cream-100 text-ink-soft line-through" : "hover:brightness-95"
                        }`}
                      >
                        <span className="block tabular-nums text-ink-mute">
                          {e.time}
                          {e.repeat !== "none" && <span className="ml-1">↻</span>}
                        </span>
                        {e.title}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {items.length > 0 && (
                <p className="mt-3 text-[11px] leading-snug text-ink-mute">
                  {fmtHours(minutes[i])} zaplanowane
                  {longest && <> · wolne {fmtWindow(longest)}</>}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
