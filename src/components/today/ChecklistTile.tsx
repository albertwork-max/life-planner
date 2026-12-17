import { Pencil, Trash2 } from "lucide-react";
import Check from "../Check";
import Tile from "./Tile";

export interface ChecklistRow {
  id: string;
  title: string;
  sub?: string;
  done: boolean;
}

export const percentOf = (rows: { done: boolean }[]) => (rows.length ? Math.round((rows.filter((r) => r.done).length / rows.length) * 100) : 0);

const iconBtn = "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-mute transition hover:bg-sage-100 hover:text-ink";

/** Kafelek z listą do odhaczania, edycji i usuwania (Praca / Nawyki). */
export default function ChecklistTile({
  title,
  icon,
  rows,
  empty,
  addLabel,
  onToggle,
  onAdd,
  onEdit,
  onDelete,
}: {
  title: string;
  icon: string;
  rows: ChecklistRow[];
  empty: string;
  addLabel: string;
  onToggle: (id: string) => void;
  onAdd: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <Tile title={title} icon={icon} percent={percentOf(rows)}>
      {rows.length === 0 ? (
        <p className="py-3 text-sm text-ink-mute">{empty}</p>
      ) : (
        <ul className="-mx-2 space-y-0.5">
          {rows.map((r) => (
            <li key={r.id} className="group flex items-center gap-1 rounded-xl pr-1 transition hover:bg-sage-50">
              <button type="button" onClick={() => onToggle(r.id)} aria-pressed={r.done} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2 text-left">
                <Check checked={r.done} />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-sm ${r.done ? "text-ink-mute line-through" : "text-ink"}`}>{r.title}</span>
                  {r.sub && <span className="block truncate text-xs text-ink-mute">{r.sub}</span>}
                </span>
              </button>
              <button type="button" onClick={() => onEdit(r.id)} title="Edytuj" aria-label={`Edytuj: ${r.title}`} className={iconBtn}>
                <Pencil size={14} />
              </button>
              <button type="button" onClick={() => onDelete(r.id)} title="Usuń" aria-label={`Usuń: ${r.title}`} className={iconBtn}>
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button onClick={onAdd} className="mt-3 text-sm text-sage-600 transition hover:text-sage-500">
        {addLabel}
      </button>
    </Tile>
  );
}
