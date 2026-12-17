"use client";

import { useState } from "react";
import { effectiveCategory, isOrphan } from "@/lib/money-categories";
import { CATEGORY_PALETTE, categoryColor, formatPLN, parseAmount, toISODate } from "@/lib/money";
import type { MoneyLists, Transaction } from "@/lib/types";
import Card from "../Card";

const field =
  "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";
const NEW = "__new__";
type Filter = "all" | "expense" | "income";

export default function BudgetPanel({
  transactions,
  lists,
  monthKey,
  onAdd,
  onDelete,
  onAddCategory,
  colors,
  onSetColor,
}: {
  transactions: Transaction[];
  lists: MoneyLists;
  monthKey: string;
  onAdd: (t: Omit<Transaction, "id">) => void;
  onDelete: (id: string) => void;
  onAddCategory: (type: "expense" | "income", name: string, color: string) => void;
  colors: Record<string, string>;
  onSetColor: (name: string, color: string) => void;
}) {
  const [type, setType] = useState<"expense" | "income">("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => toISODate(new Date()));
  const [category, setCategory] = useState<string>(lists.expense[0]);
  const [newCat, setNewCat] = useState("");
  const [newColor, setNewColor] = useState(CATEGORY_PALETTE[1]);
  const [filter, setFilter] = useState<Filter>("all");
  const [error, setError] = useState("");

  const cats = type === "expense" ? lists.expense : lists.income;
  // Kategoria mogła zostać zmieniona/usunięta w Ustawieniach – wtedy wybieramy pierwszą dostępną.
  const selected = category === NEW || cats.includes(category) ? category : cats[0];
  const value = parseAmount(amount);
  const creating = selected === NEW;

  function switchType(t: "expense" | "income") {
    setType(t);
    setCategory((t === "expense" ? lists.expense : lists.income)[0]);
  }
  function saveCategory() {
    const n = newCat.trim();
    if (!n) return;
    const exists = cats.find((c) => c.toLowerCase() === n.toLowerCase());
    if (!exists) onAddCategory(type, n, newColor);
    setCategory(exists ?? n);
    setNewCat("");
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (creating) return setError("Zapisz najpierw nową kategorię albo wybierz istniejącą.");
    if (!title.trim()) return setError("Wpisz tytuł.");
    if (!(value > 0)) return setError("Podaj kwotę większą od zera, np. 49,90.");
    if (!date) return setError("Wybierz datę.");
    setError("");
    onAdd({ type, title: title.trim(), amount: value, date, category: selected });
    setTitle("");
    setAmount("");
  }

  const month = transactions.filter((t) => t.date.startsWith(monthKey));
  const byCat = Object.entries(
    month.filter((t) => t.type === "expense").reduce<Record<string, number>>((m, t) => {
      const c = effectiveCategory(lists.expense, t.category); // usunięte kategorie → „Inne”, suma bez zmian
      m[c] = (m[c] ?? 0) + t.amount;
      return m;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const expTotal = byCat.reduce((s, [, v]) => s + v, 0);

  const list = transactions
    .filter((t) => filter === "all" || t.type === filter)
    .sort((a, b) => b.date.localeCompare(a.date));
  const fmtDate = (d: string) => new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "short" }).format(new Date(`${d}T12:00:00`));

  return (
    <div className="space-y-5">
      <Card title="Nowa transakcja">
        <div className="mb-4 inline-flex rounded-full bg-cream-100 p-1" role="group" aria-label="Typ transakcji">
          {(["expense", "income"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => switchType(t)}
              aria-pressed={type === t}
              className={`rounded-full px-5 py-1.5 text-sm transition ${type === t ? "bg-white shadow-card" : "text-ink-soft"}`}
            >
              {t === "expense" ? "Wydatek" : "Przychód"}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="grid grid-cols-2 gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={type === "expense" ? "Tytuł, np. Zakupy Lidl" : "Tytuł, np. Konsultacja + jadłospis – Anna K."}
            aria-label="Tytuł"
            className={`${field} col-span-2`}
          />
          <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="Kwota (zł)" aria-label="Kwota" className={field} />
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Data" className={field} />
          <select value={selected} onChange={(e) => setCategory(e.target.value)} aria-label="Kategoria" className={`${field} col-span-2`}>
            {cats.map((c) => (
              <option key={c}>{c}</option>
            ))}
            <option value={NEW}>+ Dodaj własną kategorię</option>
          </select>
          {creating && (
            <div className="col-span-2 flex flex-wrap gap-2">
              <input
                autoFocus
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    saveCategory();
                  }
                }}
                placeholder="Nazwa nowej kategorii"
                aria-label="Nazwa nowej kategorii"
                className={`${field} min-w-0 flex-1`}
              />
              <button type="button" onClick={saveCategory} disabled={!newCat.trim()} className="rounded-xl bg-sage-100 px-4 py-2 text-sm text-sage-600 transition hover:bg-sage-200 disabled:opacity-40">
                Zapisz
              </button>
              <div className="flex w-full items-center gap-2" role="group" aria-label="Kolor nowej kategorii">
                <span className="text-xs text-ink-mute">Kolor:</span>
                {CATEGORY_PALETTE.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColor(c)}
                    aria-label={`Kolor ${c}`}
                    aria-pressed={newColor === c}
                    style={{ backgroundColor: c }}
                    className={`h-6 w-6 rounded-full transition ${newColor === c ? "ring-2 ring-ink ring-offset-2 ring-offset-white" : "hover:scale-110"}`}
                  />
                ))}
              </div>
            </div>
          )}
          {error && (
            <p role="alert" className="col-span-2 text-sm text-clay-500">
              {error}
            </p>
          )}
          <button className="col-span-2 rounded-xl bg-sage-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sage-600">
            Dodaj {type === "expense" ? "wydatek" : "przychód"}
          </button>
        </form>
      </Card>

      <Card title="Wydatki wg kategorii" aside={<span className="text-sm text-ink-mute">ten miesiąc</span>}>
        {byCat.length === 0 ? (
          <p className="py-4 text-center text-sm text-ink-mute">Brak wydatków w tym miesiącu.</p>
        ) : (
          <>
            <div className="flex h-3 overflow-hidden rounded-full bg-sage-100" aria-hidden>
              {byCat.map(([c, v]) => (
                <div key={c} style={{ width: `${(v / expTotal) * 100}%`, backgroundColor: categoryColor(c, colors) }} />
              ))}
            </div>
            <ul className="mt-4 space-y-2">
              {byCat.map(([c, v]) => (
                <li key={c} className="flex items-center gap-3 text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      const cur = categoryColor(c, colors);
                      onSetColor(c, CATEGORY_PALETTE[(CATEGORY_PALETTE.indexOf(cur) + 1) % CATEGORY_PALETTE.length]);
                    }}
                    aria-label={`Zmień kolor kategorii: ${c}`}
                    title="Kliknij, aby zmienić kolor"
                    style={{ backgroundColor: categoryColor(c, colors) }}
                    className="h-3.5 w-3.5 shrink-0 rounded-full transition hover:scale-125"
                  />
                  <span className="flex-1">{c}</span>
                  <span className="text-ink-mute">{Math.round((v / expTotal) * 100)}%</span>
                  <span className="w-24 text-right tabular-nums">{formatPLN(v)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>

      <Card
        title="Ostatnie operacje"
        aside={
          <div className="inline-flex rounded-full bg-cream-100 p-0.5 text-xs" role="group" aria-label="Filtr operacji">
            {([["all", "Wszystkie"], ["expense", "Wydatki"], ["income", "Przychody"]] as const).map(([k, l]) => (
              <button key={k} onClick={() => setFilter(k)} aria-pressed={filter === k} className={`rounded-full px-3 py-1 transition ${filter === k ? "bg-white shadow-card" : "text-ink-soft"}`}>
                {l}
              </button>
            ))}
          </div>
        }
      >
        {list.length === 0 ? (
          <p className="py-6 text-center text-sm text-ink-mute">Brak operacji.</p>
        ) : (
          <ul className="-mx-2 max-h-96 divide-y divide-ink/5 overflow-y-auto">
            {list.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-2 py-3">
                <span className="w-14 shrink-0 text-xs text-ink-mute">{fmtDate(t.date)}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px]">{t.title}</span>
                  <span className="flex items-center gap-1.5 text-xs text-ink-mute">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: categoryColor(effectiveCategory(lists[t.type], t.category), colors) }} />
                    {isOrphan(lists[t.type], t.category) ? `${effectiveCategory(lists[t.type], t.category)} (dawniej: ${t.category})` : t.category}
                  </span>
                </span>
                <span className={`shrink-0 text-sm font-medium tabular-nums ${t.type === "income" ? "text-sage-600" : "text-red-600"}`}>
                  {t.type === "income" ? "+" : "−"}
                  {formatPLN(t.amount)}
                </span>
                <button onClick={() => onDelete(t.id)} aria-label={`Usuń: ${t.title}`} className="px-1 text-ink-mute transition hover:text-clay-500">
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
