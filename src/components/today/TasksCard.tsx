"use client";

import { useState } from "react";
import { usePlanner } from "@/lib/planner-store";
import type { Task } from "@/lib/types";
import Card from "../Card";
import { CategorySelect } from "../CategoryPicker";
import Check from "../Check";
import TaskItem from "../TaskItem";

const field = "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

/** Zadania na dziś + przypomnienia „na dziś”, szybkie dodawanie zadania i zamknięcie dnia. */
export default function TasksCard({ tasks, onCloseDay }: { tasks: Task[]; onCloseDay: () => void }) {
  const p = usePlanner();
  const visible = p.filter === "all" ? tasks : tasks.filter((t) => t.tag === p.filter);
  const reminders = p.core.reminders.filter((r) => r.when === "Dziś");
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("16:00");
  const [tag, setTag] = useState(() => p.core.categories.find((c) => c.id === "Własne")?.id ?? p.core.categories[0].id);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    p.addEvent({ title: t, date: p.todayISO, time, tag, repeat: "none" });
    setTitle("");
  }
  const toggleReminder = (id: string) => p.setReminders((r) => r.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));

  return (
    <Card
      title="Zadania i przypomnienia"
      aside={<span className="text-sm text-ink-mute">{visible.filter((t) => t.done).length}/{visible.length}</span>}
      className="rounded-3xl"
    >
      {visible.length === 0 ? (
        <p className="py-4 text-center text-sm text-ink-mute">Brak zadań na dziś.</p>
      ) : (
        <ul className="-mx-2 divide-y divide-ink/5">
          {visible.map((t) => (
            <TaskItem key={t.id} task={t} onToggle={(id) => p.toggleItem(id, p.todayISO)} onOpen={(id) => p.openDetail(id, p.todayISO)} />
          ))}
        </ul>
      )}
      {reminders.length > 0 && (
        <div className="mt-3 border-t border-ink/5 pt-3">
          <p className="mb-1 text-xs font-medium uppercase tracking-wider text-ink-mute">Przypomnienia</p>
          <ul className="-mx-2">
            {reminders.map((r) => (
              <li key={r.id}>
                <button onClick={() => toggleReminder(r.id)} aria-pressed={r.done} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-sage-50">
                  <Check checked={r.done} />
                  <span className={`flex-1 text-sm leading-snug ${r.done ? "text-ink-mute line-through" : ""}`}>{r.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <form onSubmit={submit} className="mt-4 flex flex-wrap gap-2 border-t border-ink/5 pt-4">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nowe zadanie na dziś…" aria-label="Nazwa zadania" className={`${field} min-w-0 flex-1 basis-40`} />
        <input type="time" value={time} onChange={(e) => setTime(e.target.value || "00:00")} aria-label="Godzina" className={field} />
        <CategorySelect value={tag} onChange={setTag} className={`${field} min-w-0`} />
        <button disabled={!title.trim()} className="rounded-xl bg-sage-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-600 disabled:cursor-not-allowed disabled:opacity-40">
          Dodaj
        </button>
      </form>
      <button onClick={onCloseDay} className="mt-4 w-full rounded-xl border border-sage-200 bg-white px-4 py-2.5 text-sm font-medium text-sage-600 transition hover:bg-sage-50">
        Zamknij dzień
      </button>
    </Card>
  );
}
