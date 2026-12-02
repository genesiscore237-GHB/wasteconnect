export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className={className}
    >
      <path d="M16 4.5a11.5 11.5 0 0 1 9.96 5.74" />
      <path d="M27.5 16a11.5 11.5 0 0 1-5.74 9.96" />
      <path d="M16 27.5a11.5 11.5 0 0 1-9.96-5.74" />
      <path d="M4.5 16a11.5 11.5 0 0 1 5.74-9.96" />
      <circle cx="16" cy="4.5" r="2.1" fill="currentColor" stroke="none" />
      <circle cx="27.5" cy="16" r="2.1" fill="currentColor" stroke="none" />
      <circle cx="16" cy="27.5" r="2.1" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="16" r="2.1" fill="currentColor" stroke="none" />
      <circle cx="16" cy="16" r="2.4" fill="currentColor" stroke="none" opacity="0.35" />
    </svg>
  );
}

export function Logo({
  inverse = false,
  className = "",
}: {
  inverse?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <span
        className={`flex h-10 w-10 items-center justify-center rounded-lg ${
          inverse
            ? "bg-[var(--wc-navy-2)] text-[var(--wc-navy-ink)]"
            : "bg-accent text-[var(--wc-accent-ink)]"
        }`}
      >
        <BrandMark className="h-6 w-6" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-base font-bold tracking-tight ${
            inverse ? "text-[var(--wc-accent-ink)]" : "text-ink"
          }`}
        >
          Waste<span className={inverse ? "text-[var(--wc-navy-dim)]" : "text-accent"}>Connect</span>
        </span>
        <span
          className={`mt-1 font-mono text-[10px] ${
            inverse ? "text-[var(--wc-navy-dim)]" : "text-muted"
          }`}
        >
          Réseau territorial
        </span>
      </span>
    </span>
  );
}
