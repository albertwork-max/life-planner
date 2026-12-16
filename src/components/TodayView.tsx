"use client";

import { useState } from "react";
import { formatPolishDate } from "@/lib/date";
import { dailyIntention } from "@/lib/mock-data";
import { usePlanner } from "@/lib/planner-store";
import Card from "./Card";
import CloseDayModal from "./CloseDayModal";
import ActivityTile, { activityPercent } from "./today/ActivityTile";
import ChecklistTile, { percentOf } from "./today/ChecklistTile";
import GreetingBlock from "./today/GreetingBlock";
import HabitAdd from "./today/HabitAdd";
import ScheduleCard from "./today/ScheduleCard";
import TasksCard from "./today/TasksCard";
import WeekStrip from "./today/WeekStrip";

export default function TodayView({ onOpenDay }: { onOpenDay: (date: string) => void }) {
  const p = usePlanner();
  const [closing, setClosing] = useState(false);
  const tasks = p.itemsOn(p.todayISO).map((i) => ({ id: i.id, time: i.time, title: i.title, tag: i.tag, done: i.done }));
  const habits = p.habitsOn(p.todayISO);
  const work = tasks.filter((t) => t.tag !== "Własne");
  const tasksDone = tasks.filter((t) => t.done).length;
  const habitsDone = habits.filter((h) => h.done).length;
  const total = tasks.length + habits.length;
  const done = tasksDone + habitsDone;
  const percent = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="space-y-5">
      <GreetingBlock
        now={p.now}
        date={formatPolishDate(p.now)}
        intention={dailyIntention}
        percent={percent}
        done={done}
        total={total}
        categories={[
          { label: "Praca", percent: percentOf(work) },
          { label: "Nawyki", percent: percentOf(habits) },
          { label: "Aktywność", percent: activityPercent(p.core.activity) },
        ]}
      />
      <WeekStrip onOpenDay={onOpenDay} />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <ChecklistTile
          title="Praca i dietetyka"
          icon="✦"
          rows={work.map((t) => ({ id: t.id, title: t.title, sub: t.time, done: t.done }))}
          empty="Brak zadań zawodowych na dziś."
          onToggle={(id) => p.toggleItem(id, p.todayISO)}
        />
        <ChecklistTile
          title="Nawyki i dla siebie"
          icon="❀"
          rows={habits.map((h) => ({ id: h.id, title: h.title, sub: `${h.group} · ${h.hint}`, done: h.done }))}
          empty="Brak nawyków na dziś."
          onToggle={(id) => p.toggleHabit(id, p.todayISO)}
          footer={<HabitAdd />}
        />
        <div className="md:col-span-2 xl:col-span-1">
          <ActivityTile />
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <ScheduleCard />
        <TasksCard tasks={tasks} onCloseDay={() => setClosing(true)} />
      </div>
      <Card title="Notatka dnia" className="rounded-3xl">
        <textarea
          value={p.core.dayNote}
          onChange={(e) => p.setDayNote(e.target.value)}
          rows={3}
          aria-label="Notatka dnia"
          className="w-full resize-none rounded-xl border border-ink/10 bg-sand-100/50 px-3 py-2.5 text-sm leading-relaxed outline-none transition focus:border-sage-400 focus:ring-2 focus:ring-sage-200"
        />
      </Card>
      {closing && (
        <CloseDayModal onClose={() => setClosing(false)} tasksDone={tasksDone} tasksTotal={tasks.length} habitsDone={habitsDone} habitsTotal={habits.length} />
      )}
    </div>
  );
}
