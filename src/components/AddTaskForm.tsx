"use client";

import { useState } from "react";
import { REPEAT_LABEL, REPEATS } from "@/lib/events";
import { usePlanner } from "@/lib/planner-store";
import { CategorySelect } from "./CategoryPicker";
import type { Repeat, TaskInput, TaskTag } from "@/lib/types";

export default function AddTaskForm({ onAdd }: { onAdd: (t: TaskInput) => void }) {
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("16:00");
  const { core } = usePlanner();
  const [tag, setTag] = useState<TaskTag>(() => core.categories.find((c) => c.id === "Własne")?.id ?? core.categories[0].id);
  const [repeat, setRepeat] = useState<Repeat>("none");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd({ title: trimmed, time, tag, repeat });
    setTitle("");
  }

  const field =
    "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

  return (
    <form onSubmit={submit} className="mt-5 grid gap-2 border-t border-ink/5 pt-5 sm:grid-cols-[1fr_auto_auto_auto_auto]">
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Nowe zadanie na dziś…"
        aria-label="Nazwa zadania"
        className={`${field} sm:min-w-0`}
      />
      <input type="time" value={time} onChange={(e) => setTime(e.target.value || "00:00")} aria-label="Godzina" className={field} />
      <CategorySelect value={tag} onChange={setTag} className={field} />
      <select value={repeat} onChange={(e) => setRepeat(e.target.value as Repeat)} aria-label="Powtarzalność" className={field}>
        {REPEATS.map((r) => (
          <option key={r} value={r}>
            {REPEAT_LABEL[r]}
          </option>
        ))}
      </select>
      <button
        type="submit"
        disabled={!title.trim()}
        className="rounded-xl bg-sage-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-600 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Dodaj
      </button>
    </form>
  );
}
