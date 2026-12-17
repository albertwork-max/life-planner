"use client";

import { usePlanner } from "@/lib/planner-store";
import Card from "../Card";
import ProgressRing from "../ProgressRing";

const input = "w-24 rounded-xl border border-ink/10 bg-white px-3 py-1.5 text-right text-sm tabular-nums outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";
const fmt = (n: number) => n.toLocaleString("pl-PL");
const num = (v: string) => Math.max(0, Math.round(Number(v.replace(/\s/g, "").replace(",", ".")) || 0));

export default function KcalCard() {
  const { core, setActivity } = usePlanner();
  const { kcal, kcalGoal } = core.activity;
  const pct = kcalGoal > 0 ? Math.min(100, Math.round((kcal / kcalGoal) * 100)) : 0;
  const step = "rounded-xl border border-ink/10 bg-white px-3 py-1.5 text-sm text-ink-soft transition hover:bg-sage-50";

  return (
    <Card title="Spalone kcal" aside={<span className="rounded-full bg-sage-100 px-2.5 py-0.5 text-sm font-medium text-sage-600">{pct}%</span>}>
      <div className="flex items-center gap-5">
        <ProgressRing value={kcalGoal > 0 ? kcal / kcalGoal : 0} size={110} className="text-clay-500">
          <span className="font-serif text-2xl">{fmt(kcal)}</span>
          <span className="text-[11px] text-ink-mute">z {fmt(kcalGoal)} kcal</span>
        </ProgressRing>
        <div className="flex flex-col gap-2">
          <button onClick={() => setActivity({ kcal: kcal + 100 })} className="rounded-xl bg-sage-500 px-3 py-1.5 text-sm text-white transition hover:bg-sage-600">
            +100 kcal
          </button>
          <button onClick={() => setActivity({ kcal: Math.max(0, kcal - 100) })} className={step}>
            −100
          </button>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-ink/5 pt-4">
        <label className="text-xs text-ink-mute">
          Spalone
          <span className="mt-1 flex items-center gap-1.5">
            <input key={kcal} defaultValue={kcal} inputMode="numeric" aria-label="Spalone kcal" onBlur={(e) => setActivity({ kcal: num(e.target.value) })} className={input} />
          </span>
        </label>
        <label className="text-xs text-ink-mute">
          Cel dzienny
          <span className="mt-1 flex items-center gap-1.5">
            <input key={kcalGoal} defaultValue={kcalGoal} inputMode="numeric" aria-label="Cel kcal" onBlur={(e) => setActivity({ kcalGoal: num(e.target.value) })} className={input} />
          </span>
        </label>
      </div>
    </Card>
  );
}
