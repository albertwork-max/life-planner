"use client";

import { useState } from "react";
import { EXPENSE_CATEGORIES, SHOPPING_CATEGORIES } from "@/lib/mock-data";
import { parseAmount, toISODate } from "@/lib/money";
import { usePlanner } from "@/lib/planner-store";
import Modal from "./Modal";

const field =
  "w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

function ProductForm({ onClose }: { onClose: () => void }) {
  const p = usePlanner();
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>(SHOPPING_CATEGORIES[0]);
  return (
    <Modal title="Produkt na listę zakupów" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          p.setMoney((m) => ({ ...m, shopping: [...m.shopping, { id: crypto.randomUUID(), name: name.trim(), category, done: false }] }));
          p.showToast(`Dodano do listy: ${name.trim()}`);
          onClose();
        }}
        className="grid gap-2"
      >
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Nazwa produktu…" aria-label="Nazwa produktu" className={field} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Kategoria produktu" className={field}>
          {SHOPPING_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button disabled={!name.trim()} className="mt-1 rounded-xl bg-sage-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sage-600 disabled:opacity-40">
          Dodaj do listy
        </button>
      </form>
    </Modal>
  );
}

function ExpenseForm({ onClose }: { onClose: () => void }) {
  const p = usePlanner();
  const cats = [...EXPENSE_CATEGORIES, ...p.money.customCategories.expense];
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(p.todayISO || toISODate(new Date()));
  const [category, setCategory] = useState(cats[0]);
  const [error, setError] = useState("");
  return (
    <Modal title="Nowy wydatek" onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const v = parseAmount(amount);
          if (!title.trim()) return setError("Wpisz tytuł.");
          if (!(v > 0)) return setError("Podaj kwotę większą od zera, np. 49,90.");
          p.setMoney((m) => ({ ...m, transactions: [{ id: crypto.randomUUID(), type: "expense", title: title.trim(), amount: v, date, category }, ...m.transactions] }));
          p.showToast("Dodano wydatek");
          onClose();
        }}
        className="grid grid-cols-2 gap-2"
      >
        <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tytuł, np. Zakupy Lidl" aria-label="Tytuł wydatku" className={`${field} col-span-2`} />
        <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="Kwota (zł)" aria-label="Kwota wydatku" className={field} />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Data wydatku" className={field} />
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Kategoria wydatku" className={`${field} col-span-2`}>
          {cats.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        {error && (
          <p role="alert" className="col-span-2 text-sm text-clay-500">
            {error}
          </p>
        )}
        <button className="col-span-2 mt-1 rounded-xl bg-sage-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sage-600">Dodaj wydatek</button>
      </form>
    </Modal>
  );
}

export default function QuickAdd() {
  const p = usePlanner();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<"product" | "expense" | null>(null);
  const items: [string, () => void][] = [
    ["Zadanie / wydarzenie", () => p.openAddEvent(p.todayISO)],
    ["Produkt na listę zakupów", () => setKind("product")],
    ["Wydatek", () => setKind("expense")],
  ];
  return (
    <>
      <div className="fixed bottom-20 right-4 z-30 flex flex-col items-end gap-2 lg:hidden">
        {open && (
          <div role="menu" className="rounded-2xl border border-ink/10 bg-white p-1.5 shadow-card">
            {items.map(([label, fn]) => (
              <button
                key={label}
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  fn();
                }}
                className="block w-full whitespace-nowrap rounded-xl px-4 py-2.5 text-left text-sm transition hover:bg-sage-50"
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Szybkie dodawanie"
          aria-expanded={open}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-sage-500 text-3xl leading-none text-white shadow-card transition hover:bg-sage-600"
        >
          <span className={`transition-transform ${open ? "rotate-45" : ""}`}>+</span>
        </button>
      </div>
      {kind === "product" && <ProductForm onClose={() => setKind(null)} />}
      {kind === "expense" && <ExpenseForm onClose={() => setKind(null)} />}
    </>
  );
}
