"use client";

import { useEffect, useState } from "react";
import { iso, parseISO, periodTitle, shiftPeriod, type CalItem, type CalMode } from "@/lib/calendar";
import { usePlanner } from "@/lib/planner-store";
import DayView from "../calendar/DayView";
import MonthView from "../calendar/MonthView";
import WeekView from "../calendar/WeekView";
import YearView from "../calendar/YearView";
import ViewHeader from "../ViewHeader";

const MODES: [CalMode, string][] = [["day", "Dzień"], ["week", "Tydzień"], ["month", "Miesiąc"], ["year", "Rok"]];

export default function CalendarView() {
  const p = usePlanner();
  const { now, todayISO } = p;
  const [mode, setMode] = useState<CalMode>("day");
  const [cursor, setCursor] = useState<Date>(now);

  // Po dodaniu wydarzenia kalendarz przeskakuje do jego daty.
  useEffect(() => {
    if (!p.focusRequest) return;
    setCursor(parseISO(p.focusRequest.date));
    if (p.focusRequest.mode === "day") setMode("day");
  }, [p.focusRequest]);

  const allOn = (d: Date) => p.itemsOn(iso(d));
  const itemsOn = (d: Date) => allOn(d).filter((i) => p.filter === "all" || i.tag === p.filter);
  const toggle = (i: CalItem) => p.toggleItem(i.id, i.date);
  const open = (i: CalItem) => p.openDetail(i.id, i.date);
  const openDay = (d: Date) => {
    setCursor(d);
    setMode("day");
  };
  const openMonth = (m: number) => {
    setCursor(now.getFullYear() === cursor.getFullYear() && now.getMonth() === m ? now : new Date(cursor.getFullYear(), m, 1));
    setMode("month");
  };
  const nav = "rounded-xl border border-ink/10 bg-white px-3 py-1.5 text-sm text-ink-soft transition hover:bg-sage-50";
  const filtered = p.filter !== "all";

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-4">
        <ViewHeader id="calendar" title="Kalendarz" subtitle="Konsultacje, jadłospisy i własne wydarzenia w jednym miejscu." />
        <button
          onClick={() => p.openAddEvent(iso(cursor))}
          className="mb-6 rounded-xl bg-sage-500 px-4 py-2.5 text-sm font-medium text-white shadow-card transition hover:bg-sage-600"
        >
          + Dodaj wydarzenie
        </button>
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-3">
        <div className="flex items-center gap-1.5">
          <button onClick={() => setCursor(shiftPeriod(mode, cursor, -1))} aria-label="Poprzedni okres" className={`${nav} px-3.5`}>
            ‹
          </button>
          <button onClick={() => setCursor(now)} className={nav}>
            Dziś
          </button>
          <button onClick={() => setCursor(shiftPeriod(mode, cursor, 1))} aria-label="Następny okres" className={`${nav} px-3.5`}>
            ›
          </button>
        </div>
        <h2 className="order-last basis-full font-serif text-2xl sm:order-none sm:basis-auto sm:flex-1" aria-live="polite">
          {periodTitle(mode, cursor)}
        </h2>
        <div className="ml-auto inline-flex rounded-full bg-cream-100 p-1" role="group" aria-label="Widok kalendarza">
          {MODES.map(([k, label]) => (
            <button
              key={k}
              onClick={() => setMode(k)}
              aria-pressed={mode === k}
              className={`rounded-full px-3 py-1.5 text-sm transition sm:px-4 ${mode === k ? "bg-white shadow-card" : "text-ink-soft"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {mode === "day" && (
        <DayView
          cursor={cursor}
          todayISO={todayISO}
          itemsOn={itemsOn}
          allOn={allOn}
          filtered={filtered}
          onSelect={setCursor}
          onToggle={toggle}
          onOpen={open}
          onReorder={(ids) => p.reorderDay(iso(cursor), ids)}
          onAdd={p.openAddEvent}
        />
      )}
      {mode === "week" && (
        <WeekView cursor={cursor} todayISO={todayISO} itemsOn={itemsOn} onOpenDay={openDay} onOpen={open} onMove={p.moveEvent} onAdd={p.openAddEvent} />
      )}
      {mode === "month" && (
        <MonthView
          cursor={cursor}
          todayISO={todayISO}
          itemsOn={itemsOn}
          filtered={filtered}
          onSelect={setCursor}
          onToggle={toggle}
          onOpen={open}
          onOpenDay={openDay}
          onAdd={p.openAddEvent}
        />
      )}
      {mode === "year" && <YearView cursor={cursor} today={now} itemsOn={itemsOn} onOpenMonth={openMonth} />}
    </>
  );
}
