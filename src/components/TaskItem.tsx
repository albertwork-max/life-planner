import type { Task } from "@/lib/types";
import Check from "./Check";
import Tag from "./Tag";

export default function TaskItem({
  task,
  onToggle,
  onOpen,
  actions,
}: {
  task: Task;
  onToggle: (id: string) => void;
  onOpen: (id: string) => void;
  actions?: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-sage-50 sm:gap-4">
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-pressed={task.done}
        aria-label={`${task.done ? "Cofnij ukończenie" : "Ukończ"}: ${task.title}`}
        className="-m-1 p-1"
      >
        <Check checked={task.done} />
      </button>
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(task.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onOpen(task.id);
          }
        }}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left sm:gap-4"
      >
        <span className="w-12 shrink-0 text-sm tabular-nums text-ink-mute">{task.time}</span>
        <span className={`flex-1 text-[15px] leading-snug ${task.done ? "text-ink-mute line-through" : "text-ink"}`}>{task.title}</span>
        <Tag tag={task.tag} />
      </div>
      {actions}
    </li>
  );
}
