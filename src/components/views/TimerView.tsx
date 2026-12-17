"use client";

import { useEffect, useState } from "react";
import { usePlanner } from "@/lib/planner-store";
import Card from "../Card";
import ProgressRing from "../ProgressRing";
import ViewHeader from "../ViewHeader";

const LABELS = { focus: "Praca", break: "Przerwa" } as const;
type Mode = keyof typeof LABELS;
const MAX = { focus: 180, break: 60 } as const;

function minutes(n: number) {
  const last = n % 10;
  const teen = n % 100 >= 12 && n % 100 <= 14;
  return `${n} ${n === 1 ? "minuta" : last >= 2 && last <= 4 && !teen ? "minuty" : "minut"}`;
}

function Stepper({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (n: number) => void }) {
  const btn = "flex h-9 w-9 items-center justify-center rounded-xl border border-ink/10 bg-white text-lg text-ink-soft transition hover:bg-sage-50 disabled:opacity-40";
  const clamp = (n: number) => Math.min(max, Math.max(1, Math.round(n) || 1));
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-xs text-ink-mute">{label}</span>
      <div className="flex items-center gap-1.5">
        <button type="button" onClick={() => onChange(clamp(value - 1))} disabled={value <= 1} aria-label={`${label}: mniej`} className={btn}>−</button>
        <input
          key={value}
          defaultValue={value}
          inputMode="numeric"
          aria-label={`${label} (min)`}
          onBlur={(e) => onChange(clamp(Number(e.target.value)))}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          className="h-9 w-14 rounded-xl border border-ink/10 bg-white text-center text-sm tabular-nums outline-none focus:border-sage-400 focus:ring-2 focus:ring-sage-200"
        />
        <button type="button" onClick={() => onChange(clamp(value + 1))} disabled={value >= max} aria-label={`${label}: więcej`} className={btn}>+</button>
        <span className="text-xs text-ink-mute">min</span>
      </div>
    </div>
  );
}
export default function TimerView() {
  const { core, setPrefs } = usePlanner();
  const { focusMinutes, breakMinutes } = core.prefs;
  const secondsOf = (m: Mode) => (m === "focus" ? focusMinutes : breakMinutes) * 60;
  const [mode, setMode] = useState<Mode>("focus");
  const total = secondsOf(mode);
  const [left, setLeft] = useState<number>(total);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  // Zmiana czasu (lub trybu) od razu ustawia zegar od nowa.
  useEffect(() => {
    setLeft(total);
    setRunning(false);
  }, [total]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  // Koniec odliczania: zaliczona sesja i przełączenie trybu.
  useEffect(() => {
    if (left !== 0 || !running) return;
    const next: Mode = mode === "focus" ? "break" : "focus";
    if (mode === "focus") setSessions((n) => n + 1);
    setMode(next);
    setLeft(secondsOf(next));
    setRunning(false);
  }, [left, running, mode]);

  function choose(m: Mode) {
    setMode(m);
    setLeft(secondsOf(m));
    setRunning(false);
  }
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const btn = "rounded-xl px-6 py-2.5 text-sm font-medium transition";

  return (
    <>
      <ViewHeader id="timer" title="Timer skupienia" subtitle={`${minutes(focusMinutes)} pracy, ${minutes(breakMinutes)} przerwy – bez rozpraszaczy.`} />
      <Card className="mx-auto max-w-md text-center">
        <div className="mb-6 inline-flex rounded-full bg-cream-100 p-1">
          {(Object.keys(LABELS) as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => choose(m)}
              aria-pressed={mode === m}
              className={`rounded-full px-5 py-1.5 text-sm transition ${mode === m ? "bg-white shadow-card" : "text-ink-soft"}`}
            >
              {LABELS[m]}
            </button>
          ))}
        </div>
        <div className="flex justify-center">
          <ProgressRing value={1 - left / total} size={230} stroke={12} className={mode === "focus" ? "text-sage-400" : "text-clay-500"}>
            <span className="font-serif text-6xl tabular-nums" aria-live="off">
              {mm}:{ss}
            </span>
            <span className="mt-1 text-sm text-ink-mute">{LABELS[mode]}</span>
          </ProgressRing>
        </div>
        <div className="mt-8 flex justify-center gap-3">
          <button onClick={() => setRunning((r) => !r)} className={`${btn} bg-sage-500 text-white hover:bg-sage-600`}>
            {running ? "Pauza" : left === total ? "Start" : "Wznów"}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              setLeft(total);
            }}
            className={`${btn} border border-ink/10 bg-white text-ink-soft hover:bg-sage-50`}
          >
            Reset
          </button>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-3 border-t border-ink/5 pt-5">
          <Stepper label="Praca" value={focusMinutes} max={MAX.focus} onChange={(n) => setPrefs({ focusMinutes: n })} />
          <Stepper label="Przerwa" value={breakMinutes} max={MAX.break} onChange={(n) => setPrefs({ breakMinutes: n })} />
        </div>
        <p className="mt-5 text-sm text-ink-mute">
          Ukończone sesje dziś: <span className="font-medium text-ink">{sessions}</span>
        </p>
      </Card>
    </>
  );
}
