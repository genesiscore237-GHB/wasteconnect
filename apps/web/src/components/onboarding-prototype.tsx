"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Logo } from "@/components/ui/logo";
import { Progress } from "@/components/ui/progress";

const profiles = [
  {
    value: "household",
    label: "Ménage ou particulier",
    description: "Faire collecter des déchets, vendre des matières triées.",
  },
  {
    value: "business",
    label: "Commerce ou entreprise",
    description: "Gérer un ou plusieurs sites, vendre, acheter, transporter.",
  },
  {
    value: "collector",
    label: "Collecteur ou transporteur",
    description: "Proposer des capacités, répondre à des besoins.",
  },
  {
    value: "buyer",
    label: "Acheteur ou recycleur",
    description: "Rechercher des matières, publier un besoin d'approvisionnement.",
  },
];

const activities = [
  "Collecter",
  "Transporter",
  "Vendre des matières",
  "Acheter des matières",
  "Recevoir ou stocker",
  "Transformer",
];

const zones = ["Biyem-Assi", "Odza", "Mvog-Ada", "Nsam", "Autre zone"];

const offers = [
  {
    value: "free",
    label: "Accès gratuit",
    description: "Paiement de la collecte selon les conditions acceptées.",
  },
  {
    value: "professional",
    label: "Offre professionnelle",
    description: "Selon l'activité, les sites et les utilisateurs.",
  },
  {
    value: "commission",
    label: "Commission par mission",
    description: "Pour les collecteurs et prestataires de terrain.",
  },
];

const stepTitles = [
  "Votre situation",
  "Vos activités",
  "Votre territoire",
  "Votre accès",
  "Récapitulatif",
];

export function OnboardingPrototype() {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState("");
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [zone, setZone] = useState("");
  const [offer, setOffer] = useState("");

  const toggleActivity = (activity: string) => {
    setSelectedActivities((current) =>
      current.includes(activity)
        ? current.filter((item) => item !== activity)
        : [...current, activity],
    );
  };

  const canContinue =
    (step === 0 && profile !== "") ||
    (step === 1 && selectedActivities.length > 0) ||
    (step === 2 && name.trim() !== "" && phone.trim() !== "" && zone !== "") ||
    (step === 3 && offer !== "") ||
    step === 4;

  const next = () => {
    if (!canContinue) return;
    setStep((current) => Math.min(current + 1, 4));
  };

  const back = () => {
    setStep((current) => Math.max(current - 1, 0));
  };

  const finish = () => setStep(5);

  return (
    <main className="min-h-dvh bg-bg text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col border-x border-line bg-surface">
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <Logo />
          <div className="flex items-center gap-3">
            <Badge tone="signal">Prototype</Badge>
            <a href="/" className="text-sm font-medium text-muted hover:text-ink">
              Quitter
            </a>
          </div>
        </header>

        <div className="border-b border-line bg-[var(--wc-warn-bg)] px-5 py-3 text-xs leading-relaxed text-[var(--wc-warn-text)]">
          Prototype visuel. Aucune donnée n&apos;est enregistrée et aucun compte
          n&apos;est créé.
        </div>

        {step < 5 ? (
          <>
            <div className="px-5 pb-4 pt-5">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-semibold text-ink">
                  {stepTitles[step]}
                </p>
                <p className="font-mono text-[11px] text-muted">
                  {step + 1} / 5
                </p>
              </div>
              <div className="mt-3">
                <Progress
                  value={step + 1}
                  max={5}
                  label={`Étape ${step + 1} sur 5`}
                />
              </div>
              <p className="sr-only" aria-live="polite">
                Étape {step + 1} sur 5 : {stepTitles[step]}
              </p>
            </div>

            <div key={step} className="wc-step flex-1 px-5 pb-8">
              {step === 0 ? (
                <div>
                  <h1 className="font-display text-2xl font-bold leading-tight text-ink">
                    Que faites-vous ?
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Choisissez la situation qui décrit le mieux votre activité
                    principale. Vous pourrez en ajouter d&apos;autres ensuite.
                  </p>
                  <div role="radiogroup" aria-label="Situation" className="mt-5 grid gap-2">
                    {profiles.map((item) => {
                      const selected = profile === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setProfile(item.value)}
                          className={`w-full rounded-lg border p-4 text-left transition-colors ${
                            selected
                              ? "border-accent bg-[var(--wc-accent-2)]"
                              : "border-line bg-surface hover:bg-surface-2"
                          }`}
                        >
                          <span className="flex items-start justify-between gap-4">
                            <span>
                              <span className="block text-sm font-semibold text-ink">
                                {item.label}
                              </span>
                              <span className="mt-1 block text-xs leading-relaxed text-muted">
                                {item.description}
                              </span>
                            </span>
                            <span
                              aria-hidden="true"
                              className={`mt-1 h-4 w-4 shrink-0 rounded-full border ${
                                selected
                                  ? "border-accent bg-accent"
                                  : "border-line bg-surface"
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {step === 1 ? (
                <div>
                  <h1 className="font-display text-2xl font-bold leading-tight text-ink">
                    Quelles activités ?
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Sélectionnez tout ce que vous faites ou souhaitez faire. Un
                    compte peut cumuler plusieurs activités.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {activities.map((activity) => {
                      const selected = selectedActivities.includes(activity);
                      return (
                        <button
                          key={activity}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleActivity(activity)}
                          className={`rounded-full border px-4 py-2.5 text-sm font-medium transition-colors ${
                            selected
                              ? "border-accent bg-accent text-[var(--wc-accent-ink)]"
                              : "border-line bg-surface text-muted hover:bg-surface-2 hover:text-ink"
                          }`}
                        >
                          {activity}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-muted">
                    Les informations détaillées seront demandées uniquement pour
                    les activités que vous activez.
                  </p>
                </div>
              ) : null}

              {step === 2 ? (
                <div>
                  <h1 className="font-display text-2xl font-bold leading-tight text-ink">
                    Votre territoire.
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Ces informations servent à vous orienter vers les acteurs et
                    les zones pertinentes.
                  </p>
                  <div className="mt-5 grid gap-4">
                    <Field label="Nom ou raison sociale" htmlFor="proto-name">
                      <input
                        id="proto-name"
                        className={inputClass}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        autoComplete="name"
                        placeholder="Ex. Restaurant Le Palmier"
                      />
                    </Field>
                    <Field label="Téléphone" htmlFor="proto-phone">
                      <input
                        id="proto-phone"
                        className={inputClass}
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="+237 6 00 00 00 00"
                      />
                    </Field>
                    <Field
                      label="Zone principale"
                      htmlFor="proto-zone"
                      hint="Exemples de zones. Aucune couverture réelle n'est garantie par ce prototype."
                    >
                      <select
                        id="proto-zone"
                        className={`${inputClass} appearance-none`}
                        value={zone}
                        onChange={(event) => setZone(event.target.value)}
                      >
                        <option value="">Choisir une zone</option>
                        {zones.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div>
                  <h1 className="font-display text-2xl font-bold leading-tight text-ink">
                    Votre accès.
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Le modèle dépend de votre profil. Aucun tarif réel n&apos;est
                    affiché dans ce prototype.
                  </p>
                  <div role="radiogroup" aria-label="Modèle d'accès" className="mt-5 grid gap-2">
                    {offers.map((item) => {
                      const selected = offer === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setOffer(item.value)}
                          className={`w-full rounded-lg border p-4 text-left transition-colors ${
                            selected
                              ? "border-accent bg-[var(--wc-accent-2)]"
                              : "border-line bg-surface hover:bg-surface-2"
                          }`}
                        >
                          <span className="flex items-start justify-between gap-4">
                            <span>
                              <span className="block text-sm font-semibold text-ink">
                                {item.label}
                              </span>
                              <span className="mt-1 block text-xs leading-relaxed text-muted">
                                {item.description}
                              </span>
                            </span>
                            <span
                              aria-hidden="true"
                              className={`mt-1 h-4 w-4 shrink-0 rounded-full border ${
                                selected
                                  ? "border-accent bg-accent"
                                  : "border-line bg-surface"
                              }`}
                            />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-muted">
                    Modèles proposés, conditions à valider. Aucun paiement
                    n&apos;est demandé dans ce prototype.
                  </p>
                </div>
              ) : null}

              {step === 4 ? (
                <div>
                  <h1 className="font-display text-2xl font-bold leading-tight text-ink">
                    Récapitulatif.
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Vérifiez les informations saisies. Ce prototype ne crée
                    aucun compte et n&apos;enregistre rien.
                  </p>
                  <dl className="mt-5 divide-y divide-line border-y border-line text-sm">
                    <div className="grid grid-cols-[0.9fr_1.1fr] gap-4 py-3">
                      <dt className="text-muted">Situation</dt>
                      <dd className="font-medium text-ink">
                        {profiles.find((item) => item.value === profile)?.label ?? "—"}
                      </dd>
                    </div>
                    <div className="grid grid-cols-[0.9fr_1.1fr] gap-4 py-3">
                      <dt className="text-muted">Activités</dt>
                      <dd className="font-medium text-ink">
                        {selectedActivities.length > 0
                          ? selectedActivities.join(", ")
                          : "—"}
                      </dd>
                    </div>
                    <div className="grid grid-cols-[0.9fr_1.1fr] gap-4 py-3">
                      <dt className="text-muted">Nom</dt>
                      <dd className="font-medium text-ink">{name || "—"}</dd>
                    </div>
                    <div className="grid grid-cols-[0.9fr_1.1fr] gap-4 py-3">
                      <dt className="text-muted">Téléphone</dt>
                      <dd className="font-medium text-ink">{phone || "—"}</dd>
                    </div>
                    <div className="grid grid-cols-[0.9fr_1.1fr] gap-4 py-3">
                      <dt className="text-muted">Zone</dt>
                      <dd className="font-medium text-ink">{zone || "—"}</dd>
                    </div>
                    <div className="grid grid-cols-[0.9fr_1.1fr] gap-4 py-3">
                      <dt className="text-muted">Accès</dt>
                      <dd className="font-medium text-ink">
                        {offers.find((item) => item.value === offer)?.label ?? "—"}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-5 rounded-lg bg-[var(--wc-warn-bg)] p-3 text-xs leading-relaxed text-[var(--wc-warn-text)]">
                    Prototype visuel : aucune donnée n&apos;est envoyée au
                    serveur, aucun compte n&apos;est créé, aucun paiement
                    n&apos;est demandé.
                  </p>
                </div>
              ) : null}
            </div>

            <div className="sticky bottom-0 border-t border-line bg-surface px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={back}
                  disabled={step === 0}
                  className="flex-1"
                >
                  Précédent
                </Button>
                {step < 4 ? (
                  <Button
                    size="lg"
                    onClick={next}
                    disabled={!canContinue}
                    className="flex-1"
                  >
                    Continuer
                  </Button>
                ) : (
                  <Button size="lg" onClick={finish} className="flex-1">
                    Terminer le prototype
                  </Button>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="wc-step flex flex-1 flex-col justify-center px-5 py-10">
            <Badge tone="success">Prototype terminé</Badge>
            <h1 className="mt-5 font-display text-2xl font-bold leading-tight text-ink">
              Aucun compte n&apos;a été créé.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Ce parcours est un prototype visuel. Les informations saisies
              n&apos;ont pas été envoyées ni enregistrées. Le parcours réel
              d&apos;inscription sera activé progressivement, après validation
              des règles métier et commerciales.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <Button onClick={() => setStep(0)} variant="secondary" size="lg">
                Revoir le prototype
              </Button>
              <a
                href="/"
                className="inline-flex h-11 items-center justify-center rounded-lg bg-accent px-5 text-sm font-semibold text-[var(--wc-accent-ink)] hover:bg-accent-hover"
              >
                Revenir à l&apos;accueil
              </a>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
