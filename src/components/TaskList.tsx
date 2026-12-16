"use client";

import { usePlanner } from "@/lib/planner-store";
import type { Task, TaskInput } from "@/lib/types";
import AddTaskForm from "./AddTaskForm";
import Card from "./Card";
import TaskItem from "./TaskItem";

export default function TaskList({
  tasks,
  onToggle,
  onAdd,
}: {
  tasks: Task[];
  onToggle: (id: string) => void;
  onAdd: (t: TaskInput) => void;
}) {
  const { todayISO, openDetail } = usePlanner();
  const done = tasks.filter((t) => t.done).length;
  return (
    <Card
      title="Zadania i konsultacje"
      aside={
        <span className="text-sm text-ink-mute">
          {done}/{tasks.length}
        </span>
      }
    >
      {tasks.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-mute">Brak zadań na dziś.</p>
      ) : (
        <ul className="-mx-2 divide-y divide-ink/5">
          {tasks.map((t) => (
            <TaskItem key={t.id} task={t} onToggle={onToggle} onOpen={(id) => openDetail(id, todayISO)} />
          ))}
        </ul>
      )}
      <AddTaskForm onAdd={onAdd} />
    </Card>
  );
}
