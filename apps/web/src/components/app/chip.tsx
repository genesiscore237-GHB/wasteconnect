import type { ReactNode } from "react";

export function Chip({
  active = false,
  children,
  onClick,
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium transition-colors ${
        active
          ? "border-accent bg-accent text-[var(--wc-accent-ink)]"
          : "border-line bg-surface text-muted hover:border-[var(--wc-brand)] hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
