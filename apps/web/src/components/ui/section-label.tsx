import type { ReactNode } from "react";

export function SectionLabel({
  children,
  inverse = false,
  className = "",
}: {
  children: ReactNode;
  inverse?: boolean;
  className?: string;
}) {
  return (
    <p
      className={`flex items-center gap-2 font-mono text-[11px] ${
        inverse ? "text-[var(--wc-navy-dim)]" : "text-muted"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          inverse ? "bg-[var(--wc-navy-dim)]" : "bg-accent"
        }`}
      />
      {children}
    </p>
  );
}
