"use client";

import { usePlanner } from "@/lib/planner-store";
import Modal from "./Modal";

export default function CloseDayModal({
  onClose,
  tasksDone,
  tasksTotal,
  habitsDone,
  habitsTotal,
}: {
  onClose: () => void;
  tasksDone: number;
  tasksTotal: number;
  habitsDone: number;
  habitsTotal: number;
}) {
  const p = usePlanner();
  const unfinished = p.itemsOn(p.todayISO).filter((i) => !i.done);
  const movable = unfinished.filter((i) => i.repeat === "none");
  const recurring = unfinished.length - movable.length;

  return (
    <Modal title="Zamknięcie dnia" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-sage-50 px-4 py-3">
          <p className="font-serif text-3xl">
            {tasksDone}/{tasksTotal}
          </p>
          <p className="text-xs text-ink-soft">zadań ukończonych</p>
        </div>
        <div className="rounded-xl bg-sage-50 px-4 py-3">
          <p className="font-serif text-3xl">
            {habitsDone}/{habitsTotal}
          </p>
          <p className="text-xs text-ink-soft">nawyków odhaczonych</p>
        </div>
      </div>

      {unfinished.length === 0 ? (
        <p className="mt-5 text-ink-soft">Wszystko na dziś ukończone – spokojnego wieczoru.</p>
      ) : (
        <>
          <p className="mb-2 mt-5 text-sm font-medium text-ink-soft">Niedokończone ({unfinished.length}):</p>
          <ul className="space-y-1.5 text-sm">
            {unfinished.map((i) => (
              <li key={i.id} className="flex gap-3 rounded-lg bg-cream-100 px-3 py-2">
                <span className="w-11 shrink-0 tabular-nums text-ink-mute">{i.time}</span>
                <span className="flex-1">
                  {i.title}
                  {i.repeat !== "none" && <span className="ml-1.5 text-ink-mute">↻</span>}
                </span>
              </li>
            ))}
          </ul>
          {recurring > 0 && <p className="mt-2 text-xs text-ink-mute">Wydarzenia cykliczne (↻) zostają w swojej serii.</p>}
        </>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {movable.length > 0 && (
          <button
            onClick={() => {
              p.moveUnfinishedToTomorrow();
              onClose();
            }}
            className="flex-1 rounded-xl bg-sage-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sage-600"
          >
            Przenieś niedokończone na jutro ({movable.length})
          </button>
        )}
        <button onClick={onClose} className="rounded-xl border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink-soft">
          Zamknij
        </button>
      </div>
    </Modal>
  );
}
