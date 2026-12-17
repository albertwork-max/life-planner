"use client";

import { DEFAULT_QUOTE } from "@/lib/mock-data";
import { usePlanner } from "@/lib/planner-store";
import { SUBTITLE_FIELDS } from "@/lib/subtitles";
import Card from "../Card";

const field = "w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";
const reset = "mt-4 text-sm text-ink-mute transition hover:text-ink";

export function QuoteSection() {
  const p = usePlanner();
  const quote = p.core.prefs.quote;
  return (
    <Card title="Cytat na ekranie Dziś">
      <p className="mb-3 text-sm text-ink-soft">Wyświetlany na karcie powitania. Pusty tekst przywraca cytat domyślny.</p>
      <textarea
        key={quote}
        defaultValue={quote}
        rows={3}
        maxLength={240}
        aria-label="Cytat na ekranie Dziś"
        onBlur={(e) => p.setPrefs({ quote: e.target.value.trim() || DEFAULT_QUOTE })}
        className={`${field} resize-none`}
      />
      <button onClick={() => p.setPrefs({ quote: DEFAULT_QUOTE })} disabled={quote === DEFAULT_QUOTE} className={`${reset} disabled:opacity-40`}>
        Przywróć domyślny cytat
      </button>
    </Card>
  );
}

export function SubtitlesSection() {
  const p = usePlanner();
  const subs = p.core.prefs.subtitles;
  const save = (id: string, v: string) => {
    const next = { ...subs };
    if (v.trim()) next[id] = v.trim();
    else delete next[id];
    p.setPrefs({ subtitles: next });
  };
  return (
    <Card title="Podtytuły zakładek">
      <p className="mb-4 text-sm text-ink-soft">Krótkie opisy pod nagłówkami zakładek. Puste pole oznacza opis domyślny.</p>
      <div className="space-y-3">
        {SUBTITLE_FIELDS.map((f) => (
          <label key={f.id} className="block">
            <span className="mb-1 block text-xs text-ink-mute">{f.label}</span>
            <input
              key={subs[f.id] ?? ""}
              defaultValue={subs[f.id] ?? ""}
              placeholder={f.fallback}
              maxLength={120}
              aria-label={`Podtytuł: ${f.label}`}
              onBlur={(e) => save(f.id, e.target.value)}
              className={field}
            />
          </label>
        ))}
      </div>
      <button onClick={() => p.setPrefs({ subtitles: {} })} disabled={Object.keys(subs).length === 0} className={`${reset} disabled:opacity-40`}>
        Przywróć opisy domyślne
      </button>
    </Card>
  );
}
