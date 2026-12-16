"use client";

import { useState } from "react";
import { HABIT_REPEAT_LABEL } from "@/lib/events";
import { usePlanner } from "@/lib/planner-store";
import type { Habit, HabitRepeat } from "@/lib/types";

const field = "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

export default function HabitAdd() {
  const { addHabit } = usePlanner();
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [group, setGroup] = useState<Habit["group"]>("Dla siebie");
  const [repeat, setRepeat] = useState<HabitRepeat>("daily");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    addHabit({ title: title.trim(), group, repeat });
    setTitle("");
    setAdding(false);
  }
  if (!adding)
    return (
      <button onClick={() => setAdding(true)} className="mt-3 text-sm text-sage-600 transition hover:text-sage-500">
        + Dodaj nawyk
      </button>
    );
  return (
    <form onSubmit={submit} className="mt-4 grid gap-2 border-t border-ink/5 pt-4">
      <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nowy nawyk…" aria-label="Nazwa nawyku" className={field} />
      <div className="grid grid-cols-2 gap-2">
        <select value={group} onChange={(e) => setGroup(e.target.value as Habit["group"])} aria-label="Grupa nawyku" className={field}>
          <option>Dla siebie</option>
          <option>Praca</option>
        </select>
        <select value={repeat} onChange={(e) => setRepeat(e.target.value as HabitRepeat)} aria-label="Powtarzalność nawyku" className={field}>
          {(Object.keys(HABIT_REPEAT_LABEL) as HabitRepeat[]).map((r) => (
            <option key={r} value={r}>{HABIT_REPEAT_LABEL[r]}</option>
          ))}
        </select>
      </div>
      <div className="flex gap-2">
        <button disabled={!title.trim()} className="flex-1 rounded-xl bg-sage-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-600 disabled:opacity-40">
          Dodaj nawyk
        </button>
        <button type="button" onClick={() => setAdding(false)} className="rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm text-ink-soft">
          Anuluj
        </button>
      </div>
    </form>
  );
}
