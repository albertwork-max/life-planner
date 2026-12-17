"use client";

import { useState } from "react";
import { usePlanner } from "@/lib/planner-store";
import Tile from "./Tile";

const field = "w-full rounded-xl border border-ink/10 bg-white px-3 py-1.5 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";
const pct = (v: number, goal: number) => (goal > 0 ? Math.min(100, Math.round((v / goal) * 100)) : 0);

export const activityPercent = (a: { steps: number; stepsGoal: number }) => pct(a.steps, a.stepsGoal);

export default function ActivityTile({ title, isToday = true }: { title: string; isToday?: boolean }) {
  const { core, setActivity } = usePlanner();
  const a = core.activity;
  const [editing, setEditing] = useState(false);
  const num = (v: string) => Math.max(0, Math.round(Number(v.replace(/\s/g, "").replace(",", ".")) || 0));
  const fmt = (n: number) => n.toLocaleString("pl-PL");

  return (
    <Tile title={title} icon="♡" percent={activityPercent(a)}>
      {editing ? (
        <div className="grid grid-cols-2 gap-2">
          {([
            ["steps", "Kroki"],
            ["stepsGoal", "Cel kroków"],
            ["kcal", "Spalone kcal"],
            ["kcalGoal", "Cel kcal"],
          ] as const).map(([k, label]) => (
            <label key={k} className="text-xs text-ink-mute">
              {label}
              <input
                key={a[k]}
                defaultValue={a[k]}
                inputMode="numeric"
                aria-label={label}
                onBlur={(e) => setActivity({ [k]: num(e.target.value) })}
                className={`${field} mt-1`}
              />
            </label>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <p>
            <span className="break-all font-serif text-3xl tabular-nums">{fmt(a.steps)}</span>
            <span className="text-sm text-ink-mute"> / {fmt(a.stepsGoal)} kroków</span>
          </p>
          <p className="text-sm text-ink-soft">
            Cel kroków: <span className="font-medium text-ink">{pct(a.steps, a.stepsGoal)}%</span>
          </p>
          <p className="text-sm text-ink-soft">
            Spalone: <span className="font-medium text-ink">{fmt(a.kcal)}</span> / {fmt(a.kcalGoal)} kcal
            <span className="ml-1 text-ink-mute">({pct(a.kcal, a.kcalGoal)}%)</span>
          </p>
        </div>
      )}
      <div className="mt-4 flex items-center justify-between gap-2">
        <span className="rounded-full bg-cream-100 px-2.5 py-0.5 text-xs text-ink-mute">Garmin · dane testowe{isToday ? "" : " · z dziś"}</span>
        <button onClick={() => setEditing((e) => !e)} className="text-sm text-sage-600 transition hover:text-sage-500">
          {editing ? "Gotowe" : "Edytuj dane"}
        </button>
      </div>
    </Tile>
  );
}
