export function TerritoryMap({ className = "" }: { className?: string }) {
  return (
    <svg
      role="img"
      aria-labelledby="territory-map-title"
      viewBox="0 0 560 560"
      width="100%"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      fill="none"
    >
      <title id="territory-map-title">
        Illustration d&apos;un réseau territorial : besoins, capacités et
        matières reliés par des itinéraires.
      </title>

      <g stroke="currentColor" strokeWidth="0.6" opacity="0.18">
        {[56, 112, 168, 224, 280, 336, 392, 448, 504].map((x) => (
          <line key={`v-${x}`} x1={x} y1="28" x2={x} y2="532" />
        ))}
        {[56, 112, 168, 224, 280, 336, 392, 448, 504].map((y) => (
          <line key={`h-${y}`} x1="28" y1={y} x2="532" y2={y} />
        ))}
      </g>

      <g
        stroke="var(--wc-navy-dim)"
        strokeWidth="0.9"
        strokeDasharray="3 5"
        opacity="0.45"
      >
        <path d="M58 96 176 62 286 118 250 226 104 240 58 96Z" />
        <path d="M286 118 452 92 508 208 430 306 322 268 286 118Z" />
        <path d="M250 226 322 268 390 404 258 492 152 410 104 240 250 226Z" />
      </g>

      <g
        fill="var(--wc-navy-dim)"
        fontFamily="var(--wc-font-mono)"
        fontSize="10"
        letterSpacing="0.08em"
      >
        <text x="70" y="82">Biyem-Assi</text>
        <text x="452" y="78">Odza</text>
        <text x="404" y="430">Mvog-Ada</text>
        <text x="70" y="448">Nsam</text>
        <text x="248" y="310">Zone 04</text>
      </g>

      <g
        stroke="var(--wc-accent-2)"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.85"
      >
        <path
          pathLength="1"
          className="wc-map-path"
          d="M124 146C206 94 342 82 430 120"
        />
        <path
          pathLength="1"
          className="wc-map-path"
          style={{ animationDelay: "420ms" }}
          d="M430 120C476 214 432 330 340 408"
        />
        <path
          pathLength="1"
          className="wc-map-path"
          style={{ animationDelay: "600ms" }}
          d="M340 408C248 462 158 446 122 388"
        />
        <path
          pathLength="1"
          className="wc-map-path"
          style={{ animationDelay: "780ms" }}
          d="M122 388C82 310 82 214 124 146"
        />
      </g>

      <path
        pathLength="1"
        className="wc-map-path"
        d="M124 146C232 276 318 300 340 408"
        stroke="var(--wc-mark)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="4 6"
        opacity="0.9"
        style={{ animationDelay: "960ms" }}
      />

      <g>
        <g className="wc-node">
          <circle cx="124" cy="146" r="16" fill="var(--wc-navy-2)" stroke="var(--wc-accent-2)" />
          <circle cx="124" cy="146" r="5" fill="var(--wc-accent-2)" />
        </g>
        <text x="124" y="184" textAnchor="middle" fill="var(--wc-navy-ink)" fontFamily="var(--wc-font-sans)" fontSize="12" fontWeight="600">
          Besoins
        </text>

        <g className="wc-node" style={{ animationDelay: "760ms" }}>
          <circle cx="430" cy="120" r="16" fill="var(--wc-navy-2)" stroke="var(--wc-accent-2)" />
          <circle cx="430" cy="120" r="5" fill="var(--wc-accent-2)" />
        </g>
        <text x="430" y="158" textAnchor="middle" fill="var(--wc-navy-ink)" fontFamily="var(--wc-font-sans)" fontSize="12" fontWeight="600">
          Capacités
        </text>

        <g className="wc-node" style={{ animationDelay: "920ms" }}>
          <circle cx="340" cy="408" r="16" fill="var(--wc-navy-2)" stroke="var(--wc-accent-2)" />
          <circle cx="340" cy="408" r="5" fill="var(--wc-accent-2)" />
        </g>
        <text x="340" y="446" textAnchor="middle" fill="var(--wc-navy-ink)" fontFamily="var(--wc-font-sans)" fontSize="12" fontWeight="600">
          Matières
        </text>

        <g className="wc-node" style={{ animationDelay: "1080ms" }}>
          <circle cx="122" cy="388" r="16" fill="var(--wc-navy-2)" stroke="var(--wc-accent-2)" />
          <circle cx="122" cy="388" r="5" fill="var(--wc-accent-2)" />
        </g>
        <text x="122" y="426" textAnchor="middle" fill="var(--wc-navy-ink)" fontFamily="var(--wc-font-sans)" fontSize="12" fontWeight="600">
          Territoire
        </text>
      </g>

      <g opacity="0.8">
        <line x1="56" y1="520" x2="96" y2="520" stroke="var(--wc-accent-2)" strokeWidth="1.5" />
        <text x="106" y="524" fill="var(--wc-navy-dim)" fontFamily="var(--wc-font-mono)" fontSize="9">
          mise en relation
        </text>
        <line x1="240" y1="520" x2="280" y2="520" stroke="var(--wc-mark)" strokeWidth="1.5" strokeDasharray="4 4" />
        <text x="290" y="524" fill="var(--wc-navy-dim)" fontFamily="var(--wc-font-mono)" fontSize="9">
          itinéraire matière
        </text>
      </g>
    </svg>
  );
}
