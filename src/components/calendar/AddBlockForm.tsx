"use client";

import { useState } from "react";
import { DURATIONS, durationLabel, REPEAT_LABEL, REPEATS } from "@/lib/events";
import { usePlanner } from "@/lib/planner-store";
import { CategoryPicker } from "../CategoryPicker";
import type { Repeat, TaskTag } from "@/lib/types";

export interface NewBlock {
  title: string;
  date: string;
  time: string;
  tag: TaskTag;
  repeat: Repeat;
  duration: number;
  notes: string;
}

const field =
  "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

export default function AddBlockForm({
  defaultDate,
  onSubmit,
  onCancel,
}: {
  defaultDate: string;
  onSubmit: (b: NewBlock) => void;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState("12:00");
  const { core } = usePlanner();
  const [tag, setTag] = useState<TaskTag>(() => core.categories.find((c) => c.id === "Konsultacja")?.id ?? core.categories[0].id);
  const [notes, setNotes] = useState("");
  const [repeat, setRepeat] = useState<Repeat>("none");
  const [duration, setDuration] = useState(core.prefs.defaultDuration);
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return setError("Wpisz tytuł wydarzenia.");
    if (!date) return setError("Wybierz datę.");
    if (!time) return setError("Wybierz godzinę.");
    onSubmit({ title: title.trim(), date, time, tag, repeat, duration, notes: notes.trim() });
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-2 gap-2">
      <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tytuł wydarzenia…" aria-label="Tytuł wydarzenia" className={`${field} col-span-2`} />
      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Data wydarzenia" className={field} />
      <input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Godzina wydarzenia" className={field} />
      <div className="col-span-2">
        <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-ink-mute">Kategoria</span>
        <CategoryPicker value={tag} onChange={setTag} />
      </div>
      <select value={duration} onChange={(e) => setDuration(Number(e.target.value))} aria-label="Czas trwania" className={field}>
        {DURATIONS.map((d) => (
          <option key={d} value={d}>
            {durationLabel(d)}
          </option>
        ))}
      </select>
      <select value={repeat} onChange={(e) => setRepeat(e.target.value as Repeat)} aria-label="Powtarzalność" className={field}>
        {REPEATS.map((r) => (
          <option key={r} value={r}>
            {REPEAT_LABEL[r]}
          </option>
        ))}
      </select>
      <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder="Opis / notatki (opcjonalnie)…" aria-label="Opis / notatki" className={`${field} col-span-2 resize-none leading-relaxed`} />
      {error && (
        <p role="alert" className="col-span-2 text-sm text-clay-500">
          {error}
        </p>
      )}
      <div className="col-span-2 mt-1 flex gap-2">
        <button className="flex-1 rounded-xl bg-sage-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sage-600">Dodaj wydarzenie</button>
        <button type="button" onClick={onCancel} className="rounded-xl border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink-soft">
          Anuluj
        </button>
      </div>
    </form>
  );
}
