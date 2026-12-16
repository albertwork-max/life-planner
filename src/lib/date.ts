export function formatPolishDate(date: Date): { weekday: string; full: string } {
  const weekday = new Intl.DateTimeFormat("pl-PL", { weekday: "long" }).format(date);
  const full = new Intl.DateTimeFormat("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
  return { weekday, full };
}
