import type { ReactNode } from "react";

export const inputClass =
  "w-full rounded-md border border-line bg-surface px-3 py-2.5 text-base text-ink placeholder:text-[var(--wc-faint)] transition-colors duration-150 focus-visible:border-[var(--wc-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wc-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--wc-bg)]";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${htmlFor}-hint`} className="text-xs leading-relaxed text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-xs font-medium text-[var(--wc-crit-text)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
