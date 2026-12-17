"use client";

import { createId } from "@/lib/id";
import { useState } from "react";
import { Pencil, X } from "lucide-react";
import { usePlanner } from "@/lib/planner-store";
import Card from "../Card";
import Modal from "../Modal";
import ViewHeader from "../ViewHeader";

const field =
  "w-full rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200";

function EditNoteModal({ noteId, groupId, onClose }: { noteId: string; groupId: string; onClose: () => void }) {
  const { core, setNoteColumns } = usePlanner();
  const note = core.noteColumns.find((c) => c.id === groupId)?.notes.find((n) => n.id === noteId);
  const [text, setText] = useState(note?.text ?? "");
  const [group, setGroup] = useState(groupId);
  const [error, setError] = useState("");
  if (!note) return null;

  function save() {
    const t = text.trim();
    if (!t) return setError("Treść notatki nie może być pusta.");
    setNoteColumns((cols) =>
      group === groupId
        ? cols.map((c) => (c.id === groupId ? { ...c, notes: c.notes.map((n) => (n.id === noteId ? { ...n, text: t } : n)) } : c))
        : cols.map((c) =>
            c.id === groupId ? { ...c, notes: c.notes.filter((n) => n.id !== noteId) } : c.id === group ? { ...c, notes: [{ id: noteId, text: t }, ...c.notes] } : c,
          ),
    );
    onClose();
  }

  return (
    <Modal title="Edycja notatki" onClose={onClose}>
      <div className="space-y-4">
        <label className="block">
          <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-ink-mute">Treść</span>
          <textarea autoFocus value={text} onChange={(e) => setText(e.target.value)} rows={6} aria-label="Treść notatki" className={`${field} resize-none leading-relaxed`} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-ink-mute">Kategoria notatki</span>
          <select value={group} onChange={(e) => setGroup(e.target.value)} aria-label="Kategoria notatki" className={field}>
            {core.noteColumns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
                {c.hidden ? " (ukryta)" : ""}
              </option>
            ))}
          </select>
        </label>
        {error && (
          <p role="alert" className="text-sm text-clay-500">
            {error}
          </p>
        )}
        <div className="flex gap-2">
          <button onClick={save} className="flex-1 rounded-xl bg-sage-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sage-600">
            Zapisz
          </button>
          <button onClick={onClose} className="rounded-xl border border-ink/10 bg-white px-4 py-2.5 text-sm text-ink-soft">
            Anuluj
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default function NotesView() {
  const { core, setNoteColumns: setCols, showToast } = usePlanner();
  const cols = core.noteColumns.filter((c) => !c.hidden);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<{ noteId: string; groupId: string } | null>(null);

  function add(e: React.FormEvent, id: string) {
    e.preventDefault();
    const text = (drafts[id] ?? "").trim();
    if (!text) return;
    setCols((p) => p.map((c) => (c.id === id ? { ...c, notes: [{ id: createId(), text }, ...c.notes] } : c)));
    setDrafts((d) => ({ ...d, [id]: "" }));
  }

  function remove(groupId: string, noteId: string) {
    const group = core.noteColumns.find((c) => c.id === groupId);
    const idx = group?.notes.findIndex((n) => n.id === noteId) ?? -1;
    const note = group?.notes[idx];
    if (!note) return;
    setCols((p) => p.map((c) => (c.id === groupId ? { ...c, notes: c.notes.filter((n) => n.id !== noteId) } : c)));
    showToast("Usunięto notatkę", () =>
      setCols((p) =>
        p.map((c) => {
          if (c.id !== groupId) return c;
          const notes = [...c.notes];
          notes.splice(Math.min(idx, notes.length), 0, note);
          return { ...c, notes };
        }),
      ),
    );
  }

  return (
    <>
      <ViewHeader id="notes" title="Notatnik" subtitle="Pomysły, uwagi i sprawy bieżące w jednym miejscu." />
      {cols.length === 0 && <p className="rounded-2xl border border-ink/5 bg-white/70 px-5 py-8 text-center text-ink-soft shadow-card">Wszystkie kategorie notatek są ukryte. Pokażesz je w Ustawieniach.</p>}
      <div className="grid gap-5 md:grid-cols-3">
        {cols.map((c) => (
          <Card key={c.id} title={c.title} aside={<span className="text-sm text-ink-mute">{c.notes.length}</span>} className="bg-white/60">
            <form onSubmit={(e) => add(e, c.id)} className="mb-4 flex gap-2">
              <input
                value={drafts[c.id] ?? ""}
                onChange={(e) => setDrafts((d) => ({ ...d, [c.id]: e.target.value }))}
                placeholder="Nowa notatka…"
                aria-label={`Nowa notatka: ${c.title}`}
                className="min-w-0 flex-1 rounded-xl border border-ink/10 bg-white px-3 py-2 text-sm outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200"
              />
              <button disabled={!(drafts[c.id] ?? "").trim()} className="rounded-xl bg-sage-500 px-3 text-sm text-white transition hover:bg-sage-600 disabled:opacity-40" aria-label="Dodaj notatkę">
                +
              </button>
            </form>
            <ul className="space-y-2.5">
              {c.notes.map((n) => (
                <li key={n.id} className="flex items-start gap-2 rounded-xl bg-sand-100/70 px-4 py-3 text-sm leading-relaxed">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setEditing({ noteId: n.id, groupId: c.id })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setEditing({ noteId: n.id, groupId: c.id });
                      }
                    }}
                    className="min-w-0 flex-1 cursor-pointer whitespace-pre-wrap break-words"
                  >
                    {n.text}
                  </div>
                  <button
                    onClick={() => setEditing({ noteId: n.id, groupId: c.id })}
                    title="Edytuj notatkę"
                    aria-label={`Edytuj notatkę: ${n.text.slice(0, 40)}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-mute transition hover:bg-sage-100 hover:text-sage-600"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => remove(c.id, n.id)}
                    title="Usuń notatkę"
                    aria-label={`Usuń notatkę: ${n.text.slice(0, 40)}`}
                    className="-mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-ink-mute transition hover:bg-clay-100 hover:text-clay-500"
                  >
                    <X size={15} />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
      {editing && <EditNoteModal key={editing.noteId} noteId={editing.noteId} groupId={editing.groupId} onClose={() => setEditing(null)} />}
    </>
  );
}
