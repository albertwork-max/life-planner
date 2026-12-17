"use client";

import { usePlanner } from "@/lib/planner-store";

/** Nagłówek zakładki; podtytuł można nadpisać w Ustawieniach (prefs.subtitles[id]). */
export default function ViewHeader({ id, title, subtitle }: { id: string; title: string; subtitle: string }) {
  const { core } = usePlanner();
  const custom = core.prefs.subtitles[id]?.trim();
  return (
    <header className="mb-6">
      <h1 className="font-serif text-3xl text-ink sm:text-4xl">{title}</h1>
      <p className="mt-1 text-ink-soft">{custom || subtitle}</p>
    </header>
  );
}
