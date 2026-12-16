import type { Category } from "./types";

/** Paleta łagodnych kolorów dopasowanych do jasnego, kremowego tła. */
export const CATEGORY_COLORS = [
  { name: "Szałwia", hex: "#86a275" },
  { name: "Piasek", hex: "#c9a24a" },
  { name: "Terakota", hex: "#cf7f5c" },
  { name: "Oliwka", hex: "#7d8140" },
  { name: "Błękit", hex: "#6f93b0" },
  { name: "Szarość", hex: "#8a928c" },
  { name: "Śliwka", hex: "#a2708f" },
  { name: "Morski", hex: "#5f9c93" },
];

export function findCategory(cats: Category[], id: string): Category {
  return cats.find((c) => c.id === id) ?? { id, name: "Bez kategorii", color: "#8a928c" };
}

/** Kolor z przezroczystością (hex + alfa) – tło etykiet i kart. */
export const tint = (hex: string, alpha = 0.16) => `${hex}${Math.round(alpha * 255).toString(16).padStart(2, "0")}`;

/** Przyciemnia kolor w stronę grafitu, aby tekst na jasnym tle był czytelny. */
export function darken(hex: string, amount = 0.5): string {
  return `color-mix(in srgb, ${hex} ${Math.round((1 - amount) * 100)}%, rgb(var(--c-ink)))`;
}
