"use client";

import { createId } from "@/lib/id";
import { useState } from "react";
import { QUICK_ITEMS } from "@/lib/mock-data";
import { effectiveCategory, isOrphan } from "@/lib/money-categories";
import { categoryColor, parseAmount } from "@/lib/money";
import type { ShoppingItem } from "@/lib/types";
import Card from "../Card";
import Check from "../Check";

const field =
  "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

export default function ShoppingPanel({
  items,
  categories,
  colors,
  onChange,
  onFinish,
}: {
  items: ShoppingItem[];
  categories: string[];
  colors: Record<string, string>;
  onChange: (items: ShoppingItem[]) => void;
  onFinish: (amount: number) => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(categories[0]);
  // Kategoria mogła zostać zmieniona/usunięta w Ustawieniach – wtedy wybieramy pierwszą dostępną.
  const selected = categories.includes(category) ? category : categories[0];
  const [finishing, setFinishing] = useState(false);
  const [receipt, setReceipt] = useState("");

  const bought = items.filter((i) => i.done);

  function addItem(n: string, cat: string = selected) {
    onChange([...items, { id: createId(), name: n, category: cat, done: false }]);
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    addItem(name.trim(), selected);
    setName("");
  }
  const toggle = (id: string) => onChange(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  const remove = (id: string) => onChange(items.filter((i) => i.id !== id));

  function startFinish() {
    setReceipt("");
    setFinishing(true);
  }
  const receiptValue = parseAmount(receipt);
  function confirmFinish(e: React.FormEvent) {
    e.preventDefault();
    if (!(receiptValue > 0)) return;
    onFinish(receiptValue);
    setFinishing(false);
    setReceipt("");
  }

  const cats = categories; // produkty z usuniętych kategorii są grupowane w „Inne”
  const groupOf = (i: ShoppingItem) => effectiveCategory(categories, i.category);

  return (
    <Card
      title="Lista zakupów"
      aside={
        <span className="text-sm text-ink-mute">
          {bought.length}/{items.length}
        </span>
      }
    >
      <div className="mb-4 flex flex-wrap gap-2" aria-label="Stałe produkty">
        {QUICK_ITEMS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => addItem(q, categories.includes("Spożywcze") ? "Spożywcze" : categories[0])}
            className="rounded-full border border-sage-200 bg-sage-50 px-3 py-1 text-sm text-sage-600 transition hover:bg-sage-100"
          >
            + {q}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_auto_auto]">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nazwa produktu…" aria-label="Nazwa produktu" className={`${field} col-span-2 sm:col-span-1`} />
        <select value={selected} onChange={(e) => setCategory(e.target.value)} aria-label="Kategoria produktu" className={field}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button disabled={!name.trim()} className="col-span-2 rounded-xl bg-sage-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-600 disabled:opacity-40 sm:col-span-1">
          Dodaj
        </button>
      </form>

      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-ink-mute">Lista jest pusta – dodaj pierwszy produkt.</p>
      ) : (
        <div className="mt-5 space-y-4">
          {cats
            .filter((c) => items.some((i) => groupOf(i) === c))
            .map((c) => (
              <div key={c}>
                <p className="mb-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-sage-500">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: categoryColor(c, colors) }} />
                  {c}
                </p>
                <ul className="-mx-2">
                  {items
                    .filter((i) => groupOf(i) === c)
                    .map((i) => (
                      <li key={i.id} className="flex items-center rounded-xl transition hover:bg-sage-50">
                        <button onClick={() => toggle(i.id)} aria-pressed={i.done} className="flex flex-1 items-center gap-3 px-2 py-2 text-left">
                          <Check checked={i.done} />
                          <span className={`flex-1 text-[15px] ${i.done ? "text-ink-mute line-through" : ""}`}>
                            {i.name}
                            {isOrphan(categories, i.category) && <span className="ml-2 text-xs text-ink-mute">(dawniej: {i.category})</span>}
                          </span>
                        </button>
                        <button onClick={() => remove(i.id)} aria-label={`Usuń: ${i.name}`} className="px-3 py-2 text-ink-mute transition hover:text-clay-500">
                          ✕
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
        </div>
      )}

      <div className="mt-5 border-t border-ink/5 pt-5">
        {finishing ? (
          <form onSubmit={confirmFinish} className="rounded-xl bg-sage-50 p-4">
            <label htmlFor="receipt" className="text-sm text-ink-soft">
              Łączna kwota zakupów z paragonu (zł)
            </label>
            <div className="mt-2 flex gap-2">
              <input id="receipt" autoFocus value={receipt} onChange={(e) => setReceipt(e.target.value)} inputMode="decimal" placeholder="np. 84,30" className={`${field} min-w-0 flex-1`} />
              <button disabled={!(receiptValue > 0)} className="rounded-xl bg-sage-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-600 disabled:opacity-40">
                Zapisz
              </button>
              <button type="button" onClick={() => setFinishing(false)} className="rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm text-ink-soft">
                Anuluj
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={startFinish}
            className="w-full rounded-xl bg-sage-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sage-600"
          >
            Zakończ zakupy i dodaj do wydatków
          </button>
        )}
      </div>
    </Card>
  );
}
