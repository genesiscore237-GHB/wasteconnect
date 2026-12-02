export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
    >
      <path
        d="M16 29C8.5 23.5 4 16.5 6 7.5c9.5 0 14 6.5 14 15 0 2.5-1.5 5-4 6.5Z"
        fill="currentColor"
      />
      <path
        d="M16 29c0-7 2.5-13 7.5-18"
        stroke="var(--wc-surface)"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.9"
      />
      <path
        d="M18.5 10c1.8-2.5 4.5-3.5 7-3-.3 2.8-2.5 5-5.5 5"
        fill="currentColor"
        opacity="0.6"
      />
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
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <BrandMark
        className={`h-9 w-9 ${
          inverse ? "text-[var(--wc-brand-2)]" : "text-[var(--wc-brand)]"
        }`}
      />
      <span
        className={`text-lg font-bold tracking-tight ${
          inverse ? "text-[var(--wc-accent-ink)]" : "text-ink"
        }`}
      >
        WasteConnect
      </span>
    </span>
  );
}
