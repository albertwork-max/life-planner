"use client";

import { createId } from "@/lib/id";
import { useState } from "react";
import { usePlanner } from "@/lib/planner-store";
import type { NoteColumn } from "@/lib/types";
import Card from "../Card";

const field =
  "rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

function Row({ group }: { group: NoteColumn }) {
  const p = usePlanner();
  const cols = p.core.noteColumns;
  const others = cols.filter((c) => c.id !== group.id);
  const [name, setName] = useState(group.title);
  const [confirm, setConfirm] = useState(false);
  const [repl, setRepl] = useState(others[0]?.id ?? "");
  const [error, setError] = useState("");
  const patch = (fn: (c: NoteColumn) => NoteColumn) => p.setNoteColumns((all) => all.map((c) => (c.id === group.id ? fn(c) : c)));

  function commit() {
    const n = name.trim();
    if (!n) return setName(group.title);
    if (n === group.title) return;
    if (others.some((c) => c.title.toLowerCase() === n.toLowerCase())) {
      setError("Kategoria notatek o takiej nazwie już istnieje.");
      return setName(group.title);
    }
    setError("");
    patch((c) => ({ ...c, title: n }));
  }

  function remove() {
    const moved = group.notes.length;
    p.setNoteColumns((all) =>
      all
        .filter((c) => c.id !== group.id)
        .map((c) => (c.id === repl ? { ...c, notes: [...group.notes, ...c.notes] } : c)),
    );
    p.showToast(moved > 0 ? `Usunięto kategorię notatek. Notatki (${moved}) przeniesiono do: ${cols.find((c) => c.id === repl)?.title}` : "Usunięto kategorię notatek");
  }

  return (
    <li className="rounded-xl border border-ink/5 bg-white/60 p-3">
      <div className="flex items-center gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          aria-label={`Nazwa kategorii notatek ${group.title}`}
          className={`${field} min-w-0 flex-1 ${group.hidden ? "text-ink-mute" : ""}`}
        />
        <span className="hidden shrink-0 text-xs text-ink-mute sm:inline">{group.notes.length} not.</span>
        <button
          type="button"
          onClick={() => patch((c) => ({ ...c, hidden: !c.hidden }))}
          aria-pressed={!!group.hidden}
          className="shrink-0 rounded-lg border border-ink/10 bg-white px-2.5 py-1 text-xs text-ink-soft transition hover:bg-sage-50"
        >
          {group.hidden ? "Pokaż" : "Ukryj"}
        </button>
        <button
          type="button"
          onClick={() => setConfirm((o) => !o)}
          disabled={others.length === 0}
          title={others.length === 0 ? "Musi zostać co najmniej jedna kategoria" : "Usuń kategorię"}
          aria-label={`Usuń kategorię notatek ${group.title}`}
          className="shrink-0 px-2 py-1 text-ink-mute transition hover:text-clay-500 disabled:cursor-not-allowed disabled:opacity-30"
        >
          ✕
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-clay-500">
          {error}
        </p>
      )}
      {confirm && others.length > 0 && (
        <div className="mt-3 rounded-xl bg-clay-100/60 p-3 text-sm">
          <p className="mb-2">{group.notes.length > 0 ? `Notatki z tej kategorii (${group.notes.length}) zostaną przeniesione do:` : `Usunąć kategorię „${group.title}”?`}</p>
          {group.notes.length > 0 && (
            <select value={repl} onChange={(e) => setRepl(e.target.value)} aria-label="Kategoria zastępcza notatek" className={`${field} mb-2 w-full`}>
              {others.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          )}
          <div className="flex gap-2">
            <button onClick={remove} className="rounded-xl bg-clay-500 px-4 py-2 text-sm font-medium text-white">
              Usuń kategorię
            </button>
            <button onClick={() => setConfirm(false)} className="rounded-xl border border-ink/10 bg-white px-4 py-2 text-sm text-ink-soft">
              Anuluj
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export default function NoteGroupsSection() {
  const p = usePlanner();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  function add(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return setError("Wpisz nazwę kategorii.");
    if (p.core.noteColumns.some((c) => c.title.toLowerCase() === n.toLowerCase())) return setError("Kategoria notatek o takiej nazwie już istnieje.");
    p.setNoteColumns((all) => [...all, { id: createId(), title: n, notes: [] }]);
    setName("");
    setError("");
  }

  return (
    <Card title="Kategorie notatek">
      <p className="mb-4 text-sm text-ink-soft">Grupy, w których układają się notatki w Notatniku. Ukryta kategoria znika z Notatnika, ale zachowuje swoje notatki.</p>
      <ul className="space-y-2.5">
        {p.core.noteColumns.map((c) => (
          <Row key={c.id} group={c} />
        ))}
      </ul>
      <form onSubmit={add} className="mt-5 space-y-2 border-t border-ink/5 pt-5">
        <p className="text-sm font-medium">Nowa kategoria notatek</p>
        <div className="flex gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nazwa, np. Przepisy" aria-label="Nazwa nowej kategorii notatek" className={`${field} min-w-0 flex-1`} />
          <button className="rounded-xl bg-sage-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-600">Dodaj</button>
        </div>
        {error && (
          <p role="alert" className="text-sm text-clay-500">
            {error}
          </p>
        )}
      </form>
    </Card>
  );
}
