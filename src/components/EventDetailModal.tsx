"use client";

import { useState } from "react";
import { DURATIONS, durationLabel, occDone, REPEAT_LABEL, REPEATS } from "@/lib/events";
import { usePlanner } from "@/lib/planner-store";
import type { PlannerEvent, Repeat } from "@/lib/types";
import { CategoryPicker } from "./CategoryPicker";
import Check from "./Check";
import Modal from "./Modal";

const field =
  "w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-ink-mute">{label}</span>
      {children}
    </label>
  );
}

function Inner({ ev, day }: { ev: PlannerEvent; day: string }) {
  const p = usePlanner();
  const [title, setTitle] = useState(ev.title);
  const done = occDone(ev, day);

  return (
    <Modal title="Szczegóły wydarzenia" onClose={p.closeDetail} wide>
      <div className="space-y-4">
        <Row label="Tytuł">
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (e.target.value.trim()) p.updateEvent(ev.id, { title: e.target.value.trim() });
            }}
            className={field}
            aria-label="Tytuł"
          />
        </Row>
        {!title.trim() && <p className="-mt-2 text-xs text-clay-500">Tytuł nie może być pusty – zapisany pozostaje poprzedni.</p>}

        <div>
          <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-ink-mute">Kategoria</span>
          <CategoryPicker value={ev.tag} onChange={(tag) => p.updateEvent(ev.id, { tag })} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Row label="Cykliczność">
            <select value={ev.repeat} onChange={(e) => p.changeRepeat(ev.id, e.target.value as Repeat, day)} className={field} aria-label="Cykliczność">
              {REPEATS.map((r) => (
                <option key={r} value={r}>
                  {REPEAT_LABEL[r]}
                </option>
              ))}
            </select>
          </Row>
          <Row label="Dzień">
            <input
              type="date"
              value={day}
              onChange={(e) => {
                const v = e.target.value;
                if (v && v !== day) {
                  p.moveEvent(ev.id, day, v);
                  p.openDetail(ev.id, v);
                }
              }}
              className={field}
              aria-label="Dzień"
            />
          </Row>
          <Row label="Godzina">
            <input type="time" value={ev.time} onChange={(e) => e.target.value && p.updateEvent(ev.id, { time: e.target.value })} className={field} aria-label="Godzina" />
          </Row>
          <Row label="Czas trwania">
            <select value={ev.duration} onChange={(e) => p.updateEvent(ev.id, { duration: Number(e.target.value) })} className={field} aria-label="Czas trwania">
              {(DURATIONS.includes(ev.duration) ? DURATIONS : [...DURATIONS, ev.duration].sort((a, b) => a - b)).map((d) => (
                <option key={d} value={d}>
                  {durationLabel(d)}
                </option>
              ))}
            </select>
          </Row>
          <div className="col-span-2">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-ink-mute">Status</span>
            <button
              type="button"
              onClick={() => p.toggleItem(ev.id, day)}
              aria-pressed={done}
              className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-sm transition ${
                done ? "border-sage-300 bg-sage-100 text-sage-600" : "border-ink/10 bg-white text-ink-soft hover:bg-sage-50"
              }`}
            >
              <Check checked={done} />
              {done ? "Wykonane" : "Do zrobienia"}
            </button>
          </div>
        </div>
        {ev.repeat !== "none" && <p className="text-xs text-ink-mute">Wydarzenie cykliczne: zmiana dnia przesuwa całą serię, a status dotyczy tylko tego wystąpienia.</p>}

        <Row label="Opis / notatki">
          <textarea
            value={ev.notes}
            onChange={(e) => p.updateEvent(ev.id, { notes: e.target.value })}
            rows={4}
            placeholder="Np. ustalenia z konsultacji, rzeczy do przygotowania…"
            aria-label="Opis / notatki"
            className={`${field} resize-none leading-relaxed`}
          />
        </Row>
      </div>

      <div className="mt-6 flex items-center justify-between gap-2">
        <button
          onClick={() => {
            p.removeEvent(ev.id);
            p.closeDetail();
          }}
          className="rounded-xl px-3 py-2 text-sm text-clay-500 transition hover:bg-clay-100"
        >
          {ev.repeat === "none" ? "Usuń wydarzenie" : "Usuń serię"}
        </button>
        <button onClick={p.closeDetail} className="rounded-xl bg-sage-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-sage-600">
          Gotowe
        </button>
      </div>
    </Modal>
  );
}

export default function EventDetailModal() {
  const p = usePlanner();
  const ev = p.detail ? p.core.events.find((e) => e.id === p.detail!.id) : null;
  if (!p.detail || !ev) return null;
  return <Inner key={ev.id} ev={ev} day={p.detail.date} />;
}
