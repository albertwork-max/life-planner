"use client";

import { useState } from "react";
import { parseISO } from "@/lib/calendar";
import { formatPolishDate } from "@/lib/date";
import { usePlanner } from "@/lib/planner-store";
import Card from "./Card";
import CloseDayModal from "./CloseDayModal";
import ActivityTile, { activityPercent } from "./today/ActivityTile";
import ChecklistTile, { percentOf } from "./today/ChecklistTile";
import EntryModal from "./today/EntryModal";
import GreetingBlock from "./today/GreetingBlock";
import ScheduleCard from "./today/ScheduleCard";
import TasksCard from "./today/TasksCard";
import WeekStrip from "./today/WeekStrip";

type Dialog = { kind: "work" | "habit"; id?: string } | null;

export default function TodayView() {
  const p = usePlanner();
  const [selected, setSelected] = useState(p.todayISO);
  const [closing, setClosing] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const isToday = selected === p.todayISO;
  const [workTitle, habitTitle, activityTitle] = p.core.prefs.tileTitles;

  const tasks = p.itemsOn(selected).map((i) => ({ id: i.id, time: i.time, title: i.title, tag: i.tag, done: i.done }));
  const habits = p.habitsOn(selected);
  const work = tasks.filter((t) => t.tag !== "Własne");
  const tasksDone = tasks.filter((t) => t.done).length;
  const habitsDone = habits.filter((h) => h.done).length;
  const total = tasks.length + habits.length;
  const done = tasksDone + habitsDone;
  const percent = total ? Math.round((done / total) * 100) : 0;

  const editedEvent = dialog?.kind === "work" && dialog.id ? p.core.events.find((e) => e.id === dialog.id) : undefined;
  const editedHabit = dialog?.kind === "habit" && dialog.id ? p.core.habits.find((h) => h.id === dialog.id) : undefined;
  const workTag = p.core.categories.find((c) => c.id === "Konsultacja")?.id ?? p.core.categories.find((c) => c.id !== "Własne")?.id ?? p.core.categories[0].id;

  return (
    <div className="today-contrast space-y-5">
      <GreetingBlock
        now={p.now}
        isToday={isToday}
        onBackToToday={() => setSelected(p.todayISO)}
        date={formatPolishDate(parseISO(selected))}
        intention={p.core.prefs.quote}
        percent={percent}
        done={done}
        total={total}
        categories={[
          { label: workTitle, percent: percentOf(work) },
          { label: habitTitle, percent: percentOf(habits) },
          { label: activityTitle, percent: activityPercent(p.core.activity) },
        ]}
      />
      <WeekStrip selected={selected} onSelect={setSelected} />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <ChecklistTile
          title={workTitle}
          icon="✦"
          rows={work.map((t) => {
            const note = p.core.events.find((e) => e.id === t.id)?.notes;
            return { id: t.id, title: t.title, sub: note ? `${t.time} · ${note}` : t.time, done: t.done };
          })}
          empty="Brak wpisów na ten dzień."
          addLabel="+ Dodaj wpis"
          onToggle={(id) => p.toggleItem(id, selected)}
          onAdd={() => setDialog({ kind: "work" })}
          onEdit={(id) => setDialog({ kind: "work", id })}
          onDelete={p.removeEvent}
        />
        <ChecklistTile
          title={habitTitle}
          icon="❀"
          rows={habits.map((h) => ({ id: h.id, title: h.title, sub: `${h.group} · ${h.hint}`, done: h.done }))}
          empty="Brak nawyków na ten dzień."
          addLabel="+ Dodaj nawyk"
          onToggle={(id) => p.toggleHabit(id, selected)}
          onAdd={() => setDialog({ kind: "habit" })}
          onEdit={(id) => setDialog({ kind: "habit", id })}
          onDelete={p.removeHabit}
        />
        <div className="md:col-span-2 xl:col-span-1">
          <ActivityTile title={activityTitle} isToday={isToday} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ScheduleCard date={selected} />
        <TasksCard date={selected} tasks={tasks} onCloseDay={() => setClosing(true)} />
      </div>
      <Card
        title={isToday ? "Notatka dnia" : `Notatka na ${formatPolishDate(parseISO(selected)).full}`}
        className="rounded-3xl"
      >
        <textarea
          key={selected}
          value={p.core.dayNotes[selected] ?? ""}
          onChange={(e) => p.setDayNote(selected, e.target.value)}
          rows={3}
          placeholder="Szybka notatka do tego dnia…"
          aria-label="Notatka dnia"
          className="w-full resize-none rounded-xl border border-ink/10 bg-sand-100/50 px-3 py-2.5 text-sm leading-relaxed outline-none transition placeholder:text-ink-mute focus:border-sage-400 focus:ring-2 focus:ring-sage-200"
        />
      </Card>

      {dialog?.kind === "work" && (
        <EntryModal
          key={dialog.id ?? "new"}
          kind="work"
          heading={editedEvent ? "Edytuj wpis" : "Nowy wpis"}
          initial={editedEvent ? { title: editedEvent.title, time: editedEvent.time, note: editedEvent.notes } : undefined}
          onClose={() => setDialog(null)}
          onSave={(v) => {
            if (editedEvent) p.updateEvent(editedEvent.id, { title: v.title, time: v.time, notes: v.note });
            else p.addEvent({ title: v.title, date: selected, time: v.time, tag: workTag, repeat: "none", notes: v.note });
            setDialog(null);
          }}
        />
      )}
      {dialog?.kind === "habit" && (
        <EntryModal
          key={dialog.id ?? "new"}
          kind="habit"
          heading={editedHabit ? "Edytuj nawyk" : "Nowy nawyk"}
          canRepeat={!editedHabit}
          initial={editedHabit ? { title: editedHabit.title, group: editedHabit.group, note: editedHabit.hint } : undefined}
          onClose={() => setDialog(null)}
          onSave={(v) => {
            if (editedHabit) p.updateHabit(editedHabit.id, { title: v.title, group: v.group, hint: v.note });
            else p.addHabit({ title: v.title, group: v.group, repeat: v.repeat, hint: v.note, start: selected });
            setDialog(null);
          }}
        />
      )}
      {closing && (
        <CloseDayModal onClose={() => setClosing(false)} tasksDone={tasksDone} tasksTotal={tasks.length} habitsDone={habitsDone} habitsTotal={habits.length} />
      )}
    </div>
  );
}
