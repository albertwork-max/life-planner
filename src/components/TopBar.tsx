"use client";

import { useEffect, useRef, useState } from "react";
import { nextOccurrence } from "@/lib/events";
import { parseISO } from "@/lib/calendar";
import { darken, tint } from "@/lib/categories";
import { usePlanner } from "@/lib/planner-store";

const fold = (s: string) => s.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[̀-ͯ]/g, "");
const fmtDay = (iso: string) => new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "short" }).format(parseISO(iso));

export default function TopBar({ view, onGoto }: { view: string; onGoto: (v: "notes" | "today" | "settings") => void }) {
  const p = usePlanner();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
        input.current?.select();
        setOpen(true);
      }
    };
    const click = (e: MouseEvent) => {
      if (box.current && !box.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("mousedown", click);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("mousedown", click);
    };
  }, []);

  const showFilters = view === "today" || view === "tasks" || view === "calendar";
  const query = fold(q.trim());
  const events = query
    ? p.core.events
        .filter((e) => (p.filter === "all" || e.tag === p.filter) && (fold(e.title).includes(query) || fold(e.notes).includes(query)))
        .slice(0, 8)
    : [];
  const notes = query
    ? p.core.noteColumns.flatMap((c) => c.notes.filter((n) => fold(n.text).includes(query)).map((n) => ({ id: n.id, where: c.title, text: n.text }))).slice(0, 6)
    : [];
  const dayNoteText = query ? Object.values(p.core.dayNotes).find((n) => fold(n).includes(query)) : undefined;
  const dayNoteHit = !!dayNoteText;
  const empty = query && events.length === 0 && notes.length === 0 && !dayNoteHit;
  const close = () => {
    setOpen(false);
    setQ("");
    input.current?.blur();
  };
  const row = "flex w-full flex-col gap-0.5 rounded-xl px-3 py-2 text-left transition hover:bg-sage-50";

  return (
    <div className="sticky top-0 z-20 -mx-4 border-b border-ink/5 bg-cream/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="flex items-center gap-2 lg:w-96">
        <div ref={box} className="relative min-w-0 flex-1">
          <input
            ref={input}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => e.key === "Escape" && close()}
            placeholder="Szukaj: zadania, wydarzenia, notatki…"
            aria-label="Szukaj"
            className="w-full rounded-xl border border-ink/10 bg-white py-2 pl-3 pr-16 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200"
          />
          <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-ink/10 bg-cream-100 px-1.5 py-0.5 text-[11px] text-ink-mute sm:block">
            ⌘K
          </kbd>
          {open && query && (
            <div role="listbox" aria-label="Wyniki wyszukiwania" className="absolute left-0 right-0 top-full z-30 mt-2 max-h-[60vh] overflow-y-auto rounded-2xl border border-ink/10 bg-white p-2 shadow-card">
              {events.length > 0 && <p className="px-3 pb-1 pt-1 text-xs font-medium uppercase tracking-wider text-sage-500">Wydarzenia i zadania</p>}
              {events.map((e) => {
                const d = nextOccurrence(e, p.todayISO);
                return (
                  <button
                    key={e.id}
                    role="option"
                    aria-selected={false}
                    onClick={() => {
                      p.openDetail(e.id, d);
                      close();
                    }}
                    className={row}
                  >
                    <span className="text-sm">{e.title}</span>
                    <span className="text-xs text-ink-mute">
                      {fmtDay(d)} · {e.time} · {p.category(e.tag).name}
                      {e.repeat !== "none" && " · ↻"}
                      {e.notes && fold(e.notes).includes(query) && " · w notatkach"}
                    </span>
                  </button>
                );
              })}
              {(notes.length > 0 || dayNoteHit) && <p className="px-3 pb-1 pt-2 text-xs font-medium uppercase tracking-wider text-sage-500">Notatki</p>}
              {dayNoteHit && (
                <button
                  onClick={() => {
                    onGoto("today");
                    close();
                  }}
                  className={row}
                >
                  <span className="text-sm">Notatnik dnia</span>
                  <span className="line-clamp-1 text-xs text-ink-mute">{dayNoteText}</span>
                </button>
              )}
              {notes.map((n) => (
                <button
                  key={n.id}
                  onClick={() => {
                    onGoto("notes");
                    close();
                  }}
                  className={row}
                >
                  <span className="text-sm">{n.text}</span>
                  <span className="text-xs text-ink-mute">{n.where}</span>
                </button>
              ))}
              {empty && <p className="px-3 py-4 text-center text-sm text-ink-mute">Brak wyników dla „{q.trim()}”.</p>}
            </div>
          )}
        </div>
        <button
          onClick={() => onGoto("settings")}
          aria-label="Ustawienia"
          title="Ustawienia"
          className="shrink-0 rounded-xl border border-sage-200 bg-white px-3 py-2 text-sm text-sage-600 transition hover:bg-sage-50 lg:hidden"
        >
          ⚙
        </button>
        </div>
        {showFilters && (
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 sm:mx-0 sm:px-0" role="group" aria-label="Filtr kategorii">
          <button
            onClick={() => p.setFilter("all")}
            aria-pressed={p.filter === "all"}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm transition ${
              p.filter === "all" ? "border-sage-500 bg-sage-500 text-white" : "border-ink/10 bg-white text-ink-soft hover:bg-sage-50"
            }`}
          >
            Wszystkie
          </button>
          {p.core.categories.map((c) => {
            const on = p.filter === c.id;
            return (
              <button
                key={c.id}
                onClick={() => p.setFilter(c.id)}
                aria-pressed={on}
                style={on ? { backgroundColor: tint(c.color, 0.24), borderColor: c.color, color: darken(c.color, 0.55) } : undefined}
                className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition ${on ? "font-medium" : "border-ink/10 bg-white text-ink-soft hover:bg-sage-50"}`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                {c.name}
              </button>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
}
