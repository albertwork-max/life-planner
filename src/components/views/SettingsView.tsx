"use client";

import { DURATIONS, durationLabel } from "@/lib/events";
import { parseAmount } from "@/lib/money";
import { usePlanner } from "@/lib/planner-store";
import Card from "../Card";
import BackupSection from "../settings/BackupSection";
import CategoriesSection from "../settings/CategoriesSection";
import NoteGroupsSection from "../settings/NoteGroupsSection";
import MoneyCategoriesSection from "../settings/MoneyCategoriesSection";
import { QuoteSection, SubtitlesSection } from "../settings/TextsSection";
import TileTitlesSection from "../settings/TileTitlesSection";
import SectionOrderSection from "../settings/SectionOrderSection";
import ViewHeader from "../ViewHeader";

const field =
  "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

export default function SettingsView() {
  const p = usePlanner();
  return (
    <>
      <ViewHeader id="settings" title="Ustawienia" subtitle="Kategorie wydarzeń, preferencje planera oraz kopia zapasowa danych." />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <CategoriesSection />
          <NoteGroupsSection />
          <MoneyCategoriesSection />
        </div>
        <div className="space-y-5">
          <Card title="Preferencje planera">
            <div className="space-y-4">
              <label className="block">
                <span className="mb-1 block text-sm">Domyślny czas trwania nowego wydarzenia</span>
                <select
                  value={p.core.prefs.defaultDuration}
                  onChange={(e) => p.setPrefs({ defaultDuration: Number(e.target.value) })}
                  aria-label="Domyślny czas trwania"
                  className={`${field} w-full`}
                >
                  {(DURATIONS.includes(p.core.prefs.defaultDuration) ? DURATIONS : [...DURATIONS, p.core.prefs.defaultDuration].sort((a, b) => a - b)).map((d) => (
                    <option key={d} value={d}>
                      {durationLabel(d)}
                    </option>
                  ))}
                </select>
              </label>
              <div role="radiogroup" aria-label="Motyw">
                <span className="mb-1 block text-sm">Motyw</span>
                <div className="grid grid-cols-3 gap-1 rounded-xl border border-ink/10 bg-cream-100 p-1">
                  {([["light", "Jasny"], ["dark", "Ciemny"], ["system", "System"]] as const).map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={p.core.prefs.theme === v}
                      onClick={() => p.setPrefs({ theme: v })}
                      className={`rounded-lg px-3 py-1.5 text-sm transition ${
                        p.core.prefs.theme === v ? "bg-sage-500 font-medium text-white shadow-card" : "text-ink-soft hover:bg-sage-50"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block">
                <span className="mb-1 block text-sm">Miesięczny budżet (zakupy i wydatki)</span>
                <span className="flex items-center gap-2">
                  <input
                    key={p.money.budget}
                    defaultValue={p.money.budget}
                    inputMode="numeric"
                    aria-label="Miesięczny budżet (zł)"
                    onBlur={(e) => {
                      const v = parseAmount(e.target.value);
                      if (v > 0) p.setMoney((m) => ({ ...m, budget: v }));
                      else e.target.value = String(p.money.budget);
                    }}
                    className={`${field} w-32 text-right`}
                  />
                  <span className="text-sm text-ink-mute">zł</span>
                </span>
              </label>
            </div>
          </Card>
          <TileTitlesSection />
          <QuoteSection />
          <SubtitlesSection />
          <SectionOrderSection />
          <BackupSection />
        </div>
      </div>
    </>
  );
}
