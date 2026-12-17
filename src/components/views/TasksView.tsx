"use client";

import { createId } from "@/lib/id";
import { useState } from "react";
import { REMINDER_WHEN } from "@/lib/mock-data";
import { usePlanner } from "@/lib/planner-store";
import type { Task, TaskInput } from "@/lib/types";
import Card from "../Card";
import Check from "../Check";
import TaskList from "../TaskList";
import ViewHeader from "../ViewHeader";

export default function TasksView({
  tasks,
  onToggleTask,
  onAddTask,
}: {
  tasks: Task[];
  onToggleTask: (id: string) => void;
  onAddTask: (t: TaskInput) => void;
}) {
  const { filter, core, setReminders: saveReminders } = usePlanner();
  const reminders = core.reminders;
  const visible = filter === "all" ? tasks : tasks.filter((t) => t.tag === filter);
  const [text, setText] = useState("");
  const [when, setWhen] = useState<string>(REMINDER_WHEN[0]);

  const toggle = (id: string) => saveReminders((p) => p.map((r) => (r.id === id ? { ...r, done: !r.done } : r)));
  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    saveReminders((p) => [{ id: createId(), text: text.trim(), when, done: false }, ...p]);
    setText("");
  }
  const field =
    "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

  return (
    <>
      <ViewHeader id="tasks" title="Zadania i przypomnienia" subtitle="Co na dziś i o czym nie chcę zapomnieć." />
      <div className="grid gap-5 lg:grid-cols-2">
        <TaskList tasks={visible} onToggle={onToggleTask} onAdd={onAddTask} />
        <Card title="Przypomnienia" aside={<span className="text-sm text-ink-mute">{reminders.filter((r) => r.done).length}/{reminders.length}</span>}>
          <ul className="-mx-2 divide-y divide-ink/5">
            {reminders.map((r) => (
              <li key={r.id}>
                <button
                  onClick={() => toggle(r.id)}
                  aria-pressed={r.done}
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition hover:bg-sage-50"
                >
                  <Check checked={r.done} />
                  <span className={`flex-1 text-[15px] leading-snug ${r.done ? "text-ink-mute line-through" : ""}`}>{r.text}</span>
                  <span className="rounded-full bg-cream-100 px-2.5 py-0.5 text-xs text-ink-soft">{r.when}</span>
                </button>
              </li>
            ))}
          </ul>
          <form onSubmit={add} className="mt-5 grid gap-2 border-t border-ink/5 pt-5 sm:grid-cols-[1fr_auto_auto]">
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Nowe przypomnienie…" aria-label="Treść przypomnienia" className={field} />
            <select value={when} onChange={(e) => setWhen(e.target.value)} aria-label="Kiedy" className={field}>
              {REMINDER_WHEN.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
            <button disabled={!text.trim()} className="rounded-xl bg-sage-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-600 disabled:opacity-40">
              Dodaj
            </button>
          </form>
        </Card>
      </div>
    </>
  );
}
