"use client";

import { recoveryTips, sleepData, weekSteps } from "@/lib/mock-data";
import { usePlanner } from "@/lib/planner-store";
import Card from "../Card";
import KcalCard from "../movement/KcalCard";
import WorkoutsCard from "../movement/WorkoutsCard";
import ProgressRing from "../ProgressRing";
import ViewHeader from "../ViewHeader";

function Bars({ data, max, unit, todayIdx }: { data: { day: string; v: number }[]; max: number; unit: string; todayIdx: number }) {
  return (
    <div className="mt-4 flex h-28 items-end gap-2">
      {data.map((d, i) => (
        <div key={d.day} className="flex flex-1 flex-col items-center gap-1" title={`${d.v} ${unit}`}>
          <div className="flex h-20 w-full items-end">
            <div
              className={`w-full rounded-t-lg ${i === todayIdx ? "bg-sage-400" : "bg-sage-200"}`}
              style={{ height: `${Math.min(100, (d.v / max) * 100)}%`, minHeight: d.v ? 4 : 0 }}
            />
          </div>
          <span className="text-[11px] text-ink-mute">{d.day}</span>
        </div>
      ))}
    </div>
  );
}

export default function MovementView() {
  const p = usePlanner();
  const { steps, stepsGoal } = p.core.activity;
  const setSteps = (fn: (s: number) => number) => p.setActivity({ steps: fn(steps) });
  const todayIdx = (p.now.getDay() + 6) % 7;
  // Dni przed dziś – dane przykładowe; dziś – bieżąca wartość z zapisanej aktywności; dni po dziś – brak danych.
  const weekData = weekSteps.map((d, i) => ({ day: d.day, v: i === todayIdx ? steps : i < todayIdx ? d.steps : 0 }));

  return (
    <>
      <ViewHeader id="movement" title="Ruch i regeneracja" subtitle="Energia dietetyka to też jego narzędzie pracy." />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Card title="Kroki">
          <div className="flex items-center gap-5">
            <ProgressRing value={steps / stepsGoal} size={110}>
              <span className="font-serif text-2xl">{steps.toLocaleString("pl-PL")}</span>
              <span className="text-[11px] text-ink-mute">z {stepsGoal.toLocaleString("pl-PL")}</span>
            </ProgressRing>
            <div className="flex flex-col gap-2">
              <button onClick={() => setSteps((s) => s + 500)} className="rounded-xl bg-sage-500 px-3 py-1.5 text-sm text-white transition hover:bg-sage-600">
                +500 kroków
              </button>
              <button onClick={() => setSteps((s) => Math.max(0, s - 500))} className="rounded-xl border border-ink/10 bg-white px-3 py-1.5 text-sm text-ink-soft transition hover:bg-sage-50">
                −500
              </button>
            </div>
          </div>
          <Bars data={weekData} max={stepsGoal} unit="kroków" todayIdx={todayIdx} />
        </Card>

        <KcalCard />

        <Card title="Sen" className="md:col-span-2 xl:col-span-1">
          <p className="font-serif text-3xl">{sleepData.lastNight}</p>
          <p className="text-sm text-ink-soft">ostatniej nocy · jakość {sleepData.quality}%</p>
          <Bars data={sleepData.week.map((d) => ({ day: d.day, v: d.hours }))} max={9} unit="h" todayIdx={todayIdx} />
        </Card>

        <WorkoutsCard />

        <Card title="Regeneracja" className="md:col-span-2 xl:col-span-3 bg-sage-50/70">
          <ul className="grid gap-3 sm:grid-cols-3">
            {recoveryTips.map((t) => (
              <li key={t} className="rounded-xl bg-white/80 px-4 py-3 text-sm leading-relaxed text-ink-soft">
                {t}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
