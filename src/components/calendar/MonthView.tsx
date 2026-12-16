import { usePlanner } from "@/lib/planner-store";
import { iso, longDay, monthGrid, plural, WEEKDAYS, type CalItem } from "@/lib/calendar";
import Card from "../Card";
import Agenda from "./Agenda";
import EmptyState from "./EmptyState";

export default function MonthView({
  cursor,
  todayISO,
  itemsOn,
  filtered,
  onSelect,
  onToggle,
  onOpen,
  onOpenDay,
  onAdd,
}: {
  cursor: Date;
  todayISO: string;
  itemsOn: (d: Date) => CalItem[];
  filtered: boolean;
  onSelect: (d: Date) => void;
  onToggle: (i: CalItem) => void;
  onOpen: (i: CalItem) => void;
  onOpenDay: (d: Date) => void;
  onAdd: (date: string) => void;
}) {
  const { category } = usePlanner();
  const days = monthGrid(cursor.getFullYear(), cursor.getMonth());
  const cursorISO = iso(cursor);
  const selected = itemsOn(cursor);
  const monthCount = days.filter((d) => d.getMonth() === cursor.getMonth()).reduce((n, d) => n + itemsOn(d).length, 0);

  return (
    <>
      {monthCount === 0 && (
        <div className="mb-5 rounded-2xl border border-ink/5 bg-white/70 px-4 shadow-card">
          <EmptyState text={filtered ? "Brak wydarzeń tej kategorii w tym miesiącu" : "Brak zaplanowanych wydarzeń w tym miesiącu"} onAdd={() => onAdd(cursorISO)} />
        </div>
      )}
      <div className="mb-5 rounded-2xl border border-ink/5 bg-white/70 p-2 shadow-card sm:p-4">
        <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[11px] uppercase tracking-wider text-ink-mute sm:gap-1.5 sm:text-xs">
          {WEEKDAYS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {days.map((d) => {
            const dISO = iso(d);
            const items = itemsOn(d);
            const inMonth = d.getMonth() === cursor.getMonth();
            const active = dISO === cursorISO;
            const today = dISO === todayISO;
            return (
              <button
                key={dISO}
                onClick={() => onSelect(d)}
                aria-pressed={active}
                aria-label={`${d.getDate()}. ${plural(items.length)}`}
                className={`flex aspect-square flex-col items-start rounded-xl border p-1 text-left transition sm:aspect-auto sm:min-h-[5.5rem] sm:p-2 ${
                  active ? "border-sage-300 bg-sage-100" : "border-transparent bg-cream-100/50 hover:bg-sage-50"
                } ${inMonth ? "" : "opacity-40"}`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-sm ${today ? "bg-sage-500 font-medium text-white" : ""}`}
                >
                  {d.getDate()}
                </span>
                <span className="mt-auto flex gap-0.5 sm:hidden">
                  {items.slice(0, 3).map((e) => (
                    <span key={e.id} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: category(e.tag).color }} />
                  ))}
                </span>
                <span className="mt-1 hidden w-full space-y-0.5 sm:block">
                  {items.slice(0, 2).map((e) => (
                    <span key={e.id} className={`flex items-center gap-1 text-[11px] leading-tight text-ink-soft ${e.done ? "line-through" : ""}`}>
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: category(e.tag).color }} />
                      <span className="truncate">
                        {e.time} {e.title}
                      </span>
                    </span>
                  ))}
                  {items.length > 2 && <span className="block text-[11px] text-sage-600">+{items.length - 2} więcej</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <Card
        title={longDay(cursor).replace(/^./, (c) => c.toUpperCase())}
        aside={
          <button onClick={() => onOpenDay(cursor)} className="rounded-xl border border-ink/10 bg-white px-3.5 py-1.5 text-sm text-ink-soft transition hover:bg-sage-50">
            Otwórz dzień
          </button>
        }
      >
        <Agenda items={selected} onToggle={onToggle} onOpen={onOpen} onAddEmpty={() => onAdd(cursorISO)} filtered={filtered} />
      </Card>
    </>
  );
}
