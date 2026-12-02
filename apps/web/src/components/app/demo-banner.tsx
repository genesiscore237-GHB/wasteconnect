import { fr } from "@wasteconnect/i18n";

export function DemoBanner() {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[var(--wc-warn-bg)] bg-[var(--wc-warn-bg)] px-4 py-1.5 text-2xs font-medium text-[var(--wc-warn-text)]">
      <span>{fr.app.demoBanner.text}</span>
      <span className="rounded-full bg-surface/70 px-2 py-0.5 text-3xs font-semibold">
        {fr.app.demoBanner.badge}
      </span>
    </div>
  );
}
