"use client";

import { useState } from "react";
import { HABIT_REPEAT_LABEL } from "@/lib/events";
import type { Habit, HabitRepeat } from "@/lib/types";
import Modal from "../Modal";

const field = "w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

export interface EntryValues {
  title: string;
  time: string;
  note: string;
  group: Habit["group"];
  repeat: HabitRepeat;
}

/** Lekki modal dodawania/edycji wpisu: zadanie zawodowe (tytuł, godzina, opis) albo nawyk (tytuł, grupa, opis). */
export default function EntryModal({
  kind,
  heading,
  initial,
  canRepeat = false,
  onSave,
  onClose,
}: {
  kind: "work" | "habit";
  heading: string;
  initial?: Partial<EntryValues>;
  canRepeat?: boolean;
  onSave: (v: EntryValues) => void;
  onClose: () => void;
}) {
  const [v, setV] = useState<EntryValues>({ title: "", time: "09:00", note: "", group: "Dla siebie", repeat: "daily", ...initial });
  const set = <K extends keyof EntryValues>(k: K, val: EntryValues[K]) => setV((s) => ({ ...s, [k]: val }));
  const label = "mb-1 block text-xs font-medium uppercase tracking-wider text-ink-mute";

  return (
    <Modal title={heading} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (v.title.trim()) onSave({ ...v, title: v.title.trim(), note: v.note.trim() });
        }}
        className="space-y-3"
      >
        <label className="block">
          <span className={label}>Tytuł</span>
          <input autoFocus value={v.title} onChange={(e) => set("title", e.target.value)} aria-label="Tytuł" className={field} />
        </label>
        {kind === "work" ? (
          <label className="block">
            <span className={label}>Godzina</span>
            <input type="time" value={v.time} onChange={(e) => set("time", e.target.value || "00:00")} aria-label="Godzina" className={field} />
          </label>
        ) : (
          <div className={`grid gap-3 ${canRepeat ? "grid-cols-2" : ""}`}>
            <label className="block">
              <span className={label}>Grupa</span>
              <select value={v.group} onChange={(e) => set("group", e.target.value as Habit["group"])} aria-label="Grupa nawyku" className={field}>
                <option>Dla siebie</option>
                <option>Praca</option>
              </select>
            </label>
            {canRepeat && (
              <label className="block">
                <span className={label}>Powtarzalność</span>
                <select value={v.repeat} onChange={(e) => set("repeat", e.target.value as HabitRepeat)} aria-label="Powtarzalność nawyku" className={field}>
                  {(Object.keys(HABIT_REPEAT_LABEL) as HabitRepeat[]).map((r) => (
                    <option key={r} value={r}>{HABIT_REPEAT_LABEL[r]}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}
        <label className="block">
          <span className={label}>Opis</span>
          <textarea value={v.note} onChange={(e) => set("note", e.target.value)} rows={2} aria-label="Opis" className={`${field} resize-none`} />
        </label>
        <div className="flex gap-2 pt-1">
          <button disabled={!v.title.trim()} className="flex-1 rounded-xl bg-sage-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-600 disabled:opacity-40">
            Zapisz
          </button>
          <button type="button" onClick={onClose} className="rounded-xl border border-ink/10 bg-white px-4 py-2 text-sm text-ink-soft">
            Anuluj
          </button>
        </div>
      </form>
    </Modal>
  );
}
