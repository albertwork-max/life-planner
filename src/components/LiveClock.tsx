"use client";

import { useEffect, useState } from "react";

const fmtTime = new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit", hour12: false });
const fmtDate = new Intl.DateTimeFormat("pl-PL", { weekday: "short", day: "numeric", month: "short" });

/** Zegar bez ramki: wariant „greeting” (duży, szeryfowy, wyciszony) i „sidebar” (kompaktowy). Start po zamontowaniu – bez błędów hydracji. */
export default function LiveClock({ variant }: { variant: "greeting" | "sidebar" }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const time = now ? fmtTime.format(now) : "--:--";
  const label = now ? `Aktualna godzina ${time}, ${fmtDate.format(now)}` : "Aktualna godzina";
  if (variant === "greeting")
    return (
      <time role="timer" aria-label={label} className="font-serif text-2xl tabular-nums text-ink-mute sm:text-3xl">
        {time}
      </time>
    );
  return (
    <div role="timer" aria-label={label} className="mb-3 flex items-baseline gap-2 px-3 tabular-nums">
      <span className="font-serif text-xl text-ink-soft">{time}</span>
      <span className="text-xs text-ink-mute">{now ? fmtDate.format(now) : ""}</span>
    </div>
  );
}
