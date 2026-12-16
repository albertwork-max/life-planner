import { daysInMonth, iso, monthGrid, monthName, plural, WEEKDAYS, type CalItem } from "@/lib/calendar";

export default function YearView({
  cursor,
  today,
  itemsOn,
  onOpenMonth,
}: {
  cursor: Date;
  today: Date;
  itemsOn: (d: Date) => CalItem[];
  onOpenMonth: (month: number) => void;
}) {
  const year = cursor.getFullYear();
  const todayISO = iso(today);
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 12 }, (_, m) => {
        const days = monthGrid(year, m);
        let count = 0;
        for (let d = 1; d <= daysInMonth(year, m); d++) count += itemsOn(new Date(year, m, d)).length;
        const current = today.getFullYear() === year && today.getMonth() === m;
        return (
          <button
            key={m}
            onClick={() => onOpenMonth(m)}
            aria-label={`${monthName(m)} ${year}: ${plural(count)}`}
            className={`flex flex-col justify-start rounded-2xl border p-3 text-left shadow-card transition hover:-translate-y-0.5 sm:p-4 ${
              current ? "border-sage-300 bg-sage-50" : "border-ink/5 bg-white/70"
            }`}
          >
            <div className="mb-2 flex w-full items-baseline justify-between gap-2">
              <span className={`font-serif text-lg ${current ? "text-sage-600" : ""}`}>{monthName(m)}</span>
              <span className="text-[11px] text-ink-mute">{plural(count)}</span>
            </div>
            <div className="grid w-full grid-cols-7 gap-0.5 text-center text-[9px] leading-none text-ink-mute">
              {WEEKDAYS.map((d) => (
                <span key={d} className="pb-0.5">
                  {d[0]}
                </span>
              ))}
              {days.map((d) => {
                if (d.getMonth() !== m) return <span key={iso(d)} />;
                const n = itemsOn(d).length;
                const isToday = iso(d) === todayISO;
                return (
                  <span
                    key={iso(d)}
                    className={`flex aspect-square items-center justify-center rounded-full text-[10px] ${
                      isToday ? "bg-ink font-medium text-cream" : n >= 3 ? "bg-sage-400 text-white" : n > 0 ? "bg-sage-200 text-ink" : "text-ink-soft"
                    }`}
                  >
                    {d.getDate()}
                  </span>
                );
              })}
            </div>
          </button>
        );
      })}
    </div>
  );
}
