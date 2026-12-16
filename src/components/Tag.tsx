"use client";

import { darken, tint } from "@/lib/categories";
import { usePlanner } from "@/lib/planner-store";
import type { TaskTag } from "@/lib/types";

export default function Tag({ tag }: { tag: TaskTag }) {
  const c = usePlanner().category(tag);
  return (
    <span className="rounded-full px-2.5 py-0.5 text-xs font-medium" style={{ backgroundColor: tint(c.color, 0.2), color: darken(c.color, 0.5) }}>
      {c.name}
    </span>
  );
}
