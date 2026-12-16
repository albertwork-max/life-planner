"use client";

import { useState } from "react";
import { formatPolishDate } from "@/lib/date";
import { PlannerProvider, usePlanner } from "@/lib/planner-store";
import { orderSections, SECTIONS, SETTINGS_SECTION, type SectionDef, type SectionId } from "@/lib/sections";
import AddEventModal from "./AddEventModal";
import EventDetailModal from "./EventDetailModal";
import QuickAdd from "./QuickAdd";
import Toast from "./Toast";
import TopBar from "./TopBar";
import CalendarView from "./views/CalendarView";
import MoneyView from "./views/MoneyView";
import SettingsView from "./views/SettingsView";
import MovementView from "./views/MovementView";
import NotesView from "./views/NotesView";
import TasksView from "./views/TasksView";
import TimerView from "./views/TimerView";
import TodayView from "./TodayView";

type ViewId = SectionId | "settings";

function Shell() {
  const p = usePlanner();
  const [view, setView] = useState<ViewId>("today");
  const { now, todayISO } = p;
  const sections = orderSections(p.core.navOrder);
  const allSections: SectionDef[] = [...SECTIONS, SETTINGS_SECTION];
  const date = formatPolishDate(now);

  const todayTasks = p.itemsOn(todayISO).map((i) => ({ id: i.id, time: i.time, title: i.title, tag: i.tag, done: i.done }));

  const screens: Record<ViewId, React.ReactNode> = {
    today: (
      <TodayView onOpenDay={(d) => { p.requestFocus(d, "day"); setView("calendar"); window.scrollTo({ top: 0 }); }} />
    ),
    tasks: (
      <TasksView
        tasks={todayTasks}
        onToggleTask={(id) => p.toggleItem(id, todayISO)}
        onAddTask={(t) => p.addEvent({ ...t, date: todayISO })}
      />
    ),
    calendar: <CalendarView />,
    timer: <TimerView />,
    movement: <MovementView />,
    money: <MoneyView now={now} />,
    notes: <NotesView />,
    settings: <SettingsView />,
  };

  return (
    <div className="lg:flex">
      {/* Menu boczne – desktop */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-ink/5 bg-cream-100/60 px-4 py-8 lg:flex">
        <p className="mb-8 px-3 font-serif text-2xl">Planer<span className="text-sage-500">.</span></p>
        <nav className="flex flex-1 flex-col gap-1" aria-label="Sekcje">
          {sections.map((n) => (
            <button
              key={n.id}
              onClick={() => setView(n.id as ViewId)}
              aria-current={view === n.id ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] transition ${
                view === n.id ? "bg-white text-ink shadow-card" : "text-ink-soft hover:bg-white/60"
              }`}
            >
              <span className={`w-5 text-center ${view === n.id ? "text-sage-500" : "text-ink-mute"}`}>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </nav>
        <button
          onClick={() => setView("settings")}
          aria-current={view === "settings" ? "page" : undefined}
          className={`mb-4 flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-[15px] font-medium transition ${
            view === "settings" ? "border-sage-500 bg-sage-500 text-white shadow-card" : "border-sage-200 bg-white text-sage-600 hover:bg-sage-50"
          }`}
        >
          <span className="w-5 text-center">⚙</span>
          Ustawienia
        </button>
        <p className="px-3 text-xs text-ink-mute">Dane testowe · prototyp</p>
      </aside>

      <main className="min-w-0 flex-1 px-4 pb-28 sm:px-6 lg:pb-12">
        <div className="mx-auto max-w-6xl">
          <TopBar view={view} onGoto={setView} />
          <div className="pt-6 sm:pt-8">
            {allSections.map((n) => (
              <section key={n.id} hidden={view !== n.id} aria-label={n.label} className="motion-safe:animate-section-in">
                {screens[n.id as ViewId]}
              </section>
            ))}
          </div>
        </div>
      </main>

      {/* Dolny pasek – telefon */}
      <nav
        aria-label="Sekcje"
        className="fixed inset-x-0 bottom-0 z-20 overflow-x-auto border-t border-ink/5 bg-cream/95 backdrop-blur lg:hidden"
      >
        <div className="flex min-w-max gap-1 px-2 py-2">
          {[...sections, SETTINGS_SECTION].map((n) => (
            <button
              key={n.id}
              onClick={() => {
                setView(n.id as ViewId);
                window.scrollTo({ top: 0 });
              }}
              aria-current={view === n.id ? "page" : undefined}
              className={`flex w-[4.5rem] flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] transition ${
                view === n.id ? "bg-sage-100 text-sage-600" : "text-ink-mute"
              }`}
            >
              <span className="text-lg leading-none">{n.icon}</span>
              {n.short ?? n.label}
            </button>
          ))}
        </div>
      </nav>

      <QuickAdd />
      <EventDetailModal />
      <AddEventModal />
      <Toast />
    </div>
  );
}

export default function PlannerApp() {
  return (
    <PlannerProvider>
      <Shell />
    </PlannerProvider>
  );
}
