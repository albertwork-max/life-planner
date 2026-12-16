"use client";

import { useEffect } from "react";

export default function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 sm:items-center sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-ink/5 bg-cream p-5 shadow-card sm:rounded-2xl sm:p-6 ${wide ? "sm:max-w-xl" : "sm:max-w-md"}`}
      >
        <header className="mb-4 flex items-start justify-between gap-3">
          <h2 className="font-serif text-xl">{title}</h2>
          <button onClick={onClose} aria-label="Zamknij" className="-m-1 p-1 text-ink-mute transition hover:text-ink">
            ✕
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
