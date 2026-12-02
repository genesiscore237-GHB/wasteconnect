import { fr } from "@wasteconnect/i18n";
import { Icon } from "@/components/icons";

export function MapPreview({ className = "" }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label={fr.app.map.aria}
      className={`relative overflow-hidden rounded-2xl border border-line bg-[var(--wc-surface-2)] ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 400 220"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect width="400" height="220" fill="var(--wc-line)" />
        <g fill="var(--wc-surface)" opacity="0.95">
          <rect x="22" y="22" width="90" height="56" rx="8" />
          <rect x="132" y="16" width="70" height="48" rx="8" />
          <rect x="220" y="28" width="96" height="58" rx="8" />
          <rect x="330" y="16" width="52" height="52" rx="8" />
          <rect x="18" y="110" width="78" height="70" rx="8" />
          <rect x="118" y="104" width="92" height="62" rx="8" fill="var(--wc-brand-2)" />
          <rect x="232" y="112" width="68" height="66" rx="8" />
          <rect x="318" y="104" width="64" height="72" rx="8" />
        </g>
        <g stroke="var(--wc-surface)" strokeWidth="7" opacity="0.95">
          <path d="M0 94h400M112 0v220M216 0v220M306 0v220M0 196h400" />
        </g>
        <g stroke="var(--wc-line)" strokeWidth="1" opacity="0.9">
          <path d="M0 94h400M112 0v220M216 0v220M306 0v220M0 196h400" />
        </g>
        <g>
          <circle cx="150" cy="78" r="9" fill="var(--wc-brand)" opacity="0.2" />
          <circle cx="150" cy="78" r="4" fill="var(--wc-brand)" />
          <circle cx="268" cy="150" r="9" fill="var(--wc-blue)" opacity="0.2" />
          <circle cx="268" cy="150" r="4" fill="var(--wc-blue)" />
          <circle cx="336" cy="80" r="9" fill="var(--wc-orange)" opacity="0.2" />
          <circle cx="336" cy="80" r="4" fill="var(--wc-orange-ink)" />
        </g>
      </svg>
      <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-sm">
        <Icon name="mapPin" className="h-3.5 w-3.5 text-[var(--wc-brand)]" />
        {fr.app.map.location}
        <Icon name="chevronDown" className="h-3 w-3 text-muted" />
      </div>
      <span className="absolute bottom-2 right-2 rounded bg-surface/80 px-1.5 py-0.5 text-3xs text-muted">
        {fr.app.map.note}
      </span>
    </div>
  );
}
