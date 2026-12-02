import Link from "next/link";
import { Icon } from "@/components/icons";
import { ListingCard } from "@/components/app/listing-card";
import { currentUser, homeListings } from "@/lib/demo";

export default function MobileHomePage() {
  const nearby = homeListings;

  return (
    <div className="px-4 pb-6 pt-5">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Bonjour {currentUser.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Ensemble pour une ville plus propre !
          </p>
        </div>
        <Link
          href="/app/activites"
          aria-label="Activités et notifications"
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-surface-2"
        >
          <Icon name="bell" className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[var(--wc-crit)]" />
        </Link>
      </header>

      <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink">
        <Icon name="mapPin" className="h-3.5 w-3.5 text-[var(--wc-brand)]" />
        {currentUser.location}
        <Icon name="chevronDown" className="h-3 w-3 text-muted" />
      </div>

      <section className="relative mt-5 overflow-hidden rounded-2xl bg-[var(--wc-navy)] p-5 text-[var(--wc-navy-ink)] shadow-sm">
        <div className="relative z-10 max-w-[72%]">
          <p className="text-micro font-medium text-[var(--wc-navy-dim)]">
            Agissons pour
          </p>
          <h2 className="mt-1 text-2xl font-bold leading-tight text-[var(--wc-accent-ink)]">
            l&apos;environnement
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[var(--wc-navy-ink)]">
            Réduisons, trions, valorisons.
          </p>
          <Link
            href="/app/besoin?type=collecte"
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-1 rounded-full bg-[var(--wc-surface)] px-4 py-2 text-xs font-semibold text-[var(--wc-navy)]"
          >
            Découvrir
            <Icon name="arrowRight" className="h-3.5 w-3.5" />
          </Link>
        </div>
        <Icon
          name="truck"
          className="absolute -bottom-3 -right-3 h-32 w-32 text-[var(--wc-surface)] opacity-15"
          strokeWidth={1}
        />
      </section>

      <section className="mt-6">
        <div className="grid grid-cols-4 gap-3">
          {[
            {
              href: "/app/besoin?type=collecte",
              label: "Demander une collecte",
              icon: "truck" as const,
              tone: "bg-[var(--wc-accent-2)] text-accent",
            },
            {
              href: "/app/besoin?type=vente",
              label: "Vendre une matière",
              icon: "package" as const,
              tone: "bg-[var(--wc-blue-2)] text-[var(--wc-blue)]",
            },
            {
              href: "/app/besoin?type=acheteur",
              label: "Trouver un acheteur",
              icon: "bag" as const,
              tone: "bg-[var(--wc-orange-2)] text-[var(--wc-orange-ink)]",
            },
            {
              href: "/app/collecteurs",
              label: "Trouver un collecteur",
              icon: "users" as const,
              tone: "bg-[var(--wc-purple-2)] text-[var(--wc-purple)]",
            },
          ].map((action) => (
            <Link key={action.href} href={action.href} className="group text-center">
              <span
                className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${action.tone} transition-transform group-hover:-translate-y-0.5`}
              >
                <Icon name={action.icon} className="h-6 w-6" />
              </span>
              <span className="mt-2 block text-micro font-medium leading-tight text-ink">
                {action.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-7">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-ink">Activités proches</h2>
          <Link
            href="/app/explorer"
            className="flex min-h-11 items-center gap-1 text-xs font-semibold text-accent"
          >
            Voir tout
            <Icon name="chevronRight" className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-3 grid gap-3">
          {nearby.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-[var(--wc-accent-2)] bg-[var(--wc-accent-2)] p-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--wc-surface)] text-accent">
            <Icon name="leaf" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">
              Chaque geste compte.
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Publiez, échangez et valorisez vos matières avec les acteurs de
              votre territoire.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
