import Check from "../Check";
import Tile from "./Tile";

export interface ChecklistRow {
  id: string;
  title: string;
  sub?: string;
  done: boolean;
}

export const percentOf = (rows: { done: boolean }[]) => (rows.length ? Math.round((rows.filter((r) => r.done).length / rows.length) * 100) : 0);

/** Kafelek z listą do odhaczania (Praca / Nawyki). */
export default function ChecklistTile({
  title,
  icon,
  rows,
  empty,
  onToggle,
  footer,
}: {
  title: string;
  icon: string;
  rows: ChecklistRow[];
  empty: string;
  onToggle: (id: string) => void;
  footer?: React.ReactNode;
}) {
  return (
    <Tile title={title} icon={icon} percent={percentOf(rows)}>
      {rows.length === 0 ? (
        <p className="py-3 text-sm text-ink-mute">{empty}</p>
      ) : (
        <ul className="-mx-2 space-y-0.5">
          {rows.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                onClick={() => onToggle(r.id)}
                aria-pressed={r.done}
                className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-sage-50"
              >
                <Check checked={r.done} />
                <span className="min-w-0 flex-1">
                  <span className={`block truncate text-sm ${r.done ? "text-ink-mute line-through" : "text-ink"}`}>{r.title}</span>
                  {r.sub && <span className="text-xs text-ink-mute">{r.sub}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {footer}
    </Tile>
  );
}
