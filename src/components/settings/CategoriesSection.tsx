"use client";

import { useState } from "react";
import { CATEGORY_COLORS } from "@/lib/categories";
import { usePlanner } from "@/lib/planner-store";
import type { Category } from "@/lib/types";
import Card from "../Card";

const field =
  "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

function Palette({ value, onPick, label }: { value: string; onPick: (hex: string) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
      {CATEGORY_COLORS.map((c) => (
        <button
          key={c.hex}
          type="button"
          role="radio"
          aria-checked={value === c.hex}
          aria-label={c.name}
          title={c.name}
          onClick={() => onPick(c.hex)}
          style={{ backgroundColor: c.hex }}
          className={`h-7 w-7 rounded-full transition ${value === c.hex ? "ring-2 ring-ink ring-offset-2 ring-offset-white" : "hover:scale-110"}`}
        />
      ))}
    </div>
  );
}

function Row({ cat, count }: { cat: Category; count: number }) {
  const p = usePlanner();
  const others = p.core.categories.filter((c) => c.id !== cat.id);
  const [name, setName] = useState(cat.name);
  const [palette, setPalette] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [repl, setRepl] = useState(others[0]?.id ?? "");
  const [error, setError] = useState("");

  function commit() {
    const n = name.trim();
    if (!n) return setName(cat.name);
    if (n === cat.name) return;
    if (others.some((c) => c.name.toLowerCase() === n.toLowerCase())) {
      setError("Kategoria o takiej nazwie już istnieje.");
      return setName(cat.name);
    }
    setError("");
    p.updateCategory(cat.id, { name: n });
  }

  return (
    <li className="rounded-xl border border-ink/5 bg-white/60 p-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setPalette((o) => !o)}
          aria-expanded={palette}
          aria-label={`Zmień kolor kategorii ${cat.name}`}
          title="Zmień kolor"
          style={{ backgroundColor: cat.color }}
          className="h-8 w-8 shrink-0 rounded-full ring-offset-2 ring-offset-white transition hover:ring-2 hover:ring-sage-300"
        />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && (e.currentTarget.blur(), undefined)}
          aria-label={`Nazwa kategorii ${cat.name}`}
          className={`${field} min-w-0 flex-1`}
        />
        <span className="hidden shrink-0 text-xs text-ink-mute sm:inline">
          {count} {count === 1 ? "wydarzenie" : count >= 2 && count <= 4 ? "wydarzenia" : "wydarzeń"}
        </span>
        <button
          type="button"
          onClick={() => setConfirm((o) => !o)}
          disabled={others.length === 0}
          title={others.length === 0 ? "Musi zostać co najmniej jedna kategoria" : "Usuń kategorię"}
          aria-label={`Usuń kategorię ${cat.name}`}
          className="shrink-0 px-2 py-1 text-ink-mute transition hover:text-clay-500 disabled:cursor-not-allowed disabled:opacity-30"
        >
          ✕
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-clay-500">
          {error}
        </p>
      )}
      {palette && (
        <div className="mt-3">
          <Palette value={cat.color} onPick={(hex) => p.updateCategory(cat.id, { color: hex })} label={`Kolor kategorii ${cat.name}`} />
        </div>
      )}
      {confirm && others.length > 0 && (
        <div className="mt-3 rounded-xl bg-clay-100/60 p-3 text-sm">
          <p className="mb-2">
            {count > 0 ? (
              <>
                Wydarzenia z tej kategorii ({count}) zostaną przeniesione do:
              </>
            ) : (
              <>Usunąć kategorię „{cat.name}”?</>
            )}
          </p>
          {count > 0 && (
            <select value={repl} onChange={(e) => setRepl(e.target.value)} aria-label="Kategoria zastępcza" className={`${field} mb-2 w-full`}>
              {others.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          <div className="flex gap-2">
            <button onClick={() => p.deleteCategory(cat.id, repl)} className="rounded-xl bg-clay-500 px-4 py-2 text-sm font-medium text-white">
              Usuń kategorię
            </button>
            <button onClick={() => setConfirm(false)} className="rounded-xl border border-ink/10 bg-white px-4 py-2 text-sm text-ink-soft">
              Anuluj
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function CategoriesSection() {
  const p = usePlanner();
  const cats = p.core.categories;
  const [name, setName] = useState("");
  const [color, setColor] = useState<string>(() => CATEGORY_COLORS.find((c) => !cats.some((x) => x.color === c.hex))?.hex ?? CATEGORY_COLORS[0].hex);
  const [error, setError] = useState("");

  function add(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return setError("Wpisz nazwę kategorii.");
    if (cats.some((c) => c.name.toLowerCase() === n.toLowerCase())) return setError("Kategoria o takiej nazwie już istnieje.");
    p.addCategory(n, color);
    setName("");
    setError("");
    setColor(CATEGORY_COLORS.find((c) => c.hex !== color && !cats.some((x) => x.color === c.hex))?.hex ?? color);
  }

  return (
    <Card title="Kategorie wydarzeń">
      <p className="mb-4 text-sm text-ink-soft">Kolory kategorii widać w kalendarzu, na listach zadań i w filtrach. Kliknij kolorowe kółko, aby zmienić kolor.</p>
      <ul className="space-y-2.5">
        {cats.map((c) => (
          <Row key={c.id} cat={c} count={p.core.events.filter((e) => e.tag === c.id).length} />
        ))}
      </ul>
      <form onSubmit={add} className="mt-5 space-y-3 border-t border-ink/5 pt-5">
        <p className="text-sm font-medium">Nowa kategoria</p>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nazwa, np. Szkolenia" aria-label="Nazwa nowej kategorii" className={`${field} w-full`} />
        <Palette value={color} onPick={setColor} label="Kolor nowej kategorii" />
        {error && (
          <p role="alert" className="text-sm text-clay-500">
            {error}
          </p>
        )}
        <button className="rounded-xl bg-sage-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sage-600">Dodaj kategorię</button>
      </form>
    </Card>
  );
}
