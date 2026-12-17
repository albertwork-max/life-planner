"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { CAT_KINDS, defaultLists, FALLBACK_CATEGORY, getLists, orphanCount, usageCount, type CatKind } from "@/lib/money-categories";
import { CATEGORY_PALETTE, categoryColor } from "@/lib/money";
import { usePlanner } from "@/lib/planner-store";
import type { MoneyState } from "@/lib/types";
import Card from "../Card";

const field = "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";
const plural = (n: number) => (n === 1 ? "wpis" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "wpisy" : "wpisów");

function Swatches({ value, onPick, label }: { value: string; onPick: (c: string) => void; label: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      {CATEGORY_PALETTE.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onPick(c)}
          aria-label={`Kolor ${c}`}
          aria-pressed={value === c}
          style={{ backgroundColor: c }}
          className={`h-6 w-6 rounded-full transition ${value === c ? "ring-2 ring-ink ring-offset-2 ring-offset-white" : "hover:scale-110"}`}
        />
      ))}
    </div>
  );
}

export default function MoneyCategoriesSection() {
  const p = usePlanner();
  const m = p.money;
  const [kind, setKind] = useState<CatKind>("expense");
  const lists = getLists(m);
  const names = lists[kind];
  const colors = m.categoryColors ?? {};
  const [colorFor, setColorFor] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState(CATEGORY_PALETTE[1]);

  const update = (fn: (s: MoneyState, l: ReturnType<typeof getLists>) => Partial<MoneyState>) => p.setMoney((s) => ({ ...s, ...fn(s, getLists(s)) }));
  const exists = (n: string, except?: string) => names.some((c) => c !== except && c.toLowerCase() === n.toLowerCase());

  function rename(old: string, raw: string) {
    const n = raw.trim();
    if (!n || n === old) return setError("");
    if (old === FALLBACK_CATEGORY) return;
    if (exists(n, old)) return setError(`Kategoria „${n}” już istnieje.`);
    setError("");
    update((s, l) => ({
      lists: { ...l, [kind]: l[kind].map((c) => (c === old ? n : c)) },
      transactions: kind === "shopping" ? s.transactions : s.transactions.map((t) => (t.type === kind && t.category === old ? { ...t, category: n } : t)),
      shopping: kind === "shopping" ? s.shopping.map((i) => (i.category === old ? { ...i, category: n } : i)) : s.shopping,
      categoryColors: { ...s.categoryColors, [n]: s.categoryColors?.[n] ?? categoryColor(old, s.categoryColors) },
    }));
  }
  function setColor(name: string, color: string) {
    update((s) => ({ categoryColors: { ...s.categoryColors, [name]: color } }));
  }
  function add(e: React.FormEvent) {
    e.preventDefault();
    const n = newName.trim();
    if (!n) return;
    if (exists(n)) return setError(`Kategoria „${n}” już istnieje.`);
    setError("");
    update((s, l) => ({ lists: { ...l, [kind]: [...l[kind], n] }, categoryColors: { ...s.categoryColors, [n]: newColor } }));
    setNewName("");
  }
  function confirmDelete(name: string) {
    // Usuwamy tylko z aktywnej listy – wpisy zachowują kwoty, daty, tytuły i swoją pierwotną kategorię; w podsumowaniach trafiają do „Inne”.
    const count = usageCount(m, kind, name);
    update((_s, l) => ({ lists: { ...l, [kind]: l[kind].filter((c) => c !== name) } }));
    setDeleting(null);
    p.showToast(count > 0 ? `Usunięto kategorię. Wpisy (${count}) zgrupowano w: ${FALLBACK_CATEGORY}` : "Usunięto kategorię");
  }
  function restore() {
    if (!window.confirm("Przywrócić domyślne kategorie i kolory? Wpisy z kategorii, których nie ma na domyślnej liście, zostaną zgrupowane w „Inne”.")) return;
    update(() => ({ lists: defaultLists(), categoryColors: {} }));
    setDeleting(null);
    setError("");
  }

  return (
    <Card title="Kategorie zakupów i wydatków">
      <p className="mb-4 text-sm text-ink-soft">Zmiany są od razu widoczne w formularzach, podsumowaniu i liście operacji. Zmiana nazwy aktualizuje istniejące wpisy.</p>
      <div className="mb-4 inline-flex rounded-full bg-cream-100 p-1" role="group" aria-label="Rodzaj kategorii">
        {CAT_KINDS.map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setKind(k);
              setDeleting(null);
              setColorFor(null);
              setError("");
            }}
            aria-pressed={kind === k}
            className={`rounded-full px-4 py-1.5 text-sm transition ${kind === k ? "bg-white shadow-card" : "text-ink-soft"}`}
          >
            {label}
          </button>
        ))}
      </div>

      <ul className="space-y-2">
        {names.map((name) => {
          const color = categoryColor(name, colors);
          const count = usageCount(m, kind, name);
          const canDelete = name !== FALLBACK_CATEGORY;
          const locked = name === FALLBACK_CATEGORY;
          return (
            <li key={`${kind}-${name}`} className="rounded-xl border border-ink/5 bg-white/70 px-3 py-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setColorFor(colorFor === name ? null : name)}
                  aria-label={`Zmień kolor kategorii: ${name}`}
                  aria-expanded={colorFor === name}
                  style={{ backgroundColor: color }}
                  className="h-6 w-6 shrink-0 rounded-full transition hover:scale-110"
                />
                <input
                  defaultValue={name}
                  aria-label={`Nazwa kategorii: ${name}`}
                  maxLength={40}
                  readOnly={locked}
                  onBlur={(e) => {
                    rename(name, e.target.value);
                    e.target.value = name;
                  }}
                  onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
                  className={`${field} min-w-0 flex-1 py-1.5`}
                />
                <span className="hidden shrink-0 text-xs text-ink-mute sm:inline">
                  {count} {plural(count)}
                </span>
                {canDelete ? (
                  <button
                    type="button"
                    onClick={() => setDeleting(deleting === name ? null : name)}
                    title="Usuń kategorię"
                    aria-label={`Usuń kategorię: ${name}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-mute transition hover:bg-clay-100 hover:text-clay-500"
                  >
                    <Trash2 size={15} />
                  </button>
                ) : (
                  <span className="w-7 shrink-0" title="Kategoria awaryjna – zawsze dostępna" />
                )}
              </div>
              {colorFor === name && (
                <div className="mt-2 pl-9">
                  <Swatches value={color} onPick={(c) => setColor(name, c)} label={`Kolor kategorii ${name}`} />
                </div>
              )}
              {deleting === name && (
                <div className="mt-3 rounded-xl bg-clay-100 p-3 text-sm">
                  <p className="mb-2">
                    {count > 0
                      ? `Kategoria zniknie z list wyboru. Wpisy w niej (${count}) zostaną zachowane z kwotami, datami i tytułami, a w podsumowaniach zgrupowane w „${FALLBACK_CATEGORY}”.`
                      : "Kategoria zniknie z list wyboru. Żadne wpisy nie zostaną usunięte."}
                  </p>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => confirmDelete(name)} className="rounded-xl bg-clay-500 px-4 py-2 text-sm font-medium text-white transition hover:opacity-90">
                      Usuń kategorię
                    </button>
                    <button type="button" onClick={() => setDeleting(null)} className="rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm text-ink-soft">
                      Anuluj
                    </button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {orphanCount(m, kind) > 0 && (
        <p className="mt-3 text-xs text-ink-mute">
          W „{FALLBACK_CATEGORY}” zgrupowano {orphanCount(m, kind)} {plural(orphanCount(m, kind))} z usuniętych kategorii.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-clay-500">
          {error}
        </p>
      )}

      <form onSubmit={add} className="mt-5 space-y-3 border-t border-ink/5 pt-5">
        <p className="text-sm font-medium">Nowa kategoria</p>
        <div className="flex gap-2">
          <input value={newName} onChange={(e) => setNewName(e.target.value)} maxLength={40} placeholder="Nazwa, np. Książki" aria-label="Nazwa nowej kategorii finansowej" className={`${field} min-w-0 flex-1`} />
          <button disabled={!newName.trim()} className="rounded-xl bg-sage-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-600 disabled:opacity-40">
            Dodaj
          </button>
        </div>
        <Swatches value={newColor} onPick={setNewColor} label="Kolor nowej kategorii" />
      </form>

      <button onClick={restore} className="mt-5 text-sm text-ink-mute transition hover:text-ink">
        Przywróć domyślne kategorie
      </button>
    </Card>
  );
}
