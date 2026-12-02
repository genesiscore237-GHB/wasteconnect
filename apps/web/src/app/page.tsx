import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { SectionLabel } from "@/components/ui/section-label";
import { TerritoryMap } from "@/components/territory-map";

const functions = [
  {
    title: "Exprimer",
    text: "Un besoin de collecte, de transport, de réception ou d'achat. Une zone, une matière, une quantité, des conditions.",
  },
  {
    title: "Proposer",
    text: "Un service, une capacité, un lot de matières ou un débouché. Des zones, des disponibilités, des tarifs.",
  },
  {
    title: "Relier",
    text: "Des propositions, un accord, une opération suivie. Des preuves à chaque étape, pas de promesse non tenue.",
  },
];

const steps = [
  {
    title: "Comprendre le réseau",
    text: "Identifier les acteurs, les zones et les services utiles à votre activité.",
  },
  {
    title: "Choisir ses activités",
    text: "Producteur, collecteur, transporteur, vendeur, acheteur, dépôt ou partenaire. Un compte peut en cumuler plusieurs.",
  },
  {
    title: "Se faire vérifier",
    text: "Fournir les justificatifs de l'activité. La vérification est distincte de l'abonnement.",
  },
  {
    title: "Publier ou rechercher",
    text: "Exprimer un besoin ou une capacité avec une zone, des critères et des conditions.",
  },
  {
    title: "Suivre jusqu'à la preuve",
    text: "Proposition, accord, opération, pesée, réception, paiement. Chaque étape laisse une trace.",
  },
];

const profiles = [
  {
    title: "Producteurs",
    text: "Ménages, commerces, entreprises, institutions. Demander une collecte, vendre des matières, rechercher un prestataire.",
  },
  {
    title: "Collecte et logistique",
    text: "Précollecteurs, collecteurs, transporteurs. Publier ses zones et capacités, répondre à des besoins, déclarer les preuves.",
  },
  {
    title: "Marché et valorisation",
    text: "Vendeurs, acheteurs, agrégateurs, recycleurs, transformateurs. Publier un lot, rechercher une matière, négocier, suivre la pesée.",
  },
  {
    title: "Dépôts et partenaires",
    text: "Centres de réception, dépôts, institutions. Présenter les matières acceptées, recevoir, coordonner, mesurer.",
  },
];

const trust = [
  {
    title: "Vérification",
    text: "Les comptes et activités sensibles peuvent être contrôlés avant les transactions.",
  },
  {
    title: "Modération",
    text: "Les publications peuvent être signalées, suspendues ou retirées avec un motif.",
  },
  {
    title: "Preuves",
    text: "Collecte, transport, pesée, réception et paiement conservent leurs preuves.",
  },
  {
    title: "Données",
    text: "Les données sont cloisonnées par organisation et les actions sensibles sont journalisées.",
  },
];

const offers = [
  {
    audience: "Ménages",
    access: "Accès gratuit",
    model: "Paiement de la collecte selon les conditions acceptées.",
    status: "Modèle proposé, à valider",
  },
  {
    audience: "Organisations",
    access: "Offre ou contrat",
    model: "Selon l'activité, les sites et les utilisateurs.",
    status: "Conditions à valider",
  },
  {
    audience: "Collecteurs",
    access: "Accès gratuit",
    model: "Rémunération par commission sur les missions réalisées.",
    status: "Modèle proposé, à valider",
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
      "Oui, lorsque la catégorie, la qualité, les acheteurs et les conditions de réception sont validés. Aucune matière n'est déclarée recyclée sans preuve fiable.",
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

export default function HomePage() {
  return (
    <main id="contenu" className="min-h-dvh overflow-x-clip bg-bg text-ink">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
      >
        Aller au contenu
      </a>

      <header className="border-b border-line bg-bg">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <a href="/" aria-label="WasteConnect, accueil">
            <Logo />
          </a>

          <nav
            aria-label="Navigation principale"
            className="hidden items-center gap-6 text-sm font-medium text-muted md:flex"
          >
            <a className="transition-colors hover:text-accent" href="#reseau">
              Le réseau
            </a>
            <a className="transition-colors hover:text-accent" href="#fonctionnement">
              Fonctionnement
            </a>
            <a className="transition-colors hover:text-accent" href="#profils">
              Profils
            </a>
            <a className="transition-colors hover:text-accent" href="#territoire">
              Territoire
            </a>
            <a className="transition-colors hover:text-accent" href="#offres">
              Offres
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <details className="relative md:hidden">
              <summary className="flex h-9 cursor-pointer list-none items-center rounded-md border border-line bg-surface px-3 text-sm font-medium text-ink">
                Menu
              </summary>
              <div className="absolute right-0 z-40 mt-2 flex w-52 flex-col gap-1 rounded-lg border border-line bg-surface p-2 shadow-md">
                {[
                  ["Le réseau", "#reseau"],
                  ["Fonctionnement", "#fonctionnement"],
                  ["Profils", "#profils"],
                  ["Territoire", "#territoire"],
                  ["Offres", "#offres"],
                  ["FAQ", "#faq"],
                ].map(([label, href]) => (
                  <a
                    key={href}
                    href={href}
                    className="rounded-md px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-ink"
                  >
                    {label}
                  </a>
                ))}
                <a
                  href="/app"
                  className="rounded-md px-3 py-2 text-sm font-semibold text-accent hover:bg-surface-2"
                >
                  Démo mobile
                </a>
                <a
                  href="/login"
                  className="mt-1 rounded-md border-t border-line px-3 py-2 text-sm font-semibold text-accent hover:bg-surface-2"
                >
                  Se connecter
                </a>
              </div>
            </details>
            <div className="hidden items-center gap-1 sm:flex">
              <ButtonLink href="/app" variant="ghost" size="sm">
                Démo mobile
              </ButtonLink>
              <ButtonLink href="/login" variant="secondary" size="sm">
                Se connecter
              </ButtonLink>
            </div>
          </div>
        </div>
      </header>

      <section className="overflow-hidden bg-[var(--wc-navy)] text-[var(--wc-navy-ink)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:px-8 lg:py-20">
          <div className="min-w-0">
            <p className="wc-rise font-mono text-xs text-[var(--wc-navy-dim)]">
              Réseau territorial au Cameroun, économie circulaire
            </p>

            <h1 className="wc-rise wc-rise-delay-1 mt-5 max-w-2xl font-display text-4xl font-bold leading-[1.04] tracking-tight text-[var(--wc-accent-ink)] sm:text-5xl lg:text-6xl">
              Chaque besoin a une capacité quelque part.
            </h1>

            <p className="wc-rise wc-rise-delay-2 mt-6 max-w-xl text-base leading-relaxed text-[var(--wc-navy-ink)] sm:text-lg">
              WasteConnect rend visibles les besoins, les services et les
              matières d&apos;un territoire. Producteurs, collecteurs,
              transporteurs, dépôts, vendeurs et acheteurs s&apos;y trouvent,
              négocient et suivent l&apos;opération jusqu&apos;à sa preuve.
            </p>

            <div className="wc-rise wc-rise-delay-2 mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/app" variant="inverse" size="lg" className="w-full sm:w-auto">
                Voir la démo mobile
              </ButtonLink>
              <ButtonLink href="/login" variant="outline-inverse" size="lg" className="w-full sm:w-auto">
                Accéder à mon espace
              </ButtonLink>
            </div>

            <p className="mt-5 max-w-xl text-xs leading-relaxed text-[var(--wc-navy-dim)]">
              Pilote en préparation. Inscription progressive. Aucun tarif
              inventé. Les fonctionnalités sont activées au fur et à mesure de
              leur validation.
            </p>
          </div>

          <div className="wc-rise wc-rise-delay-1 min-w-0">
            <TerritoryMap className="mx-auto block aspect-square w-full max-w-[340px] text-[var(--wc-navy-dim)] sm:max-w-[440px] lg:max-w-[520px]" />
            <p className="mt-2 text-center font-mono text-[10px] text-[var(--wc-navy-dim)]">
              Lecture illustrative, aucune donnée réelle.
            </p>
          </div>
        </div>

        <div className="border-t border-[var(--wc-navy-2)]">
          <div className="mx-auto grid max-w-7xl divide-y divide-[var(--wc-navy-2)] px-5 sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:px-8">
            {["Publier un besoin", "Proposer une capacité", "Suivre une opération"].map(
              (item) => (
                <p
                  key={item}
                  className="px-0 py-4 font-mono text-xs text-[var(--wc-navy-dim)] sm:px-5 sm:first:pl-0 sm:last:pr-0"
                >
                  {item}
                </p>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-surface-3">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:px-8">
          <p className="max-w-3xl font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl">
            Un annuaire liste des acteurs. Un réseau rend leurs capacités
            utilisables.
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            {["Une zone", "Une capacité", "Une preuve"].map((item) => (
              <p key={item} className="border-t border-line pt-3 text-sm text-muted">
                {item}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section id="reseau" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <SectionLabel>Le réseau</SectionLabel>
        <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <h2 className="max-w-xl font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
            Trois façons d&apos;entrer dans le réseau.
          </h2>
          <div className="grid gap-8 sm:grid-cols-3">
            {functions.map((item) => (
              <article key={item.title} className="border-t border-line pt-4">
                <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="fonctionnement" className="border-y border-line bg-surface-2">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
          <div>
            <SectionLabel>Fonctionnement</SectionLabel>
            <h2 className="mt-4 max-w-md font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              De la publication à la preuve.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              Chaque étape est distincte. Une publication n&apos;est pas un
              accord, un accord n&apos;est pas une opération exécutée, et une
              opération exécutée n&apos;est pas automatiquement payée.
            </p>
            <p className="mt-6 max-w-md text-xs leading-relaxed text-muted">
              L&apos;ouverture des inscriptions sera annoncée progressivement.
              Aucun formulaire d&apos;inscription n&apos;est affiché tant que le
              parcours complet n&apos;est pas disponible.
            </p>
          </div>

          <ol className="border-t border-line">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="grid grid-cols-[48px_1fr] gap-4 border-b border-line py-5"
              >
                <span className="font-mono text-xs text-mark">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="profils" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <SectionLabel>Profils</SectionLabel>
            <h2 className="mt-4 max-w-md font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              Un compte, plusieurs activités.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              Un collecteur peut vendre les matières qu&apos;il récupère. Une
              entreprise peut produire des déchets, acheter des matières et
              rechercher un transporteur. Le compte ne se réduit pas à un rôle
              figé.
            </p>
          </div>

          <div className="divide-y divide-line border-y border-line">
            {profiles.map((profile) => (
              <article key={profile.title} className="grid gap-2 py-5 sm:grid-cols-[0.8fr_1.2fr] sm:gap-6">
                <h3 className="text-base font-semibold text-ink">{profile.title}</h3>
                <p className="text-sm leading-relaxed text-muted">{profile.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="territoire" className="bg-[var(--wc-navy)] text-[var(--wc-navy-ink)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-2 lg:gap-16 lg:px-8">
          <div>
            <SectionLabel inverse>Territoire</SectionLabel>
            <h2 className="mt-4 max-w-lg font-display text-3xl font-bold leading-tight tracking-tight text-[var(--wc-accent-ink)] sm:text-4xl">
              La zone est le contexte de l&apos;opération.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--wc-navy-ink)]">
              WasteConnect distingue la localisation d&apos;un acteur de ses
              zones d&apos;activité. Un collecteur peut intervenir dans plusieurs
              quartiers, un acheteur peut rechercher dans plusieurs communes, un
              transporteur peut desservir plusieurs destinations.
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {["Pays", "Région", "Ville", "Commune", "Quartier", "Secteur"].map(
                (zone) => (
                  <span
                    key={zone}
                    className="rounded-full border border-[var(--wc-navy-2)] px-3 py-1 font-mono text-[11px] text-[var(--wc-navy-dim)]"
                  >
                    {zone}
                  </span>
                ),
              )}
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2">
            <div className="border-t border-[var(--wc-navy-2)] pt-4">
              <h3 className="text-sm font-semibold text-[var(--wc-accent-ink)]">
                Filtres durs
              </h3>
              <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-[var(--wc-navy-ink)]">
                <li>Zone couverte</li>
                <li>Catégorie acceptée</li>
                <li>Capacité suffisante</li>
                <li>Vérification valide</li>
                <li>Disponibilité</li>
              </ul>
            </div>
            <div className="border-t border-[var(--wc-navy-2)] pt-4">
              <h3 className="text-sm font-semibold text-[var(--wc-accent-ink)]">
                Signaux de classement
              </h3>
              <ul className="mt-3 grid gap-2 text-sm leading-relaxed text-[var(--wc-navy-ink)]">
                <li>Distance</li>
                <li>Prix et conditions</li>
                <li>Réactivité</li>
                <li>Capacité restante</li>
                <li>Historique</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--wc-navy-2)]">
          <p className="mx-auto max-w-7xl px-5 py-4 text-xs leading-relaxed text-[var(--wc-navy-dim)] lg:px-8">
            Une correspondance n&apos;est pas une garantie d&apos;exécution. Une
            zone déclarée n&apos;est pas une capacité vérifiée.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <SectionLabel>Confiance</SectionLabel>
        <h2 className="mt-4 max-w-2xl font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
          Des règles visibles, des preuves conservées.
        </h2>

        <div className="mt-8 grid gap-6 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
          {trust.map((item) => (
            <article key={item.title}>
              <h3 className="text-base font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="offres" className="border-y border-line bg-surface-3">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <SectionLabel>Offres</SectionLabel>
          <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-end lg:gap-16">
            <h2 className="max-w-lg font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              Un modèle adapté à chaque situation.
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-muted">
              Tous les profils ne paient pas de la même manière. Les conditions
              définitives seront publiées après validation. Aucun tarif
              n&apos;est affiché à ce stade.
            </p>
          </div>

          <div className="mt-8 border-y border-line">
            <div className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
              {offers.map((offer) => (
                <article key={offer.audience} className="px-0 py-6 md:px-6 md:first:pl-0 md:last:pr-0">
                  <h3 className="text-base font-semibold text-ink">{offer.audience}</h3>
                  <p className="mt-3 text-sm font-medium text-accent">{offer.access}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{offer.model}</p>
                  <p className="mt-4 font-mono text-[10px] text-muted">{offer.status}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionLabel>Questions fréquentes</SectionLabel>
            <h2 className="mt-4 max-w-md font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              Comprendre avant de s&apos;engager.
            </h2>
          </div>

          <div className="border-t border-line">
            {faqs.map((faq) => (
              <details key={faq.question} className="group border-b border-line py-5">
                <summary className="cursor-pointer list-none text-sm font-semibold text-ink marker:hidden">
                  <span className="flex items-start justify-between gap-4">
                    <span>{faq.question}</span>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 text-lg leading-none text-accent transition-transform duration-150 group-open:rotate-45"
                    >
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-[var(--wc-navy)] text-[var(--wc-navy-ink)]">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 lg:grid-cols-[1.2fr_0.8fr] lg:px-8">
          <div>
            <Logo inverse />
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-[var(--wc-navy-ink)]">
              Plateforme territoriale de coordination, de mise en relation et de
              traçabilité pour la collecte et la valorisation des déchets.
              Pilote en préparation : aucune fonctionnalité non disponible
              n&apos;est présentée comme active.
            </p>
            <p className="mt-4 max-w-xl text-xs leading-relaxed text-[var(--wc-navy-dim)]">
              WasteConnect — GENESIS CORE, 2026.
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
            <a
              className="mt-3 font-mono text-[10px] text-[var(--wc-navy-dim)] hover:text-[var(--wc-navy-ink)]"
              href="/prototype/onboarding"
            >
              Prototype d&apos;inscription (interne)
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
