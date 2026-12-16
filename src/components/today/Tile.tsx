/** Miękki kafelek tematyczny z tytułem, procentem i paskiem postępu. */
export default function Tile({
  title,
  icon,
  percent,
  aside,
  children,
  className = "",
}: {
  title: string;
  icon: string;
  percent: number;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section aria-label={title} className={`flex min-w-0 flex-col rounded-3xl border border-ink/5 bg-white/70 p-5 shadow-card ${className}`}>
      <header className="flex items-center gap-3">
        <span aria-hidden className="flex h-9 w-9 items-center justify-center rounded-2xl bg-sage-100 text-lg text-sage-600">{icon}</span>
        <h2 className="flex-1 font-serif text-lg leading-tight">{title}</h2>
        <span className="rounded-full bg-sage-100 px-2.5 py-0.5 text-sm font-medium tabular-nums text-sage-600" aria-label={`${percent}%`}>{percent}%</span>
      </header>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-sage-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full rounded-full bg-sage-400 transition-[width] duration-500" style={{ width: `${percent}%` }} />
      </div>
      <div className="mt-4 flex-1">{children}</div>
      {aside}
    </section>
  );
}
