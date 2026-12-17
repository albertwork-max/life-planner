"use client";

import { createId } from "@/lib/id";
import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { WEEKDAYS } from "@/lib/calendar";
import { usePlanner } from "@/lib/planner-store";
import type { Workout } from "@/lib/types";
import Card from "../Card";
import Check from "../Check";

const field = "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";
const iconBtn = "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-mute transition hover:bg-sage-100 hover:text-ink";
type Draft = { id?: string; title: string; day: string; time: string; minutes: string };
const EMPTY: Draft = { title: "", day: WEEKDAYS[0], time: "07:30", minutes: "45" };

const dayIdx = (d: string) => {
  const i = WEEKDAYS.indexOf(d === "Nd" ? "Ndz" : d);
  return i < 0 ? 99 : i;
};

export default function WorkoutsCard() {
  const p = usePlanner();
  const workouts = p.core.activity.workouts;
  const [draft, setDraft] = useState<Draft | null>(null);
  const sorted = [...workouts].sort((a, b) => dayIdx(a.day) - dayIdx(b.day) || (a.time ?? "").localeCompare(b.time ?? ""));
  const doneMin = workouts.filter((w) => w.done).reduce((s, w) => s + w.minutes, 0);
  const totalMin = workouts.reduce((s, w) => s + w.minutes, 0);
  const save = (list: Workout[]) => p.setActivity({ workouts: list });
  const minutes = Math.round(Number(draft?.minutes));
  const valid = !!draft && draft.title.trim() !== "" && minutes >= 1;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft || !valid) return;
    const w = { title: draft.title.trim(), day: draft.day, time: draft.time, minutes };
    if (draft.id) save(workouts.map((x) => (x.id === draft.id ? { ...x, ...w } : x)));
    else save([...workouts, { id: createId(), done: false, ...w }]);
    setDraft(null);
  }
  function remove(w: Workout) {
    const idx = workouts.findIndex((x) => x.id === w.id);
    save(workouts.filter((x) => x.id !== w.id));
    p.showToast("Usunięto trening", () =>
      p.setActivity({ workouts: (() => { const l = [...p.core.activity.workouts]; l.splice(Math.min(idx, l.length), 0, w); return l; })() }),
    );
    if (draft?.id === w.id) setDraft(null);
  }
  const days = draft && !WEEKDAYS.includes(draft.day) ? [...WEEKDAYS, draft.day] : WEEKDAYS;

  return (
    <Card
      title="Treningi"
      aside={<span className="text-sm text-ink-mute">{doneMin} z {totalMin} min w tym tygodniu</span>}
      className="md:col-span-2 xl:col-span-3"
    >
      {sorted.length === 0 && <p className="py-3 text-sm text-ink-mute">Brak zaplanowanych treningów.</p>}
      <ul className="-mx-2 space-y-1 xl:grid xl:grid-cols-2 xl:gap-x-4 xl:space-y-0">
        {sorted.map((w) => (
          <li key={w.id} className="flex items-center gap-1 rounded-xl pr-1 transition hover:bg-sage-50">
            <button onClick={() => save(workouts.map((x) => (x.id === w.id ? { ...x, done: !x.done } : x)))} aria-pressed={w.done} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2.5 text-left">
              <Check checked={w.done} />
              <span className="w-16 shrink-0 text-sm text-ink-mute">
                {w.day}
                {w.time && <span className="block text-xs tabular-nums">{w.time}</span>}
              </span>
              <span className={`min-w-0 flex-1 text-[15px] leading-snug ${w.done ? "text-ink-mute line-through" : ""}`}>{w.title}</span>
              <span className="shrink-0 text-xs text-ink-mute">{w.minutes} min</span>
            </button>
            <button onClick={() => setDraft({ id: w.id, title: w.title, day: w.day, time: w.time ?? "07:30", minutes: String(w.minutes) })} title="Edytuj trening" aria-label={`Edytuj trening: ${w.title}`} className={iconBtn}>
              <Pencil size={14} />
            </button>
            <button onClick={() => remove(w)} title="Usuń trening" aria-label={`Usuń trening: ${w.title}`} className={iconBtn}>
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
      {draft ? (
        <form onSubmit={submit} className="mt-4 grid gap-2 border-t border-ink/5 pt-4 sm:grid-cols-[1fr_auto_auto_auto]">
          <input autoFocus value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="Nazwa treningu…" aria-label="Nazwa treningu" className={`${field} sm:min-w-0`} />
          <select value={draft.day} onChange={(e) => setDraft({ ...draft, day: e.target.value })} aria-label="Dzień tygodnia" className={field}>
            {days.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <input type="time" value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value || "00:00" })} aria-label="Godzina treningu" className={field} />
          <span className="flex items-center gap-1.5">
            <input value={draft.minutes} onChange={(e) => setDraft({ ...draft, minutes: e.target.value.replace(/\D/g, "") })} inputMode="numeric" aria-label="Czas trwania (min)" className={`${field} w-20 text-right`} />
            <span className="text-sm text-ink-mute">min</span>
          </span>
          <div className="flex gap-2 sm:col-span-4">
            <button disabled={!valid} className="rounded-xl bg-sage-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-600 disabled:opacity-40">
              {draft.id ? "Zapisz zmiany" : "Dodaj trening"}
            </button>
            <button type="button" onClick={() => setDraft(null)} className="rounded-xl border border-ink/10 bg-white px-4 py-2 text-sm text-ink-soft">
              Anuluj
            </button>
          </div>
        </form>
      ) : (
        <button onClick={() => setDraft(EMPTY)} className="mt-3 text-sm text-sage-600 transition hover:text-sage-500">
          + Dodaj trening
        </button>
      )}
    </Card>
  );
}
