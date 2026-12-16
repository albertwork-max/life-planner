"use client";

import { useEffect, useState } from "react";
import Card from "../Card";
import ProgressRing from "../ProgressRing";
import ViewHeader from "../ViewHeader";

const MODES = {
  focus: { label: "Praca", seconds: 25 * 60 },
  break: { label: "Przerwa", seconds: 5 * 60 },
} as const;
type Mode = keyof typeof MODES;

export default function TimerView() {
  const [mode, setMode] = useState<Mode>("focus");
  const [left, setLeft] = useState<number>(MODES.focus.seconds);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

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
    setLeft(MODES[next].seconds);
    setRunning(false);
  }, [left, running, mode]);

  function choose(m: Mode) {
    setMode(m);
    setLeft(MODES[m].seconds);
    setRunning(false);
  }
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const total = MODES[mode].seconds;
  const btn = "rounded-xl px-6 py-2.5 text-sm font-medium transition";

  return (
    <>
      <ViewHeader title="Timer skupienia" subtitle="25 minut pracy, 5 minut przerwy – bez rozpraszaczy." />
      <Card className="mx-auto max-w-md text-center">
        <div className="mb-6 inline-flex rounded-full bg-cream-100 p-1">
          {(Object.keys(MODES) as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => choose(m)}
              aria-pressed={mode === m}
              className={`rounded-full px-5 py-1.5 text-sm transition ${mode === m ? "bg-white shadow-card" : "text-ink-soft"}`}
            >
              {MODES[m].label}
            </button>
          ))}
        </div>
        <div className="flex justify-center">
          <ProgressRing value={1 - left / total} size={230} stroke={12} className={mode === "focus" ? "text-sage-400" : "text-clay-500"}>
            <span className="font-serif text-6xl tabular-nums" aria-live="off">
              {mm}:{ss}
            </span>
            <span className="mt-1 text-sm text-ink-mute">{MODES[mode].label}</span>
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
        <p className="mt-6 text-sm text-ink-mute">
          Ukończone sesje dziś: <span className="font-medium text-ink">{sessions}</span>
        </p>
      </Card>
    </>
  );
}
