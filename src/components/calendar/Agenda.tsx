"use client";

import { useState } from "react";
import { fromMin, toMin, type CalItem } from "@/lib/calendar";
import { durationLabel } from "@/lib/events";
import { tint } from "@/lib/categories";
import { usePlanner } from "@/lib/planner-store";
import Check from "../Check";
import Tag from "../Tag";
import EmptyState from "./EmptyState";

export default function Agenda({
  items,
  onToggle,
  onOpen,
  onAddEmpty,
  reorderable = false,
  onReorder,
  filtered = false,
}: {
  items: CalItem[];
  onToggle: (i: CalItem) => void;
  onOpen: (i: CalItem) => void;
  onAddEmpty: () => void;
  reorderable?: boolean;
  onReorder?: (ids: string[]) => void;
  filtered?: boolean;
}) {
  const { category } = usePlanner();
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<number | null>(null);

  if (items.length === 0)
    return <EmptyState text={filtered ? "Brak wydarzeń tej kategorii w tym dniu" : "Brak zaplanowanych wydarzeń na ten dzień"} onAdd={onAddEmpty} />;

  const reset = () => {
    setDragId(null);
    setOver(null);
  };
  function drop(e: React.DragEvent) {
    e.preventDefault();
    if (dragId !== null && over !== null && onReorder) {
      const ids = items.map((i) => i.id);
      const from = ids.indexOf(dragId);
      let to = over;
      ids.splice(from, 1);
      if (from < to) to--;
      ids.splice(to, 0, dragId);
      onReorder(ids);
    }
    reset();
  }

  return (
    <ul className="space-y-2.5" onDrop={drop} onDragOver={(e) => dragId && e.preventDefault()}>
      {items.map((e, i) => (
        <li
          key={e.id}
          draggable={reorderable}
          onDragStart={(ev) => {
            ev.dataTransfer.effectAllowed = "move";
            ev.dataTransfer.setData("text/plain", e.id);
            setDragId(e.id);
          }}
          onDragOver={(ev) => {
            if (!dragId) return;
            ev.preventDefault();
            const r = ev.currentTarget.getBoundingClientRect();
            setOver(ev.clientY < r.top + r.height / 2 ? i : i + 1);
          }}
          onDragEnd={reset}
          className={`flex items-stretch gap-3 rounded-xl transition sm:gap-4 ${dragId === e.id ? "opacity-40" : ""} ${
            dragId && over === i ? "shadow-[0_-4px_0_0_#86a275]" : dragId && over === items.length && i === items.length - 1 ? "shadow-[0_4px_0_0_#86a275]" : ""
          }`}
        >
          <span className="w-14 shrink-0 pt-3 text-right tabular-nums leading-tight">
            <span className="block text-sm font-medium text-ink">{e.time}</span>
            <span className="block text-xs text-ink-mute">{fromMin(Math.min(toMin(e.time) + e.duration, 24 * 60 - 1))}</span>
          </span>
          <div
            style={e.done ? undefined : { borderLeftColor: category(e.tag).color, backgroundColor: tint(category(e.tag).color, 0.14) }}
            className={`flex min-w-0 flex-1 items-center gap-3 rounded-2xl border-l-[5px] px-3 py-3 transition sm:px-4 ${
              e.done ? "border-ink/20 bg-cream-100 text-ink-soft" : "hover:brightness-95"
            } ${reorderable ? "cursor-grab active:cursor-grabbing" : ""}`}
          >
            <button
              type="button"
              onClick={() => onToggle(e)}
              aria-pressed={e.done}
              aria-label={`${e.done ? "Cofnij ukończenie" : "Ukończ"}: ${e.title}`}
              className="-m-1 p-1"
            >
              <Check checked={e.done} />
            </button>
            <div
              role="button"
              tabIndex={0}
              onClick={() => onOpen(e)}
              onKeyDown={(k) => {
                if (k.key === "Enter" || k.key === " ") {
                  k.preventDefault();
                  onOpen(e);
                }
              }}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
            >
              <span className="min-w-0 flex-1">
                <span className={`block text-[15px] leading-snug ${e.done ? "line-through" : ""}`}>
                  {e.title}
                  {e.repeat !== "none" && <span className="ml-1.5 text-ink-mute" title="Wydarzenie cykliczne">↻</span>}
                </span>
                <span className="block text-xs text-ink-mute">{durationLabel(e.duration)}</span>
              </span>
              <span className="shrink-0 self-center">
                <Tag tag={e.tag} />
              </span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
