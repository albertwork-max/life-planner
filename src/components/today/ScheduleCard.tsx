"use client";

import { fmtHours, fromMin, plannedMinutes, toMin } from "@/lib/calendar";
import { usePlanner } from "@/lib/planner-store";
import Card from "../Card";

export default function ScheduleCard({ date }: { date: string }) {
  const p = usePlanner();
  const items = p.itemsOn(date);
  const nowMin = p.now.getHours() * 60 + p.now.getMinutes();
  return (
    <Card
      title="Plan dnia"
      aside={<span className="text-sm text-ink-mute">{items.length ? `zaplanowane: ${fmtHours(plannedMinutes(items))}` : ""}</span>}
      className="rounded-3xl"
    >
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-mute">Nic w kalendarzu na ten dzień.</p>
      ) : (
        <ol className="-mx-2 space-y-1">
          {items.map((i) => {
            const start = toMin(i.time);
            const end = start + i.duration;
            const current = date === p.todayISO && !i.done && nowMin >= start && nowMin < end;
            const cat = p.category(i.tag);
            return (
              <li key={i.id}>
                <button
                  onClick={() => p.openDetail(i.id, i.date)}
                  className={`flex w-full items-stretch gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-sage-50 ${current ? "bg-sage-50" : ""}`}
                >
                  <span className="w-[4.25rem] shrink-0 text-sm tabular-nums text-ink-mute">
                    {i.time}
                    <span className="block text-xs">{fromMin(Math.min(end, 24 * 60 - 1))}</span>
                  </span>
                  <span className="w-1 shrink-0 rounded-full" style={{ background: cat.color, opacity: i.done ? 0.4 : 1 }} />
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm leading-snug ${i.done ? "text-ink-mute line-through" : "text-ink"}`}>{i.title}</span>
                    <span className="text-xs text-ink-mute">{cat.name}{current ? " · teraz" : ""}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );
}
