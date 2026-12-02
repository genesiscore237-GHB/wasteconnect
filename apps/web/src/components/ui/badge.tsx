import type { ReactNode } from "react";

type Tone = "neutral" | "accent" | "signal" | "success" | "warning" | "danger" | "info";

const tones: Record<Tone, string> = {
  neutral: "border-line bg-surface text-muted",
  accent: "border-transparent bg-[var(--wc-accent-2)] text-accent",
  signal: "border-[var(--wc-mark)] bg-transparent text-[var(--wc-mark-ink)]",
  success:
    "border-transparent bg-[var(--wc-success-bg)] text-[var(--wc-success-text)]",
  warning:
    "border-transparent bg-[var(--wc-warn-bg)] text-[var(--wc-warn-text)]",
  danger:
    "border-transparent bg-[var(--wc-crit-bg)] text-[var(--wc-crit-text)]",
  info: "border-transparent bg-[var(--wc-info-bg)] text-[var(--wc-info-text)]",
};

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
