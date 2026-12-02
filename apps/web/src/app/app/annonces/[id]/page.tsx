import Link from "next/link";
import { notFound } from "next/navigation";
import { AppHeader } from "@/components/app/app-header";
import { ListingActions } from "@/components/app/listing-actions";
import { MediaPlaceholder } from "@/components/app/media-placeholder";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/icons";
import { getListing } from "@/lib/demo";

const badgeTone = {
  Collecte: "success",
  Vente: "warning",
  Achat: "info",
} as const;

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = getListing(id);
  if (!listing) notFound();

  return (
    <>
      <AppHeader title="Détail de l'annonce" backHref="/app/explorer" action={<ListingActions />} />

      <div className="px-4 pb-6 pt-4">
        <MediaPlaceholder
          icon={listing.icon}
          tone={listing.tone}
          className="h-52 w-full"
          label={`Illustration de ${listing.title}`}
        />

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Badge tone={badgeTone[listing.type]}>{listing.type}</Badge>
          {listing.verified ? (
            <Badge tone="success">
              <Icon name="shield" className="h-3.5 w-3.5" />
              {listing.kind === "offer" ? "Vendeur vérifié" : "Compte vérifié"}
            </Badge>
          ) : null}
        </div>

        <h1 className="mt-3 text-xl font-bold leading-tight text-ink">
          {listing.title}
        </h1>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
          <p className="text-sm font-medium text-muted">{listing.quantity}</p>
          <p className="text-lg font-bold text-accent">{listing.price}</p>
        </div>

        <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
          <Icon name="mapPin" className="h-3.5 w-3.5" />
          {listing.location}
        </p>

        <section className="mt-5 rounded-2xl border border-line bg-surface p-4">
          <h2 className="text-sm font-semibold text-ink">Détails</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {listing.description}
          </p>
          <div className="mt-3 grid gap-2 border-t border-line pt-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-muted">
                <Icon name="clock" className="h-4 w-4" />
                Disponibilité
              </span>
              <span className="font-medium text-ink">{listing.availability}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-muted">
                <Icon name="truck" className="h-4 w-4" />
                Mode de retrait
              </span>
              <span className="font-medium text-ink">{listing.pickup}</span>
            </div>
          </div>
        </section>

        <div className="mt-5 grid gap-2">
          <ButtonLink
            href={`/app/annonces/${listing.id}/proposition`}
            size="lg"
            className="w-full"
          >
            Faire une proposition
            <Icon name="arrowRight" className="h-4 w-4" />
          </ButtonLink>
          <ButtonLink href="/app/messages" variant="secondary" size="lg" className="w-full">
            <Icon name="message" className="h-4 w-4" />
            Contacter
          </ButtonLink>
        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
          Prototype de démonstration. Aucune transaction réelle n&apos;est
          effectuée depuis cet écran.
        </p>
        <Link
          href="/app/explorer"
          className="mt-2 block text-center text-xs font-medium text-accent"
        >
          Revenir aux annonces
        </Link>
      </div>
    </>
  );
}
