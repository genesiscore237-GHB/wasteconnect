export function DemoBanner() {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[var(--wc-warn-bg)] bg-[var(--wc-warn-bg)] px-4 py-1.5 text-[10px] font-medium text-[var(--wc-warn-text)]">
      <span>Démonstration — données fictives</span>
      <span className="rounded-full bg-surface/70 px-2 py-0.5 text-[9px] font-semibold">
        Prototype
      </span>
    </div>
  );
}
