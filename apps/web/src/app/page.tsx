import Link from "next/link";
import type { ReactNode } from "react";
import { fr } from "@wasteconnect/i18n";
import { CityBinIllustration } from "@/components/city-bin-illustration";
import { MobileNav } from "@/components/mobile-nav";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/ui/logo";
import { Icon, type IconName } from "@/components/icons";

const l = fr.landing;

const navItems = [
  { label: l.nav.home, href: "#accueil" },
  { label: l.nav.solutions, href: "#solutions" },
  { label: l.nav.about, href: "#a-propos" },
  { label: l.nav.contact, href: "#contact" },
];

const checklist: Array<{ label: string; icon: IconName }> = [
  { label: l.hero.checklist[0]!.label, icon: "users" },
  { label: l.hero.checklist[1]!.label, icon: "search" },
  { label: l.hero.checklist[2]!.label, icon: "recycle" },
  { label: l.hero.checklist[3]!.label, icon: "leaf" },
];

const pillars: Array<{ title: string; text: string; icon: IconName }> = [
  { ...l.hero.pillars[0]!, icon: "mapPin" },
  { ...l.hero.pillars[1]!, icon: "message" },
  { ...l.hero.pillars[2]!, icon: "shield" },
];

const territoryIcons: IconName[] = ["mapPin", "users", "shield"];
const territoryItems = l.territory.items.map((item, index) => ({
  ...item,
  icon: territoryIcons[index]!,
}));

const solutions: Array<{
  title: string;
  text: string;
  icon: IconName;
  href: string;
  tone: string;
}> = [
  {
    ...l.solutions.items[0]!,
    icon: "truck",
    href: "/app/besoin?type=collecte",
    tone: "bg-[var(--wc-accent-2)] text-accent",
  },
  {
    ...l.solutions.items[1]!,
    icon: "package",
    href: "/app/besoin?type=vente",
    tone: "bg-[var(--wc-blue-2)] text-[var(--wc-blue)]",
  },
  {
    ...l.solutions.items[2]!,
    icon: "search",
    href: "/app/collecteurs",
    tone: "bg-[var(--wc-orange-2)] text-[var(--wc-orange-ink)]",
  },
  {
    ...l.solutions.items[3]!,
    icon: "grid",
    href: "/app/explorer?tab=offres",
    tone: "bg-[var(--wc-purple-2)] text-[var(--wc-purple)]",
  },
];

const steps = l.steps.items;

const profiles: Array<{
  title: string;
  text: string;
  icon: IconName;
  tone: string;
}> = [
  {
    ...l.profiles.items[0]!,
    icon: "home",
    tone: "bg-[var(--wc-accent-2)] text-accent",
  },
  {
    ...l.profiles.items[1]!,
    icon: "truck",
    tone: "bg-[var(--wc-blue-2)] text-[var(--wc-blue)]",
  },
  {
    ...l.profiles.items[2]!,
    icon: "recycle",
    tone: "bg-[var(--wc-orange-2)] text-[var(--wc-orange-ink)]",
  },
  {
    ...l.profiles.items[3]!,
    icon: "building",
    tone: "bg-[var(--wc-purple-2)] text-[var(--wc-purple)]",
  },
];

const trust: Array<{ title: string; text: string; icon: IconName }> = [
  { ...l.about.items[0]!, icon: "shield" },
  { ...l.about.items[1]!, icon: "message" },
  { ...l.about.items[2]!, icon: "file" },
  { ...l.about.items[3]!, icon: "users" },
];

const offers: Array<{
  audience: string;
  access: string;
  model: string;
  status: string;
  icon: IconName;
}> = [
  {
    audience: l.offers.items[0]!.title,
    access: l.offers.items[0]!.access,
    model: l.offers.items[0]!.text,
    status: l.offers.items[0]!.status,
    icon: "home",
  },
  {
    audience: l.offers.items[1]!.title,
    access: l.offers.items[1]!.access,
    model: l.offers.items[1]!.text,
    status: l.offers.items[1]!.status,
    icon: "building",
  },
  {
    audience: l.offers.items[2]!.title,
    access: l.offers.items[2]!.access,
    model: l.offers.items[2]!.text,
    status: l.offers.items[2]!.status,
    icon: "truck",
  },
];

const faqs = l.faq.items;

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
        {fr.common.skipToContent}
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 lg:px-8">
          <Link
            href="/"
            aria-label={fr.common.brandHome}
            className="flex min-h-11 shrink-0 items-center"
          >
            <Logo />
          </Link>

          <nav
            aria-label={fr.common.mainNavigation}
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
                {fr.common.demoMobile}
              </ButtonLink>
            </div>
            <div className="hidden min-[380px]:flex">
              <ButtonLink href="/login" size="md">
                {fr.common.login}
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
                {l.hero.badge}
              </Badge>

              <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-[1.04] tracking-tight text-ink sm:text-5xl lg:text-6xl">
                {l.hero.titleBefore}{" "}
                <span className="text-accent">{l.hero.titleAccent}</span>.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-body sm:text-lg">
                {l.hero.description}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href="/app" size="lg">
                  {l.hero.primaryCta}
                  <Icon name="arrowRight" className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="#solutions" variant="secondary" size="lg">
                  {l.hero.secondaryCta}
                  <Icon name="chevronDown" className="h-4 w-4" />
                </ButtonLink>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-muted">
                {l.hero.note}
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
              <CityBinIllustration
                className="aspect-[4/3] w-full lg:aspect-[5/4]"
                badge={l.hero.illustrationBadge}
                label={l.hero.illustrationLabel}
              />
              <div className="absolute -bottom-3 left-4 hidden items-center gap-2 rounded-2xl border border-line bg-surface/95 px-3 py-2 shadow-md backdrop-blur sm:flex">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--wc-accent-2)] text-accent">
                  <Icon name="shield" className="h-4 w-4" />
                </span>
                <span className="text-micro leading-tight text-muted">
                  {l.hero.proofTitle}
                  <span className="block font-semibold text-ink">
                    {l.hero.proofSubtitle}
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
            {l.hero.noFigures}
          </p>
        </div>
      </section>

      <section id="solutions" className="scroll-mt-24 bg-bg py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <Eyebrow>{l.solutions.eyebrow}</Eyebrow>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {l.solutions.title}
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted">
              {l.solutions.intro}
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
                  {l.solutions.cta}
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
              <Eyebrow>{l.territory.eyebrow}</Eyebrow>
              <h2 className="mt-3 max-w-lg text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {l.territory.title}
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
                {l.territory.body}
              </p>
              <p className="mt-3 max-w-lg text-xs leading-relaxed text-[var(--wc-faint)]">
                {l.territory.note}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {territoryItems.map((item) => (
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
            <Eyebrow inverse>{l.steps.eyebrow}</Eyebrow>
            <h2 className="mt-3 max-w-md text-3xl font-bold tracking-tight text-[var(--wc-accent-ink)] sm:text-4xl">
              {l.steps.title}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--wc-navy-ink)]">
              {l.steps.body}
            </p>
            <ButtonLink
              href="/app"
              variant="inverse"
              size="lg"
              className="mt-6"
            >
              {l.steps.cta}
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
            <Eyebrow>{l.about.eyebrow}</Eyebrow>
            <h2 className="mt-3 max-w-lg text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {l.about.title}
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted">
              {l.about.body}
            </p>
            <p className="mt-4 max-w-lg text-xs leading-relaxed text-[var(--wc-faint)]">
              {l.about.note}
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
            <Eyebrow>{l.profiles.eyebrow}</Eyebrow>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {l.profiles.title}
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
              <Eyebrow>{l.offers.eyebrow}</Eyebrow>
              <h2 className="mt-3 max-w-lg text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                {l.offers.title}
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-muted">
              {l.offers.intro}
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
            <Eyebrow>{l.faq.eyebrow}</Eyebrow>
            <h2 className="mt-3 max-w-md text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {l.faq.title}
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {l.faq.intro}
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
                <Eyebrow inverse>{l.contact.eyebrow}</Eyebrow>
                <h2 className="mt-3 max-w-xl text-3xl font-bold tracking-tight text-[var(--wc-accent-ink)] sm:text-4xl">
                  {l.contact.title}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--wc-navy-ink)]">
                  {l.contact.body}
                </p>
                <p className="mt-3 text-2xs leading-relaxed text-[var(--wc-navy-dim)]">
                  {l.contact.note}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                <ButtonLink href="/app" variant="inverse" size="lg">
                  {l.contact.primary}
                  <Icon name="arrowRight" className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink
                  href="/login"
                  variant="outline-inverse"
                  size="lg"
                >
                  {l.contact.secondary}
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
              {l.footer.description}
            </p>
            <p className="mt-3 max-w-sm text-2xs leading-relaxed text-[var(--wc-navy-dim)]">
              {l.footer.note}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[var(--wc-accent-ink)]">
              {l.footer.platformTitle}
            </h2>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <Link className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]" href="/app">
                {l.footer.platformLinks.demo}
              </Link>
              <Link className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]" href="/login">
                {l.footer.platformLinks.login}
              </Link>
              <a
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="/api/health"
              >
                {l.footer.platformLinks.health}
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[var(--wc-accent-ink)]">
              {l.footer.aboutTitle}
            </h2>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <a
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="#solutions"
              >
                {l.footer.aboutLinks.solutions}
              </a>
              <a
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="#a-propos"
              >
                {l.footer.aboutLinks.network}
              </a>
              <a
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="#territoire"
              >
                {l.footer.aboutLinks.territory}
              </a>
              <a className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]" href="#faq">
                {l.footer.aboutLinks.faq}
              </a>
            </div>
          </div>

          <div>
            <h2 className="text-xs font-semibold text-[var(--wc-accent-ink)]">
              {l.footer.contactTitle}
            </h2>
            <div className="mt-3 flex flex-col gap-2 text-sm">
              <a
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="/api/genesis/status"
              >
                {l.footer.contactLinks.genesis}
              </a>
              <Link
                className="flex min-h-11 items-center hover:text-[var(--wc-accent-ink)]"
                href="/prototype/onboarding"
              >
                {l.footer.contactLinks.prototype}
              </Link>
              <span className="text-xs leading-relaxed text-[var(--wc-navy-dim)]">
                {l.footer.contactLinks.note}
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--wc-navy-2)]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-5 py-4 text-2xs text-[var(--wc-navy-dim)] lg:px-8">
            <span>{l.footer.copyright}</span>
            <span>{l.footer.legal}</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
