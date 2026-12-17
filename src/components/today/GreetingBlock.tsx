import LiveClock from "../LiveClock";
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
  isToday,
  onBackToToday,
  date,
  intention,
  percent,
  done,
  total,
  categories,
}: {
  now: Date;
  isToday: boolean;
  onBackToToday: () => void;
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
          <div className="flex items-baseline gap-4">
            <h1 className="font-serif text-3xl capitalize sm:text-4xl">{isToday ? `${greeting(now.getHours())}!` : date.weekday}</h1>
            <LiveClock variant="greeting" />
          </div>
          <p className="mt-1 text-ink-soft">
            {isToday && <span className="capitalize">{date.weekday}, </span>}
            {date.full}
            {!isToday && (
              <button onClick={onBackToToday} className="ml-3 text-sm text-sage-600 transition hover:text-sage-500">
                ← Wróć do dziś
              </button>
            )}
          </p>
          <p className="mt-3 max-w-md font-serif text-base italic text-ink-soft">„{intention}”</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
          <ProgressRing value={percent / 100} size={120}>
            <span role="progressbar" aria-label="Postęp dnia" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="font-serif text-3xl">
              {percent}%
            </span>
            <span className="text-[11px] text-ink-mute">{done}/{total} zadań</span>
          </ProgressRing>
          <ul className="min-w-0 flex-1 space-y-1.5">
            {categories.map((c) => (
              <li key={c.label} className="flex items-center gap-2 text-sm">
                <span className="w-24 truncate sm:w-28 text-ink-soft" title={c.label}>{c.label}</span>
                <span className="h-1.5 w-12 overflow-hidden sm:w-14 rounded-full bg-sage-100">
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
