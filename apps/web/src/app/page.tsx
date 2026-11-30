const spaces = [
  {
    title: "Application mobile client",
    status: "Planifiée — Phase 3",
    description:
      "Demander une collecte, recevoir un devis, suivre l'intervention, payer et signaler un problème.",
  },
  {
    title: "PWA collecteur",
    status: "Planifiée — Phase 2",
    description:
      "Recevoir les missions, accepter ou refuser, déclarer la collecte, ajouter les preuves et la réception.",
  },
  {
    title: "Back-office web",
    status: "En construction — Phase 1",
    description:
      "Qualifier les demandes, affecter les missions, suivre les paiements et les réclamations.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-10 px-6 py-12">
      <header className="flex flex-col gap-4 border-b border-line pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold tracking-wide text-white">
            GENESIS CORE
          </span>
          <span className="rounded-full bg-[var(--wc-warn-bg)] px-3 py-1 text-xs font-semibold text-[var(--wc-warn-text)]">
            P0 — cadrage
          </span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">
          WasteConnect
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted">
          Plateforme de gestion, de collecte et de valorisation des déchets.
          Trois espaces, un moteur métier centralisé, une seule source de vérité.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {spaces.map((space) => (
          <article
            key={space.title}
            className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-ink">{space.title}</h2>
            <p className="text-sm font-medium text-mark">{space.status}</p>
            <p className="text-sm leading-relaxed text-muted">{space.description}</p>
          </article>
        ))}
      </section>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-lg font-semibold text-ink">Socle technique</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Le monorepo est initialisé : TypeScript strict, Next.js 15, tRPC 11,
          Drizzle/PostgreSQL, tokens Genesis, contrats Zod et machines à états
          testées. Les modules d'authentification, de RBAC et de tenancy arrivent
          au P1.
        </p>
        <ul className="mt-4 grid gap-2 text-sm text-muted sm:grid-cols-2">
          <li>• Next.js 15 App Router + React 19</li>
          <li>• tRPC 11 + Zod</li>
          <li>• PostgreSQL + Drizzle (migrations append-only)</li>
          <li>• Connecteur Genesis Core (contexte, gates)</li>
        </ul>
      </section>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-lg font-semibold text-ink">Points de contrôle</h2>
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          <a
            className="rounded-md border border-line px-3 py-2 font-medium text-accent hover:bg-[var(--wc-accent-2)]"
            href="/api/health"
          >
            /api/health
          </a>
          <a
            className="rounded-md border border-line px-3 py-2 font-medium text-accent hover:bg-[var(--wc-accent-2)]"
            href="/api/genesis/status"
          >
            /api/genesis/status
          </a>
          <a
            className="rounded-md border border-line px-3 py-2 font-medium text-accent hover:bg-[var(--wc-accent-2)]"
            href="/api/trpc/health.ping"
          >
            /api/trpc/health.ping
          </a>
        </div>
      </section>

      <footer className="mt-auto border-t border-line pt-6 text-xs text-muted">
        WasteConnect — documentation d'autorité : <code>01_CAHIER_DES_CHARGES_FONCTIONNEL.md</code>.
        Aucune fonctionnalité métier n'est déclarée terminée à ce stade.
      </footer>
    </main>
  );
}
