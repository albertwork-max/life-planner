"use client";

import { darken, tint } from "@/lib/categories";
import { usePlanner } from "@/lib/planner-store";

/** Chipy kategorii z podglądem koloru – wybór jednym kliknięciem. */
export function CategoryPicker({ value, onChange }: { value: string; onChange: (id: string) => void }) {
  const p = usePlanner();
  const cats = p.core.categories.some((c) => c.id === value) ? p.core.categories : [...p.core.categories, p.category(value)];
  return (
    <div role="radiogroup" aria-label="Kategoria" className="flex flex-wrap gap-1.5">
      {cats.map((c) => {
        const on = c.id === value;
        return (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(c.id)}
            style={on ? { backgroundColor: tint(c.color, 0.22), borderColor: c.color, color: darken(c.color, 0.55) } : undefined}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition ${on ? "font-medium" : "border-ink/10 bg-white text-ink-soft hover:bg-sage-50"}`}
          >
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.color }} />
            {c.name}
          </button>
        );
      })}
    </div>
  );
}

/** Lista rozwijana z kropką koloru wybranej kategorii (do wąskich formularzy). */
export function CategorySelect({ value, onChange, className = "" }: { value: string; onChange: (id: string) => void; className?: string }) {
  const p = usePlanner();
  const cats = p.core.categories.some((c) => c.id === value) ? p.core.categories : [...p.core.categories, p.category(value)];
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full" style={{ backgroundColor: p.category(value).color }} />
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Kategoria" className={`${className} w-full pl-8`}>
        {cats.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    </div>
  );
}
