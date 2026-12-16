"use client";

import { useState } from "react";
import { buildBackup, parseBackup, summarize, type ParsedBackup } from "@/lib/backup";
import { usePlanner } from "@/lib/planner-store";
import Card from "../Card";

export default function BackupSection() {
  const p = usePlanner();
  const [pending, setPending] = useState<ParsedBackup | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [done, setDone] = useState("");
  const btn = "rounded-xl px-4 py-2.5 text-sm font-medium transition";

  function download() {
    const blob = new Blob([JSON.stringify(buildBackup(p.core, p.money), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `life-planner-kopia-${p.todayISO}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setDone("Kopia zapasowa została pobrana.");
  }

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    setDone("");
    if (!file) return;
    setPending(parseBackup(await file.text()));
  }

  return (
    <Card title="Dane i kopia zapasowa">
      <div className="space-y-6">
        <section>
          <h3 className="font-medium">Pobierz kopię zapasową</h3>
          <p className="mb-3 text-sm text-ink-soft">Zapisuje wydarzenia, kategorie, nawyki, notatki, zakupy i wydatki do pliku .json.</p>
          <button onClick={download} className={`${btn} bg-sage-500 text-white hover:bg-sage-600`}>
            Pobierz kopię zapasową (.json)
          </button>
        </section>

        <section className="border-t border-ink/5 pt-5">
          <h3 className="font-medium">Wczytaj kopię</h3>
          <p className="mb-3 text-sm text-ink-soft">Plik zostanie sprawdzony, a przed nadpisaniem zobaczysz podgląd.</p>
          <label className={`${btn} inline-block cursor-pointer border border-ink/10 bg-white text-ink-soft hover:bg-sage-50`}>
            Wybierz plik .json
            <input type="file" accept=".json,application/json" onChange={pick} className="sr-only" aria-label="Wczytaj kopię zapasową" />
          </label>

          {pending && !pending.ok && (
            <p role="alert" className="mt-3 rounded-xl bg-clay-100 px-4 py-3 text-sm text-clay-500">
              {pending.error}
            </p>
          )}
          {pending?.ok && (
            <div className="mt-3 rounded-xl bg-sage-50 p-4">
              <p className="mb-2 text-sm text-ink-soft">
                Kopia{pending.exportedAt && <> z {new Intl.DateTimeFormat("pl-PL", { dateStyle: "long", timeStyle: "short" }).format(new Date(pending.exportedAt))}</>} zawiera:
              </p>
              <ul className="mb-3 space-y-0.5 text-sm">
                {summarize(pending.core, pending.money).map(([l, n]) => (
                  <li key={l} className="flex justify-between">
                    <span>{l}</span>
                    <span className="tabular-nums">{n}</span>
                  </li>
                ))}
              </ul>
              <p className="mb-3 text-xs text-clay-500">Wczytanie nadpisze Twoje obecne dane lokalne.</p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    p.replaceAll(pending.core, pending.money);
                    setPending(null);
                    setDone("Kopia została wczytana.");
                  }}
                  className={`${btn} bg-sage-500 text-white hover:bg-sage-600`}
                >
                  Nadpisz dane lokalne
                </button>
                <button onClick={() => setPending(null)} className={`${btn} border border-ink/10 bg-white text-ink-soft`}>
                  Anuluj
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="border-t border-ink/5 pt-5">
          <h3 className="font-medium">Przywróć dane testowe</h3>
          <p className="mb-3 text-sm text-ink-soft">Usuwa Twoje zmiany i wraca do przykładowych danych (razem z kategoriami i preferencjami).</p>
          {confirmReset ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-clay-500">Na pewno? Dane lokalne zostaną nadpisane.</span>
              <button
                onClick={() => {
                  p.resetAll();
                  setConfirmReset(false);
                  setDone("Przywrócono dane testowe.");
                }}
                className={`${btn} bg-clay-500 text-white`}
              >
                Tak, przywróć
              </button>
              <button onClick={() => setConfirmReset(false)} className={`${btn} border border-ink/10 bg-white text-ink-soft`}>
                Anuluj
              </button>
            </div>
          ) : (
            <button onClick={() => setConfirmReset(true)} className={`${btn} border border-ink/10 bg-white text-ink-soft hover:bg-sage-50`}>
              Przywróć dane testowe
            </button>
          )}
        </section>

        {done && (
          <p role="status" className="text-sm text-sage-600">
            {done}
          </p>
        )}
      </div>
    </Card>
  );
}
