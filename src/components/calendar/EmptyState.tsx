export default function EmptyState({
  text,
  onAdd,
  compact = false,
}: {
  text: string;
  onAdd: () => void;
  compact?: boolean;
}) {
  return (
    <div className={`flex flex-col items-center text-center ${compact ? "gap-2 py-3" : "gap-3 py-8"}`}>
      <p className={compact ? "text-xs text-ink-mute" : "text-ink-soft"}>{text}</p>
      <button
        type="button"
        onClick={onAdd}
        className={
          compact
            ? "rounded-lg border border-sage-200 bg-sage-50 px-2 py-1 text-xs text-sage-600 transition hover:bg-sage-100"
            : "rounded-xl bg-sage-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-sage-600"
        }
      >
        + Dodaj wydarzenie
      </button>
    </div>
  );
}
