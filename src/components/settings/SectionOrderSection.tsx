"use client";

import { usePlanner } from "@/lib/planner-store";
import { orderSections, SECTIONS } from "@/lib/sections";
import Card from "../Card";

export default function SectionOrderSection() {
  const p = usePlanner();
  const list = orderSections(p.core.navOrder);
  const move = (i: number, dir: -1 | 1) => {
    const ids = list.map((s) => s.id);
    const j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    p.setNavOrder(ids);
  };
  const isDefault = list.every((s, i) => s.id === SECTIONS[i].id);
  const arrow = "flex h-8 w-8 items-center justify-center rounded-lg border border-ink/10 bg-white text-ink-soft transition hover:bg-sage-50 disabled:cursor-not-allowed disabled:opacity-30";

  return (
    <Card title="Kolejność sekcji">
      <p className="mb-4 text-sm text-ink-soft">Przesuwaj sekcje strzałkami – menu boczne i dolny pasek od razu odzwierciedlą nowy układ. Ustawienia zawsze zostają na końcu.</p>
      <ol className="space-y-2">
        {list.map((s, i) => (
          <li key={s.id} className="flex items-center gap-3 rounded-xl border border-ink/5 bg-white/60 px-3 py-2">
            <span className="w-5 text-center text-ink-mute">{s.icon}</span>
            <span className="flex-1 text-[15px]">{s.label}</span>
            <button onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Przesuń w górę: ${s.label}`} className={arrow}>
              ▲
            </button>
            <button onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label={`Przesuń w dół: ${s.label}`} className={arrow}>
              ▼
            </button>
          </li>
        ))}
      </ol>
      <button
        onClick={() => p.setNavOrder(SECTIONS.map((s) => s.id))}
        disabled={isDefault}
        className="mt-4 text-sm text-sage-600 transition hover:text-sage-500 disabled:opacity-40"
      >
        Przywróć kolejność domyślną
      </button>
    </Card>
  );
}
