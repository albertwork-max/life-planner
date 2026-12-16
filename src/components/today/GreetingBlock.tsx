import ProgressRing from "../ProgressRing";

export interface CategoryProgress {
  label: string;
  percent: number;
}

function greeting(hour: number) {
  if (hour < 5) return "Dobrej nocy";
  if (hour < 12) return "Dzień dobry";
  if (hour < 18) return "Miłego popołudnia";
  return "Dobry wieczór";
}

export default function GreetingBlock({
  now,
  date,
  intention,
  percent,
  done,
  total,
  categories,
}: {
  now: Date;
  date: { weekday: string; full: string };
  intention: string;
  percent: number;
  done: number;
  total: number;
  categories: CategoryProgress[];
}) {
  return (
    <section aria-label="Podsumowanie dnia" className="rounded-3xl border border-ink/5 bg-gradient-to-br from-surface/80 to-sage-50 p-5 shadow-card sm:p-7">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <h1 className="font-serif text-3xl sm:text-4xl">{greeting(now.getHours())}!</h1>
          <p className="mt-1 capitalize text-ink-soft">
            {date.weekday}, <span className="normal-case">{date.full}</span>
          </p>
          <p className="mt-3 max-w-md font-serif text-base italic text-ink-soft">„{intention}”</p>
        </div>
        <div className="flex items-center gap-5">
          <ProgressRing value={percent / 100} size={120}>
            <span role="progressbar" aria-label="Postęp dnia" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="font-serif text-3xl">
              {percent}%
            </span>
            <span className="text-[11px] text-ink-mute">{done}/{total}</span>
          </ProgressRing>
          <ul className="space-y-1.5">
            {categories.map((c) => (
              <li key={c.label} className="flex items-center gap-2 text-sm">
                <span className="w-24 text-ink-soft">{c.label}</span>
                <span className="h-1.5 w-14 overflow-hidden rounded-full bg-sage-100">
                  <span className="block h-full rounded-full bg-sage-400" style={{ width: `${c.percent}%` }} />
                </span>
                <span className="w-9 text-right tabular-nums text-ink">{c.percent}%</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
