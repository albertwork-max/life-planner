import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, SHOPPING_CATEGORIES } from "./mock-data";
import type { MoneyLists, MoneyState } from "./types";

export type CatKind = keyof MoneyLists;
export const CAT_KINDS: [CatKind, string][] = [
  ["expense", "Wydatki"],
  ["income", "Przychody"],
  ["shopping", "Zakupy"],
];

export const defaultLists = (): MoneyLists => ({
  expense: [...EXPENSE_CATEGORIES],
  income: [...INCOME_CATEGORIES],
  shopping: [...SHOPPING_CATEGORIES],
});
export const isDefaultCategory = (kind: CatKind, name: string) => defaultLists()[kind].includes(name);

/** Kategoria awaryjna: zawsze dostępna, nie można jej usunąć; trafiają do niej wpisy z usuniętych kategorii. */
export const FALLBACK_CATEGORY = "Inne";

/** Aktywne listy kategorii (z zawsze obecną kategorią „Inne”). Wpisy nie wpływają na listy. */
export function getLists(m: MoneyState): MoneyLists {
  const base: MoneyLists = m.lists ?? {
    expense: [...EXPENSE_CATEGORIES, ...m.customCategories.expense],
    income: [...INCOME_CATEGORIES, ...m.customCategories.income],
    shopping: [...SHOPPING_CATEGORIES],
  };
  const withFallback = (l: string[]) => (l.includes(FALLBACK_CATEGORY) ? l : [...l, FALLBACK_CATEGORY]);
  return { expense: withFallback(base.expense), income: withFallback(base.income), shopping: withFallback(base.shopping) };
}

/** Kategoria, pod którą wpis jest grupowany: własna, jeśli jest aktywna, w przeciwnym razie „Inne”. Kwoty i oryginalna nazwa we wpisie zostają bez zmian. */
export const effectiveCategory = (active: string[], name: string) => (active.includes(name) ? name : FALLBACK_CATEGORY);
export const isOrphan = (active: string[], name: string) => !active.includes(name);

/** Liczba wpisów zgrupowanych w „Inne” z powodu usuniętej kategorii. */
export function orphanCount(m: MoneyState, kind: CatKind): number {
  const active = getLists(m)[kind];
  return kind === "shopping"
    ? m.shopping.filter((i) => isOrphan(active, i.category)).length
    : m.transactions.filter((t) => t.type === kind && isOrphan(active, t.category)).length;
}

export function usageCount(m: MoneyState, kind: CatKind, name: string): number {
  const active = getLists(m)[kind];
  const eff = (c: string) => effectiveCategory(active, c);
  return kind === "shopping"
    ? m.shopping.filter((i) => eff(i.category) === name).length
    : m.transactions.filter((t) => t.type === kind && eff(t.category) === name).length;
}
