export default function Card({
  title,
  aside,
  children,
  className = "",
}: {
  title?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-2xl border border-ink/5 bg-white/70 p-5 shadow-card sm:p-6 ${className}`}>
      {title && (
        <header className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="font-serif text-xl text-ink">{title}</h2>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}
