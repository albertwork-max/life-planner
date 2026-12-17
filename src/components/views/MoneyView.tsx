"use client";

import { createId } from "@/lib/id";
import { usePlanner } from "@/lib/planner-store";
import { makeInitialMoney } from "@/lib/mock-data";
import { getLists } from "@/lib/money-categories";
import { formatPLN, parseAmount, toISODate } from "@/lib/money";
import type { MoneyState, Transaction } from "@/lib/types";
import BudgetPanel from "../money/BudgetPanel";
import ShoppingPanel from "../money/ShoppingPanel";
import Card from "../Card";
import ViewHeader from "../ViewHeader";

export default function MoneyView({ now }: { now: Date | null }) {
  const { money: state, setMoney, replaceAll, core, showToast } = usePlanner();
  const patch = (p: Partial<MoneyState>) => setMoney((s) => ({ ...s, ...p }));
  const today = now ?? new Date();
  const monthKey = toISODate(today).slice(0, 7);

  const lists = getLists(state);
  const month = state.transactions.filter((t) => t.date.startsWith(monthKey));
  const income = month.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = month.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expenses;
  const usage = state.budget > 0 ? expenses / state.budget : 0;
  const monthName = new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric" }).format(today);

  const addTx = (t: Omit<Transaction, "id">) => patch({ transactions: [{ ...t, id: createId() }, ...state.transactions] });
  const reset = () => {
    if (window.confirm("Przywrócić dane przykładowe? Twoje zmiany w tej sekcji zostaną utracone.")) replaceAll(core, makeInitialMoney(new Date()));
  };

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <ViewHeader id="money" title="Zakupy i wydatki" subtitle={`Budżet i lista zakupów · ${monthName}`} />
        <button onClick={reset} className="mb-6 rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm text-ink-soft transition hover:bg-sage-50">
          Przywróć dane przykładowe
        </button>
      </div>

      <div className="mb-5 grid gap-4 md:grid-cols-3">
        <Card className="bg-gradient-to-br from-sage-100 to-sage-50 md:row-span-1">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-sage-600">Saldo</p>
          <p className={`mt-1 font-serif text-4xl tabular-nums ${balance < 0 ? "text-clay-500" : "text-ink"}`}>{formatPLN(balance)}</p>
          <p className="mt-1 text-sm text-ink-soft">przychody − wydatki</p>
        </Card>
        <Card>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink-mute">Przychody (miesiąc)</p>
          <p className="mt-1 font-serif text-3xl tabular-nums text-sage-600">{formatPLN(income)}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink-mute">Wydatki (miesiąc)</p>
          <p className="mt-1 font-serif text-3xl tabular-nums">{formatPLN(expenses)}</p>
          <div
            role="progressbar"
            aria-valuenow={Math.round(usage * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            className="mt-3 h-2 overflow-hidden rounded-full bg-sage-100"
          >
            <div className={`h-full rounded-full transition-all ${usage > 1 ? "bg-clay-500" : "bg-sage-400"}`} style={{ width: `${Math.min(100, usage * 100)}%` }} />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-ink-mute">
            <span>{Math.round(usage * 100)}% budżetu</span>
            <label className="flex items-center gap-1">
              budżet
              <input
                defaultValue={state.budget}
                key={state.budget}
                inputMode="numeric"
                aria-label="Miesięczny budżet (zł)"
                onBlur={(e) => {
                  const v = parseAmount(e.target.value);
                  if (v > 0) patch({ budget: v });
                  else e.target.value = String(state.budget);
                }}
                className="w-16 rounded-lg border border-ink/10 bg-white px-1.5 py-0.5 text-right text-ink outline-none focus:border-sage-400"
              />
              zł
            </label>
          </div>
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <BudgetPanel
          transactions={state.transactions}
          lists={lists}
          monthKey={monthKey}
          onAdd={addTx}
          onDelete={(id) => {
            const idx = state.transactions.findIndex((t) => t.id === id);
            if (idx < 0) return;
            const tx = state.transactions[idx];
            patch({ transactions: state.transactions.filter((t) => t.id !== id) });
            showToast("Usunięto wpis", () =>
              setMoney((s) => {
                const transactions = [...s.transactions];
                transactions.splice(Math.min(idx, transactions.length), 0, tx);
                return { ...s, transactions };
              }),
            );
          }}
          colors={state.categoryColors ?? {}}
          onSetColor={(name, color) => patch({ categoryColors: { ...state.categoryColors, [name]: color } })}
          onAddCategory={(type, name, color) =>
            setMoney((s) => {
              const l = getLists(s);
              return { ...s, lists: { ...l, [type]: [...l[type], name] }, categoryColors: { ...s.categoryColors, [name]: color } };
            })
          }
        />
        <ShoppingPanel
          items={state.shopping}
          categories={lists.shopping}
          colors={state.categoryColors ?? {}}
          onChange={(shopping) => patch({ shopping })}
          onFinish={(amount) =>
            setMoney((s) => ({
                ...s,
                shopping: s.shopping.filter((i) => !i.done),
                transactions: [
                  { id: createId(), type: "expense", title: "Zakupy (z listy)", amount, date: toISODate(new Date()), category: getLists(s).expense.includes("Zakupy spożywcze") ? "Zakupy spożywcze" : getLists(s).expense[0] },
                  ...s.transactions,
                ],
              }))
          }
        />
      </div>
    </>
  );
}
