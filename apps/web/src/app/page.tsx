import Link from "next/link";
import type { ReactNode } from "react";
import { CityBinIllustration } from "@/components/city-bin-illustration";
import { MobileNav } from "@/components/mobile-nav";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/ui/logo";
import { Icon, type IconName } from "@/components/icons";

const navItems = [
  { label: "Accueil", href: "#accueil" },
  { label: "Solutions", href: "#solutions" },
  { label: "À propos", href: "#a-propos" },
  { label: "Contact", href: "#contact" },
];

const checklist: Array<{ label: string; icon: IconName }> = [
  { label: "Connectez les acteurs", icon: "users" },
  { label: "Trouvez des solutions", icon: "search" },
  { label: "Valorisez les matières", icon: "recycle" },
  { label: "Agissez pour l'environnement", icon: "leaf" },
];

const pillars: Array<{ title: string; text: string; icon: IconName }> = [
  {
    title: "Un réseau local",
    text: "Besoins, capacités et matières d'un même territoire.",
    icon: "mapPin",
  },
  {
    title: "Des propositions comparables",
    text: "Prix, conditions et disponibilités à confronter.",
    icon: "message",
  },
  {
    title: "Des preuves à chaque étape",
    text: "Collecte, réception et paiement laissent une trace.",
    icon: "shield",
  },
];

const solutions: Array<{
  title: string;
  text: string;
  icon: IconName;
  href: string;
  tone: string;
}> = [
  {
    title: "Demande de collecte",
    text: "Faites enlever vos déchets au bon moment, avec des conditions claires.",
    icon: "truck",
    href: "/app/besoin?type=collecte",
    tone: "bg-[var(--wc-accent-2)] text-accent",
  },
  {
    title: "Vente de matières",
    text: "Publiez vos matières triées et trouvez un débouché local.",
    icon: "package",
    href: "/app/besoin?type=vente",
    tone: "bg-[var(--wc-blue-2)] text-[var(--wc-blue)]",
  },
  {
    title: "Recherche de prestataire",
    text: "Identifiez un collecteur ou un transporteur disponible près de vous.",
    icon: "search",
    href: "/app/collecteurs",
    tone: "bg-[var(--wc-orange-2)] text-[var(--wc-orange-ink)]",
  },
  {
    title: "Offres de services",
    text: "Comparez les propositions et choisissez la mieux adaptée.",
    icon: "grid",
    href: "/app/explorer?tab=offres",
    tone: "bg-[var(--wc-purple-2)] text-[var(--wc-purple)]",
  },
];

const steps = [
  {
    title: "Publiez votre besoin",
    text: "Une zone, une matière, une quantité, des conditions.",
  },
  {
    title: "Recevez des propositions",
    text: "Des acteurs vérifiés, des offres comparables, un choix éclairé.",
  },
  {
    title: "Suivez jusqu'à la preuve",
    text: "Collecte, transport, pesée, réception : chaque étape laisse une trace.",
  },
];

const profiles: Array<{
  title: string;
  text: string;
  icon: IconName;
  tone: string;
}> = [
  {
    title: "Producteurs",
    text: "Ménages, commerces et institutions qui demandent une collecte ou vendent des matières.",
    icon: "home",
    tone: "bg-[var(--wc-accent-2)] text-accent",
  },
  {
    title: "Collecteurs",
    text: "Précollecteurs, collecteurs et transporteurs qui proposent leurs capacités.",
    icon: "truck",
    tone: "bg-[var(--wc-blue-2)] text-[var(--wc-blue)]",
  },
  {
    title: "Marché",
    text: "Vendeurs, acheteurs, agrégateurs et recycleurs qui valorisent les matières.",
    icon: "recycle",
    tone: "bg-[var(--wc-orange-2)] text-[var(--wc-orange-ink)]",
  },
  {
    title: "Partenaires",
    text: "Dépôts, institutions et partenaires qui structurent la filière locale.",
    icon: "building",
    tone: "bg-[var(--wc-purple-2)] text-[var(--wc-purple)]",
  },
];

const trust: Array<{ title: string; text: string; icon: IconName }> = [
  {
    title: "Vérification",
    text: "Les comptes et activités sensibles peuvent être contrôlés avant les transactions.",
    icon: "shield",
  },
  {
    title: "Modération",
    text: "Les publications peuvent être signalées, suspendues ou retirées avec un motif.",
    icon: "message",
  },
  {
    title: "Preuves",
    text: "Collecte, transport, pesée, réception et paiement conservent leurs preuves.",
    icon: "file",
  },
  {
    title: "Données",
    text: "Les données sont cloisonnées par organisation et les actions sensibles sont journalisées.",
    icon: "users",
  },
];

const offers: Array<{
  audience: string;
  access: string;
  model: string;
  status: string;
  icon: IconName;
}> = [
  {
    audience: "Ménages",
    access: "Accès gratuit",
    model: "Paiement de la collecte selon les conditions acceptées.",
    status: "Modèle proposé, à valider",
    icon: "home",
  },
  {
    audience: "Organisations",
    access: "Offre ou contrat",
    model: "Selon l'activité, les sites et les utilisateurs.",
    status: "Conditions à valider",
    icon: "building",
  },
  {
    audience: "Collecteurs",
    access: "Accès gratuit",
    model: "Rémunération par commission sur les missions réalisées.",
    status: "Modèle proposé, à valider",
    icon: "truck",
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
];

function Eyebrow({
  children,
  inverse = false,
}: {
  children: ReactNode;
  inverse?: boolean;
}) {
  return (
    <p
      className={`flex items-center gap-2 text-xs font-semibold ${
        inverse ? "text-[var(--wc-navy-dim)]" : "text-accent"
      }`}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </p>
  );
}

export default function HomePage() {
  return (
    <main id="contenu" className="min-h-dvh overflow-x-clip bg-bg text-ink">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
      >
        Aller au contenu
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 lg:px-8">
          <Link href="/" aria-label="WasteConnect, accueil" className="flex min-h-11 shrink-0 items-center">
            <Logo />
          </Link>

          <nav
            aria-label="Navigation principale"
            className="hidden items-center gap-6 text-sm font-medium text-muted md:flex"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-accent"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden items-center sm:flex">
              <ButtonLink href="/app" variant="ghost" size="sm">
                Démo mobile
              </ButtonLink>
            </div>
            <div className="hidden min-[380px]:flex">
              <ButtonLink href="/login" size="md">
                Se connecter
              </ButtonLink>
            </div>
            <MobileNav items={navItems} />
          </div>
        </div>
      </header>

      <section id="accueil" className="relative overflow-hidden bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-20 h-64 w-64 rounded-full bg-[var(--wc-brand-2)] opacity-60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-40 h-72 w-72 rounded-full bg-[var(--wc-blue-2)] opacity-50 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-10 lg:px-8 lg:pb-14 lg:pt-16">
          <div className="grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-14">
            <div>
              <Badge tone="success">
                <Icon name="leaf" className="h-3.5 w-3.5" />
                Plateforme territoriale · Cameroun
              </Badge>

              <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-[1.04] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Ensemble pour une ville plus propre et un{" "}
                <span className="text-accent">avenir durable</span>.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-body sm:text-lg">
                Trouvez, proposez et échangez des services et des matières
                recyclables en toute confiance. WasteConnect relie les acteurs
                du territoire, du besoin jusqu&apos;à la preuve.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="/app" size="lg">
                  Découvrir la démo
                  <Icon name="arrowRight" className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="#solutions" variant="secondary" size="lg">
                  Voir le fonctionnement
                  <Icon name="chevronDown" className="h-4 w-4" />
                </ButtonLink>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-muted">
                Pilote en préparation. La démonstration mobile est ouverte ;
                l&apos;inscription reste progressive. Aucun paiement réel.
              </p>

              <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
                {checklist.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-2.5 text-sm text-body"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--wc-accent-2)] text-accent">
                      <Icon name={item.icon} className="h-3.5 w-3.5" />
                    </span>
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative">
              <CityBinIllustration className="aspect-[4/3] w-full lg:aspect-[5/4]" />
              <div className="absolute -bottom-3 left-4 hidden items-center gap-2 rounded-2xl border border-line bg-surface/95 px-3 py-2 shadow-md backdrop-blur sm:flex">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--wc-accent-2)] text-accent">
                  <Icon name="shield" className="h-4 w-4" />
                </span>
                <span className="text-micro leading-tight text-muted">
                  Preuves conservées
                  <span className="block font-semibold text-ink">
                    à chaque étape
                  </span>
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {pillars.map((pillar) => (
              <div
                key={pillar.title}
                className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-sm"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--wc-accent-2)] text-accent">
                  <Icon name={pillar.icon} className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {pillar.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {pillar.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-center text-2xs leading-relaxed text-[var(--wc-faint)]">
            Aucun chiffre d&apos;activité n&apos;est affiché : les résultats du
            pilote seront publiés après validation.
          </p>
        </div>
      </section>

      <section id="solutions" className="scroll-mt-24 bg-bg py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <Eyebrow>Une plateforme, plusieurs possibilités</Eyebrow>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Un point d&apos;entrée pour chaque acteur.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              Que vous ayez un besoin, une matière ou une capacité, le parcours
              reste simple : publier, comparer, choisir, suivre jusqu&apos;à la
              preuve.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {solutions.map((solution) => (
              <Link
                key={solution.title}
                href={solution.href}
                className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[var(--wc-brand)] hover:shadow-md"
              >
                <div>
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${solution.tone}`}
                  >
                    <Icon name={solution.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-semibold text-ink">
                    {solution.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    {solution.text}
                  </p>
                </div>
                <span className="mt-4 flex items-center gap-1 text-micro font-semibold text-accent">
                  Explorer
                  <Icon
                    name="arrowRight"
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="territoire" className="scroll-mt-24 bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
            <div>
              <Eyebrow>Territoire</Eyebrow>
              <h2 className="mt-3 max-w-lg text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Une correspondance locale, pas une promesse.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
                Les acteurs déclarent leurs zones, leurs capacités et leurs
                matières. WasteConnect rapproche un besoin d&apos;une capacité
                disponible, sans confondre une mise en relation avec une
                exécution garantie.
              </p>
              <p className="mt-3 max-w-lg text-xs leading-relaxed text-[var(--wc-faint)]">
                La couverture réelle du pilote sera annoncée zone par zone.
                Aucune couverture nationale n&apos;est promise à ce stade.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  title: "Zones déclarées",
                  text: "Les lieux et zones de service sont explicites, pas devinés.",
                  icon: "mapPin" as const,
                },
                {
                  title: "Besoin → capacité",
                  text: "La mise en relation rapproche une demande et une offre disponibles.",
                  icon: "users" as const,
                },
                {
                  title: "Couverture progressive",
                  text: "Le pilote ouvre ses zones au fur et à mesure des validations.",
                  icon: "shield" as const,
                },
              ].map((item) => (
                <article
                  key={item.title}
                  className="rounded-2xl border border-line bg-bg p-4"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--wc-surface)] text-accent">
                    <Icon name={item.icon} className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-sm font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {item.text}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[var(--wc-navy)] py-16 text-[var(--wc-navy-ink)] sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16 lg:px-8">
          <div>
            <Eyebrow inverse>Comment ça marche</Eyebrow>
            <h2 className="mt-3 max-w-md text-3xl font-bold tracking-tight text-[var(--wc-accent-ink)] sm:text-4xl">
              Du besoin à la preuve, sans zone d&apos;ombre.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--wc-navy-ink)]">
              Chaque demande, proposition, collecte et réception peut laisser
              une trace. Le pilote teste ce parcours avec des données
              contrôlées, avant d&apos;ouvrir plus largement.
            </p>
            <ButtonLink
              href="/app"
              variant="inverse"
              size="lg"
              className="mt-6"
            >
              Ouvrir la démonstration
              <Icon name="arrowRight" className="h-4 w-4" />
            </ButtonLink>
          </div>

          <div className="grid gap-3">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="flex gap-3 rounded-2xl border border-[var(--wc-navy-2)] bg-[var(--wc-navy-2)] p-4"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--wc-surface)] text-sm font-bold text-[var(--wc-navy)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--wc-accent-ink)]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--wc-navy-ink)]">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="a-propos" className="scroll-mt-24 bg-surface py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16 lg:px-8">
          <div>
            <Eyebrow>À propos</Eyebrow>
            <h2 className="mt-3 max-w-lg text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Un réseau territorial, pas une simple application de collecte.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
              WasteConnect rend visibles les besoins, les services et les
              matières d&apos;un territoire. Producteurs, collecteurs,
              transporteurs, dépôts, vendeurs et acheteurs s&apos;y trouvent,
              négocient et suivent l&apos;opération jusqu&apos;à sa preuve.
            </p>
            <p className="mt-4 max-w-lg text-xs leading-relaxed text-[var(--wc-faint)]">
              Le pilote démarre progressivement. Les fonctionnalités et les
              zones réellement disponibles sont annoncées au fur et à mesure de
              leur validation.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {trust.map((item) => (
              <article
                key={item.title}
                className="rounded-2xl border border-line bg-surface p-5 shadow-sm"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--wc-accent-2)] text-accent">
                  <Icon name={item.icon} className="h-4 w-4" />
                </span>
                <h3 className="mt-3 text-sm font-semibold text-ink">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  {item.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="profils" className="scroll-mt-24 bg-bg py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-xl">
            <Eyebrow>Pour qui ?</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Chaque acteur a sa place dans le réseau.
            </h2>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {profiles.map((profile) => (
              <article
                key={profile.title}
                className="rounded-2xl border border-line bg-surface p-5 shadow-sm"
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${profile.tone}`}
                >
                  <Icon name={profile.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-3 text-sm font-semibold text-ink">
                  {profile.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  {profile.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="offres" className="scroll-mt-24 border-y border-line bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-end lg:gap-16">
            <div>
              <Eyebrow>Offres</Eyebrow>
              <h2 className="mt-3 max-w-lg text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Un modèle adapté à chaque situation.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-muted">
              Tous les profils ne paient pas de la même manière. Les conditions
              définitives seront publiées après validation. Aucun tarif
              n&apos;est affiché à ce stade.
            </p>
          </div>

          <div className="mt-8 grid gap-3 lg:grid-cols-3">
            {offers.map((offer) => (
              <article
                key={offer.audience}
                className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--wc-accent-2)] text-accent">
                    <Icon name={offer.icon} className="h-5 w-5" />
                  </span>
                  <Badge tone="neutral">{offer.status}</Badge>
                </div>
                <h3 className="mt-4 text-base font-semibold text-ink">
                  {offer.audience}
                </h3>
                <p className="mt-1 text-sm font-medium text-accent">
                  {offer.access}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {offer.model}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="scroll-mt-24 bg-bg py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16 lg:px-8">
          <div>
            <Eyebrow>Questions fréquentes</Eyebrow>
            <h2 className="mt-3 max-w-md text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Comprendre avant de s&apos;engager.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Les réponses disponibles aujourd&apos;hui. Les points encore
              ouverts seront publiés avec les décisions du pilote.
            </p>
          </div>

          <div className="grid gap-2">
            {faqs.map((faq) => (
              <details
                key={faq.question}
                className="group rounded-2xl border border-line bg-surface px-5 py-4"
              >
                <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-semibold text-ink marker:hidden">
                  <span className="flex w-full items-start justify-between gap-4">
                    <span>{faq.question}</span>
                    <span
                      aria-hidden="true"
                      className="mt-0.5 text-lg leading-none text-accent transition-transform duration-150 group-open:rotate-45"
                    >
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-3 max-w-2xl text-xs leading-relaxed text-muted">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="overflow-hidden rounded-3xl bg-[var(--wc-navy)] p-6 text-[var(--wc-navy-ink)] sm:p-10">
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-12">
              <div>
                <Eyebrow inverse>Contact</Eyebrow>
                <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight text-[var(--wc-accent-ink)] sm:text-4xl">
                  Parlons de votre territoire.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--wc-navy-ink)]">
                  Le pilote ouvre progressivement. En attendant l&apos;ouverture
                  du canal de contact officiel, découvrez le parcours mobile ou
                  connectez-vous à votre espace.
                </p>
                <p className="mt-3 text-2xs leading-relaxed text-[var(--wc-navy-dim)]">
                  Le canal de contact officiel sera publié à l&apos;ouverture du
                  pilote. Aucune adresse ou promesse de réponse n&apos;est
                  inventée.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                <ButtonLink href="/app" variant="inverse" size="lg">
                  Ouvrir la démo
                  <Icon name="arrowRight" className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink
                  href="/login"
                  variant="outline-inverse"
                  size="lg"
                >
                  Se connecter
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[var(--wc-navy)] text-[var(--wc-navy-ink)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr] lg:px-8">
          <div>
            <Logo inverse />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[var(--wc-navy-ink)]">
              Plateforme territoriale de coordination, de mise en relation et de
              traçabilité pour la collecte et la valorisation des déchets.
            </p>
            <p className="mt-3 max-w-sm text-2xs leading-relaxed text-[var(--wc-navy-dim)]">
              Pilote en préparation. Aucune fonctionnalité non disponible
              n&apos;est présentée comme active.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[var(--wc-accent-ink)]">
              Plateforme
            </h2>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <Link className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]" href="/app">
                Démo mobile
              </Link>
              <Link className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]" href="/login">
                Se connecter
              </Link>
              <a
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="/api/health"
              >
                État du service
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[var(--wc-accent-ink)]">
              À propos
            </h2>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <a
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="#solutions"
              >
                Solutions
              </a>
              <a
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="#a-propos"
              >
                Le réseau
              </a>
              <a
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="#territoire"
              >
                Territoire
              </a>
              <a className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]" href="#faq">
                FAQ
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[var(--wc-accent-ink)]">
              Contact
            </h2>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <a
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="/api/genesis/status"
              >
                Statut Genesis
              </a>
              <Link
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="/prototype/onboarding"
              >
                Prototype d&apos;inscription
              </Link>
              <span className="text-xs leading-relaxed text-[var(--wc-navy-dim)]">
                Canal de contact à publier à l&apos;ouverture du pilote.
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--wc-navy-2)]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-4 text-2xs text-[var(--wc-navy-dim)] lg:px-8">
            <span>WasteConnect — GENESIS CORE, 2026.</span>
            <span>Pilote en préparation — aucun paiement réel.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
