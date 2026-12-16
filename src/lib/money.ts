const pln = new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN" });
export const formatPLN = (n: number) => pln.format(n);

export function parseAmount(s: string): number {
  let t = s.replace(/zł|pln/gi, "").replace(/\s/g, "");
  // "1.200,50" -> "1200,50"; "1,200.50" -> "1200.50"
  if (t.includes(",") && t.includes(".")) {
    t = t.lastIndexOf(",") > t.lastIndexOf(".") ? t.replace(/\./g, "") : t.replace(/,/g, "");
  }
  const n = Number(t.replace(",", "."));
  return Number.isFinite(n) && t !== "" ? Math.round(n * 100) / 100 : NaN;
}

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export const CATEGORY_PALETTE = ["#5f9a4f", "#e07a4f", "#3f86c4", "#d9a420", "#8a63c7", "#d95b83", "#2fa294", "#6f7f8f"];

const BUILTIN_COLORS: Record<string, string> = {
  "Zakupy spożywcze": CATEGORY_PALETTE[0],
  "Dom i rachunki": CATEGORY_PALETTE[2],
  Transport: CATEGORY_PALETTE[3],
  "Zdrowie i ruch": CATEGORY_PALETTE[6],
  "Praca / Gabinet": CATEGORY_PALETTE[4],
  Rozrywka: CATEGORY_PALETTE[5],
  Konsultacje: CATEGORY_PALETTE[0],
  Jadłospisy: CATEGORY_PALETTE[3],
  Wypłata: CATEGORY_PALETTE[2],
  Inne: CATEGORY_PALETTE[7],
};

export function categoryColor(name: string, custom?: Record<string, string>): string {
  if (custom?.[name]) return custom[name];
  if (BUILTIN_COLORS[name]) return BUILTIN_COLORS[name];
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return CATEGORY_PALETTE[h % CATEGORY_PALETTE.length];
}
