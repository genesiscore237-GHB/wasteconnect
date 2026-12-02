import Link from "next/link";
import { fr } from "@wasteconnect/i18n";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icons";
import { MediaPlaceholder } from "@/components/app/media-placeholder";
import type { DemoListing } from "@/lib/demo";

const badgeTone = {
  Collecte: "success",
  Vente: "warning",
  Achat: "info",
} as const;

export function ListingCard({ listing }: { listing: DemoListing }) {
  return (
    <Link
      href={`/app/annonces/${listing.id}`}
      className="flex gap-3 rounded-2xl border border-line bg-surface p-3 shadow-sm transition hover:border-[var(--wc-brand)] hover:shadow-md"
    >
      <MediaPlaceholder
        icon={listing.icon}
        tone={listing.tone}
        className="h-24 w-24"
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <Badge tone={badgeTone[listing.type]}>{listing.type}</Badge>
          <Icon name="heart" className="h-4 w-4 shrink-0 text-[var(--wc-faint)]" />
        </div>
        <p className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-ink">
          {listing.title}
        </p>
        <p className="mt-1 line-clamp-1 text-micro text-muted">
          {listing.location} · {listing.time}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-sm font-bold text-accent">{listing.price}</span>
          <span className="flex items-center gap-1 text-2xs font-medium text-muted">
            {fr.app.common.seeDetail}
            <Icon name="chevronRight" className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
