export function CityBinIllustration({
  className = "",
  badge,
  label,
}: {
  className?: string;
  badge: string;
  label: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[2rem] border border-line bg-[var(--wc-brand-2)] shadow-sm ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 560 440"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="wc-city-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--wc-surface)" />
            <stop offset="100%" stopColor="var(--wc-brand-2)" />
          </linearGradient>
          <linearGradient id="wc-city-bin" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--wc-brand)" />
            <stop offset="100%" stopColor="var(--wc-accent)" />
          </linearGradient>
          <linearGradient id="wc-city-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--wc-surface)" />
            <stop offset="100%" stopColor="var(--wc-line-2)" />
          </linearGradient>
        </defs>

        <rect width="560" height="440" fill="url(#wc-city-sky)" />
        <circle cx="468" cy="86" r="58" fill="var(--wc-orange)" opacity="0.18" />
        <circle cx="468" cy="86" r="30" fill="var(--wc-orange)" opacity="0.2" />

        <g fill="var(--wc-navy)" opacity="0.08">
          <rect x="18" y="170" width="62" height="160" rx="4" />
          <rect x="88" y="122" width="44" height="208" rx="4" />
          <rect x="138" y="190" width="52" height="140" rx="4" />
          <rect x="386" y="144" width="58" height="186" rx="4" />
          <rect x="452" y="196" width="66" height="134" rx="4" />
        </g>
        <g fill="var(--wc-surface)" opacity="0.65">
          <rect x="29" y="182" width="8" height="8" rx="1" />
          <rect x="45" y="182" width="8" height="8" rx="1" />
          <rect x="61" y="182" width="8" height="8" rx="1" />
          <rect x="29" y="198" width="8" height="8" rx="1" />
          <rect x="45" y="198" width="8" height="8" rx="1" />
          <rect x="61" y="198" width="8" height="8" rx="1" />
          <rect x="99" y="136" width="7" height="7" rx="1" />
          <rect x="114" y="136" width="7" height="7" rx="1" />
          <rect x="99" y="151" width="7" height="7" rx="1" />
          <rect x="114" y="151" width="7" height="7" rx="1" />
          <rect x="149" y="204" width="8" height="8" rx="1" />
          <rect x="165" y="204" width="8" height="8" rx="1" />
          <rect x="149" y="220" width="8" height="8" rx="1" />
          <rect x="165" y="220" width="8" height="8" rx="1" />
          <rect x="398" y="158" width="8" height="8" rx="1" />
          <rect x="414" y="158" width="8" height="8" rx="1" />
          <rect x="430" y="158" width="8" height="8" rx="1" />
          <rect x="398" y="174" width="8" height="8" rx="1" />
          <rect x="414" y="174" width="8" height="8" rx="1" />
          <rect x="430" y="174" width="8" height="8" rx="1" />
          <rect x="464" y="210" width="8" height="8" rx="1" />
          <rect x="480" y="210" width="8" height="8" rx="1" />
          <rect x="496" y="210" width="8" height="8" rx="1" />
          <rect x="464" y="226" width="8" height="8" rx="1" />
          <rect x="480" y="226" width="8" height="8" rx="1" />
          <rect x="496" y="226" width="8" height="8" rx="1" />
        </g>

        <path d="M0 330c80-18 138 6 212-4 76-10 130-28 204-14 62 12 100 26 144 18v110H0Z" fill="url(#wc-city-ground)" />
        <path d="M0 355c92 10 152-8 228 2 76 10 126 28 202 18 58-8 94-20 130-14v79H0Z" fill="var(--wc-surface)" opacity="0.55" />

        <g fill="var(--wc-brand)" opacity="0.9">
          <path d="M68 306c-18-2-29-13-32-27 16-2 28 6 34 20 2-16 12-27 26-31 2 16-8 29-22 34Z" />
          <path d="M480 302c-16-2-25-11-28-24 14-2 25 5 30 18 2-14 11-24 23-27 2 14-7 25-19 30Z" />
        </g>
        <g fill="var(--wc-accent)" opacity="0.55">
          <circle cx="104" cy="282" r="28" />
          <circle cx="132" cy="300" r="20" />
          <circle cx="464" cy="282" r="24" />
          <circle cx="438" cy="300" r="18" />
        </g>

        <g>
          <ellipse cx="288" cy="377" rx="112" ry="15" fill="var(--wc-navy)" opacity="0.12" />
          <path d="M222 190h132l-13 161c-1 10-9 18-20 18h-66c-11 0-19-8-20-18Z" fill="url(#wc-city-bin)" />
          <path d="M214 176h148c8 0 14 6 14 14v14H200v-14c0-8 6-14 14-14Z" fill="var(--wc-navy)" />
          <path d="M255 168h66c5 0 9 4 9 9v7h-84v-7c0-5 4-9 9-9Z" fill="var(--wc-navy-2)" />
          <path d="M238 347h100" stroke="var(--wc-navy)" strokeWidth="8" strokeLinecap="round" opacity="0.75" />
          <circle cx="244" cy="368" r="13" fill="var(--wc-navy)" />
          <circle cx="332" cy="368" r="13" fill="var(--wc-navy)" />
          <circle cx="244" cy="368" r="5" fill="var(--wc-surface)" opacity="0.7" />
          <circle cx="332" cy="368" r="5" fill="var(--wc-surface)" opacity="0.7" />

          <g
            transform="translate(288 260)"
            fill="none"
            stroke="var(--wc-surface)"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.95"
          >
            <path d="M-20 6 -8-14 4 6" />
            <path d="M-26 11h14" />
            <path d="M6 6 18-14 30 6" />
            <path d="M14 11h16" />
            <path d="M-13 24 0 44 13 24" />
            <path d="M-17 31h34" />
          </g>

          <path
            d="M288 188c-12-5-19-15-19-27 12 0 22 7 25 19 2-10 10-17 20-19 0 12-8 22-20 27Z"
            fill="var(--wc-surface)"
            opacity="0.9"
          />
        </g>

        <g fill="var(--wc-brand)" opacity="0.8">
          <path d="M168 360c-16-12-19-30-11-44 14 4 22 17 20 32 9-13 23-18 37-13-6 14-21 24-40 26Z" />
          <path d="M404 354c-12-10-15-24-8-35 11 3 18 14 16 26 7-10 18-14 29-10-5 11-17 19-32 21Z" />
        </g>
      </svg>

      <div className="absolute left-4 top-4 rounded-full border border-line bg-surface/90 px-3 py-1.5 text-micro font-semibold text-accent shadow-sm backdrop-blur">
        {badge}
      </div>
      <div className="absolute bottom-4 right-4 rounded-full border border-line bg-surface/85 px-2.5 py-1 text-2xs font-medium text-muted shadow-sm backdrop-blur">
        {label}
      </div>
    </div>
  );
}
