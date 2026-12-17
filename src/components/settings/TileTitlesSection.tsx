"use client";

import { DEFAULT_PREFS } from "@/lib/mock-data";
import { usePlanner } from "@/lib/planner-store";
import Card from "../Card";

const field = "w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

export default function TileTitlesSection() {
  const p = usePlanner();
  const titles = p.core.prefs.tileTitles;
  const save = (i: number, v: string) => {
    const next = [...titles] as [string, string, string];
    next[i] = v.trim() || DEFAULT_PREFS.tileTitles[i];
    p.setPrefs({ tileTitles: next });
  };
  return (
    <Card title="Kafelki ekranu Dziś">
      <p className="mb-4 text-sm text-ink-soft">Własne nazwy trzech głównych kafelków. Puste pole przywraca nazwę domyślną.</p>
      <div className="space-y-3">
        {["Kafelek 1", "Kafelek 2", "Kafelek 3"].map((label, i) => (
          <label key={label} className="block">
            <span className="mb-1 block text-xs text-ink-mute">{label}</span>
            <input
              key={titles[i]}
              defaultValue={titles[i]}
              maxLength={40}
              aria-label={`Tytuł: ${label.toLowerCase()}`}
              onBlur={(e) => {
                save(i, e.target.value);
                e.target.value = e.target.value.trim() || DEFAULT_PREFS.tileTitles[i];
              }}
              className={field}
            />
          </label>
        ))}
      </div>
      <button onClick={() => p.setPrefs({ tileTitles: DEFAULT_PREFS.tileTitles })} className="mt-4 text-sm text-ink-mute transition hover:text-ink">
        Przywróć nazwy domyślne
      </button>
    </Card>
  );
}
