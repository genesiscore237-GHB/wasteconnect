const engines = [
  {
    number: "01",
    title: "Publier un besoin",
    description:
      "Collecte, évacuation, transport, réception, achat de matières ou approvisionnement : le besoin est structuré, localisé et visible par les acteurs compatibles.",
  },
  {
    number: "02",
    title: "Proposer une solution",
    description:
      "Services de collecte, capacités de transport, lots de matières, stockage ou réception : chaque acteur peut rendre visibles ses capacités et ses conditions.",
  },
  {
    number: "03",
    title: "Suivre l'opération",
    description:
      "Intérêts, propositions, accords, enlèvement, pesée, réception, paiement et preuves : chaque étape est distincte et traçable.",
  },
];

const steps = [
  {
    title: "Découvrir",
    text: "Comprendre le fonctionnement, les profils et les services disponibles dans votre territoire.",
  },
  {
    title: "Créer son compte",
    text: "Choisir sa situation et ses activités : producteur, collecteur, transporteur, vendeur, acheteur, dépôt ou partenaire.",
  },
  {
    title: "Se faire vérifier",
    text: "Fournir les justificatifs nécessaires à l'activité. La vérification est distincte de l'abonnement.",
  },
  {
    title: "Publier ou rechercher",
    text: "Exprimer un besoin ou une capacité, avec une zone, des critères, des quantités et des conditions.",
  },
  {
    title: "Échanger et suivre",
    text: "Recevoir des propositions, négocier lorsque c'est autorisé, conclure un accord et suivre l'opération jusqu'à sa preuve.",
  },
];

const profiles = [
  {
    title: "Producteurs",
    audience: "Ménages, commerces, entreprises, institutions",
    items: [
      "Demander une collecte ou une évacuation",
      "Rechercher un prestataire ou un transporteur",
      "Vendre des matières triées",
      "Suivre les opérations et les paiements",
    ],
  },
  {
    title: "Collecte & logistique",
    audience: "Précollecteurs, collecteurs, transporteurs",
    items: [
      "Publier ses zones et capacités",
      "Découvrir des besoins compatibles",
      "Proposer ses services et ses prix",
      "Déclarer les preuves d'intervention",
    ],
  },
  {
    title: "Marché & valorisation",
    audience: "Vendeurs, acheteurs, agrégateurs, recycleurs, transformateurs",
    items: [
      "Publier un lot de matières",
      "Rechercher une matière ou un fournisseur",
      "Proposer un prix et négocier",
      "Suivre la pesée, la réception et le paiement",
    ],
  },
  {
    title: "Dépôts & partenaires",
    audience: "Centres de réception, dépôts, institutions, partenaires",
    items: [
      "Présenter les matières acceptées et les capacités",
      "Recevoir et contrôler des lots",
      "Coordonner les flux territoriaux",
      "Consulter les indicateurs disponibles",
    ],
  },
];

const trust = [
  {
    title: "Vérification",
    text: "Les comptes et activités sensibles peuvent être vérifiés avant d'accéder aux transactions.",
  },
  {
    title: "Modération",
    text: "Les publications peuvent être signalées, suspendues ou retirées avec un motif et un historique.",
  },
  {
    title: "Preuves",
    text: "Les étapes clés conservent leurs preuves : collecte, transport, pesée, réception, paiement.",
  },
  {
    title: "Données",
    text: "Les données sont cloisonnées par organisation et les actions sensibles sont journalisées.",
  },
];

const faqs = [
  {
    question: "WasteConnect est-il une simple application de collecte ?",
    answer:
      "Non. WasteConnect est un réseau territorial de besoins et de solutions : collecte, transport, réception, vente et achat de matières, capacités et services. La collecte reste une partie du système, pas sa limite.",
  },
  {
    question: "Tous les utilisateurs paient-ils de la même manière ?",
    answer:
      "Non. Le modèle est étudié par profil : les ménages peuvent accéder gratuitement et payer la collecte, les organisations professionnelles peuvent souscrire une offre, les collecteurs peuvent être rémunérés par commission. Les tarifs ne sont pas encore publiés.",
  },
  {
    question: "Comment sont séparés les paiements ?",
    answer:
      "Le paiement d'un accès à la plateforme, le paiement d'une collecte, le prix d'une matière et le transport sont des flux distincts. Un paiement déclaré n'est jamais considéré comme confirmé automatiquement.",
  },
  {
    question: "Puis-je vendre des matières ?",
    answer:
      "Oui, lorsque la catégorie de matière, la qualité, les acheteurs et les conditions de réception sont validés. WasteConnect ne déclare pas une matière recyclée sans preuve fiable.",
  },
  {
    question: "Dans quelles zones le service est-il disponible ?",
    answer:
      "Le pilote démarre progressivement. Les zones réellement couvertes seront annoncées. Une demande hors couverture ne doit jamais produire une fausse promesse d'affectation.",
  },
  {
    question: "Comment créer un compte ?",
    answer:
      "L'ouverture des inscriptions est progressive. Les comptes existants se connectent via la page de connexion. Aucun formulaire d'inscription factice n'est affiché tant que le parcours n'est pas disponible.",
  },
];

function LeafMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M25 6C15.5 6 8 9.5 8 18c0 3.6 2.4 6 6 6 8.5 0 11-8.5 11-18Z" />
      <path d="M6 26c2.8-6.8 7.8-11.4 15-14" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <main id="contenu" className="min-h-screen bg-bg text-ink">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
      >
        Aller au contenu
      </a>

      <header className="border-b border-line bg-bg">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <a href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-[var(--wc-accent-ink)]">
              <LeafMark className="h-6 w-6" />
            </span>
            <span>
              <span className="block text-base font-bold tracking-tight text-ink">
                WasteConnect
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                Réseau territorial
              </span>
            </span>
          </a>

          <nav aria-label="Navigation principale" className="hidden items-center gap-6 text-sm font-medium text-muted md:flex">
            <a className="hover:text-accent" href="#fonctionnement">
              Fonctionnement
            </a>
            <a className="hover:text-accent" href="#profils">
              Profils
            </a>
            <a className="hover:text-accent" href="#territoire">
              Territoire
            </a>
            <a className="hover:text-accent" href="#offres">
              Offres
            </a>
            <a className="hover:text-accent" href="#faq">
              FAQ
            </a>
          </nav>

          <a
            href="/login"
            className="inline-flex items-center justify-center rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition hover:bg-surface-2"
          >
            Se connecter
          </a>
        </div>
      </header>

      <section className="bg-[var(--wc-navy)] text-[var(--wc-navy-ink)]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8 lg:py-24">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[var(--wc-navy-2)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--wc-accent-ink)]">
                Pilote en préparation
              </span>
              <span className="rounded-full border border-[var(--wc-navy-dim)] px-3 py-1 text-xs font-medium text-[var(--wc-navy-ink)]">
                Cameroun · économie circulaire
              </span>
            </div>

            <h1 className="mt-7 max-w-3xl font-display text-4xl font-bold leading-[1.05] tracking-tight text-[var(--wc-accent-ink)] sm:text-5xl lg:text-6xl">
              Le réseau territorial des besoins et des solutions.
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--wc-navy-ink)] sm:text-lg">
              WasteConnect relie les producteurs, collecteurs, transporteurs,
              dépôts, vendeurs, acheteurs et recycleurs. Publiez un besoin,
              trouvez une capacité, concluez un accord et suivez l&apos;opération
              jusqu&apos;à sa preuve.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#fonctionnement"
                className="inline-flex items-center justify-center rounded-lg bg-[var(--wc-accent-2)] px-5 py-3 text-sm font-semibold text-[var(--wc-navy)] transition hover:bg-[var(--wc-surface)]"
              >
                Comprendre le fonctionnement
              </a>
              <a
                href="/login"
                className="inline-flex items-center justify-center rounded-lg border border-[var(--wc-navy-dim)] px-5 py-3 text-sm font-semibold text-[var(--wc-accent-ink)] transition hover:bg-[var(--wc-navy-2)]"
              >
                Accéder à mon espace
              </a>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-[var(--wc-navy-dim)]">
              Inscription progressive · Aucun tarif inventé · Les fonctionnalités
              sont activées au fur et à mesure de leur validation.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--wc-navy-dim)] bg-[var(--wc-navy-2)] p-4 shadow-xl">
            <div className="flex items-center justify-between gap-3 px-2 pb-3">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--wc-navy-dim)]">
                Exemple de réseau
              </p>
              <span className="rounded-full bg-[var(--wc-navy-2)] px-3 py-1 text-xs font-semibold text-[var(--wc-accent-ink)]">
                Biyem-Assi
              </span>
            </div>

            <div className="rounded-xl bg-surface p-4 text-ink">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg bg-[var(--wc-surface-2)] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Besoins
                  </p>
                  <p className="mt-2 text-sm font-semibold">Collecte</p>
                  <p className="text-xs text-muted">Restaurant · 3×/semaine</p>
                </div>
                <div className="rounded-lg bg-[var(--wc-surface-2)] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Offres
                  </p>
                  <p className="mt-2 text-sm font-semibold">Cartons</p>
                  <p className="text-xs text-muted">Lot trié · enlèvement</p>
                </div>
                <div className="rounded-lg bg-[var(--wc-surface-2)] p-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                    Capacités
                  </p>
                  <p className="mt-2 text-sm font-semibold">Transport</p>
                  <p className="text-xs text-muted">Zone · disponibilité</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {["Zone", "Matière", "Capacité", "Disponibilité", "Autorisation"].map(
                  (item) => (
                    <span
                      key={item}
                      className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted"
                    >
                      {item}
                    </span>
                  ),
                )}
              </div>

              <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                Illustration : aucun chiffre, aucune promesse de couverture et
                aucune donnée réelle ne sont affichés.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Trois moteurs
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Un réseau qui fonctionne dans les deux sens.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            WasteConnect ne se limite pas à recevoir des demandes de collecte.
            La plateforme rend visibles les besoins et les capacités, puis
            organise la mise en relation et le suivi.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {engines.map((engine) => (
            <article
              key={engine.number}
              className="rounded-2xl border border-line bg-surface p-6 shadow-sm"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--wc-accent-2)] text-sm font-bold text-accent">
                {engine.number}
              </span>
              <h3 className="mt-5 text-lg font-semibold text-ink">
                {engine.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {engine.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section id="fonctionnement" className="border-y border-line bg-surface-2">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Fonctionnement
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              De la découverte à la preuve.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Chaque étape est distincte. Une publication n&apos;est pas un
              accord, un accord n&apos;est pas une opération exécutée, et une
              opération exécutée n&apos;est pas automatiquement payée.
            </p>
          </div>

          <ol className="mt-8 grid gap-4 md:grid-cols-5">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-line bg-surface p-5"
              >
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-mark">
                  Étape {index + 1}
                </span>
                <h3 className="mt-3 text-base font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>

          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">
            L&apos;ouverture des inscriptions sera annoncée progressivement. Aucun
            formulaire d&apos;inscription n&apos;est affiché tant que le parcours
            complet n&apos;est pas disponible.
          </p>
        </div>
      </section>

      <section id="profils" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Profils
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Chacun peut être demandeur et offreur.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted">
            Un collecteur peut vendre les matières qu&apos;il récupère. Une
            entreprise peut produire des déchets, acheter des matières et
            rechercher un transporteur. Le compte ne se réduit pas à un rôle
            figé.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {profiles.map((profile) => (
            <article
              key={profile.title}
              className="rounded-2xl border border-line bg-surface p-6 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-ink">{profile.title}</h3>
              <p className="mt-1 text-sm font-medium text-mark">
                {profile.audience}
              </p>
              <ul className="mt-4 grid gap-2 text-sm leading-relaxed text-muted">
                {profile.items.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section id="territoire" className="border-y border-line bg-[var(--wc-surface-3)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[1fr_0.9fr] lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Territoire
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              La zone est un objet structurant, pas un simple champ.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              WasteConnect distingue la localisation d&apos;un acteur de ses
              zones d&apos;activité. Un collecteur peut intervenir dans
              plusieurs quartiers, un acheteur peut rechercher dans plusieurs
              communes, un transporteur peut desservir plusieurs destinations.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {[
                "Pays",
                "Région",
                "Ville",
                "Commune",
                "Quartier",
                "Secteur",
              ].map((zone) => (
                <span
                  key={zone}
                  className="rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-muted"
                >
                  {zone}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-6 shadow-sm">
            <h3 className="text-base font-semibold text-ink">
              Ce que le moteur prend en compte
            </h3>
            <ul className="mt-4 grid gap-3 text-sm leading-relaxed text-muted">
              <li>Zone couverte et zones voisines autorisées</li>
              <li>Catégorie de déchet ou de matière</li>
              <li>Capacité et disponibilité</li>
              <li>Vérification et autorisations</li>
              <li>Conditions commerciales acceptées</li>
            </ul>
            <p className="mt-5 rounded-lg bg-[var(--wc-warn-bg)] p-3 text-xs leading-relaxed text-[var(--wc-warn-text)]">
              Une correspondance n&apos;est pas une garantie d&apos;exécution.
              Une zone déclarée n&apos;est pas une capacité vérifiée.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Confiance
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Des règles visibles, des preuves conservées.
          </h2>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trust.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-line bg-surface p-5"
            >
              <h3 className="text-base font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {item.text}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section id="offres" className="border-y border-line bg-surface-2">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Offres
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Un modèle adapté à chaque situation.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Tous les profils ne paient pas de la même manière. Les conditions
              définitives seront publiées après validation. Aucun tarif
              n&apos;est affiché à ce stade.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <article className="rounded-2xl border border-line bg-surface p-6">
              <h3 className="text-base font-semibold text-ink">Ménages</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Accès gratuit à la plateforme et paiement de la collecte selon
                les conditions acceptées. Modèle proposé, à valider.
              </p>
            </article>
            <article className="rounded-2xl border border-line bg-surface p-6">
              <h3 className="text-base font-semibold text-ink">
                Organisations professionnelles
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Offre ou contrat selon l&apos;activité, les sites et les
                utilisateurs. Conditions à valider.
              </p>
            </article>
            <article className="rounded-2xl border border-line bg-surface p-6">
              <h3 className="text-base font-semibold text-ink">Collecteurs</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Accès gratuit et rémunération par commission sur les missions
                réalisées. Modèle proposé, à valider.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
            Questions fréquentes
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Comprendre avant de s&apos;engager.
          </h2>
        </div>

        <div className="mt-8 grid gap-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-line bg-surface p-5"
            >
              <summary className="cursor-pointer list-none text-sm font-semibold text-ink marker:hidden">
                <span className="flex items-start justify-between gap-4">
                  <span>{faq.question}</span>
                  <span
                    aria-hidden="true"
                    className="mt-0.5 text-lg leading-none text-accent transition group-open:rotate-45"
                  >
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      <footer className="border-t border-line bg-[var(--wc-navy)] text-[var(--wc-navy-ink)]">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--wc-navy-2)] text-[var(--wc-accent-ink)]">
                <LeafMark className="h-5 w-5" />
              </span>
              <span className="text-base font-bold text-[var(--wc-accent-ink)]">WasteConnect</span>
            </div>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--wc-navy-ink)]">
              Plateforme territoriale de coordination, de mise en relation et de
              traçabilité pour la collecte et la valorisation des déchets.
              Pilote en préparation : aucune fonctionnalité non disponible
              n&apos;est présentée comme active.
            </p>
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <a className="text-[var(--wc-navy-ink)] hover:text-[var(--wc-accent-ink)]" href="/login">
              Se connecter
            </a>
            <a className="text-[var(--wc-navy-ink)] hover:text-[var(--wc-accent-ink)]" href="/api/health">
              État du service
            </a>
            <a className="text-[var(--wc-navy-ink)] hover:text-[var(--wc-accent-ink)]" href="/api/genesis/status">
              Statut Genesis
            </a>
          </div>
        </div>

        <div className="border-t border-[var(--wc-navy-2)]">
          <p className="mx-auto max-w-7xl px-5 py-4 text-xs text-[var(--wc-navy-dim)] lg:px-8">
            WasteConnect — GENESIS CORE · Réseau territorial des besoins et des
            solutions · 2026
          </p>
        </div>
      </footer>
    </main>
  );
}
