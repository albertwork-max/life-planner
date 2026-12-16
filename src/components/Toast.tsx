"use client";

import { usePlanner } from "@/lib/planner-store";

export default function Toast() {
  const { toast, dismissToast } = usePlanner();
  if (!toast) return null;
  return (
    <div
      key={toast.id}
      role="status"
      className="fixed bottom-40 left-1/2 z-40 flex w-[calc(100%-7rem)] max-w-sm -translate-x-1/2 items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-ink px-4 py-3 text-sm text-cream shadow-card sm:w-auto sm:max-w-md lg:bottom-6"
    >
      <span>{toast.message}</span>
      {toast.undo && (
        <button
          onClick={() => {
            toast.undo?.();
            dismissToast();
          }}
          className="shrink-0 font-medium text-sage-200 underline-offset-2 hover:underline"
        >
          Cofnij
        </button>
      )}
    </div>
  );
}
