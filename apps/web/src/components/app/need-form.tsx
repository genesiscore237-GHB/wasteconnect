"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AppHeader } from "@/components/app/app-header";
import { Icon, type IconName } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { currentUser } from "@/lib/demo";

const needs: Array<{
  value: string;
  title: string;
  description: string;
  icon: IconName;
}> = [
  {
    value: "collecte",
    title: "Collecte",
    description: "Faire enlever des déchets.",
    icon: "truck",
  },
  {
    value: "vente",
    title: "Vente de matière",
    description: "Vendre des matières triées.",
    icon: "package",
  },
  {
    value: "acheteur",
    title: "Recherche d'acheteur",
    description: "Trouver un acheteur spécifique.",
    icon: "bag",
  },
  {
    value: "collecteur",
    title: "Recherche de collecteur",
    description: "Trouver un collecteur de confiance.",
    icon: "users",
  },
];

const categories: Array<{ label: string; icon: IconName }> = [
  { label: "Ménagers", icon: "home" },
  { label: "Plastique", icon: "droplet" },
  { label: "Carton", icon: "package" },
  { label: "Métaux", icon: "recycle" },
  { label: "Verre", icon: "bottle" },
];

export function NeedForm({ initialNeed = "collecte" }: { initialNeed?: string }) {
  const [need, setNeed] = useState(
    needs.some((item) => item.value === initialNeed) ? initialNeed : "collecte",
  );
  const [category, setCategory] = useState("Ménagers");
  const [quantity, setQuantity] = useState(100);
  const [submitted, setSubmitted] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (submitted) {
      feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [submitted]);

  return (
    <>
      <AppHeader
        title="Quel est votre besoin ?"
        backHref="/app"
        action={
          <Link
            href="/app"
            aria-label="Fermer"
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-surface-2"
          >
            <Icon name="close" className="h-5 w-5" />
          </Link>
        }
      />

      <div className="px-4 pb-6 pt-4">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex flex-1 items-center gap-2">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  step === 1
                    ? "bg-accent text-[var(--wc-accent-ink)]"
                    : "border border-line bg-surface text-muted"
                }`}
              >
                {step}
              </span>
              {step < 3 ? <span className="h-px flex-1 bg-line" /> : null}
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs text-muted">
          Choisissez le type de service recherché.
        </p>

        <div role="radiogroup" aria-label="Type de besoin" className="mt-4 grid gap-2">
          {needs.map((item) => {
            const selected = need === item.value;
            return (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setNeed(item.value)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                  selected
                    ? "border-accent bg-[var(--wc-accent-2)]"
                    : "border-line bg-surface hover:bg-surface-2"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    selected
                      ? "bg-[var(--wc-surface)] text-accent"
                      : "bg-[var(--wc-surface-2)] text-muted"
                  }`}
                >
                  <Icon name={item.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-ink">
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {item.description}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    selected
                      ? "border-accent bg-accent text-[var(--wc-accent-ink)]"
                      : "border-line bg-surface"
                  }`}
                >
                  {selected ? <Icon name="check" className="h-3 w-3" /> : null}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink">Catégorie de déchets</h2>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {categories.map((item) => {
            const selected = category === item.label;
            return (
              <button
                key={item.label}
                type="button"
                aria-pressed={selected}
                onClick={() => setCategory(item.label)}
                className={`flex min-w-[62px] flex-col items-center gap-1.5 rounded-xl border px-2 py-2.5 text-2xs font-medium ${
                  selected
                    ? "border-accent bg-[var(--wc-accent-2)] text-accent"
                    : "border-line bg-surface text-muted"
                }`}
              >
                <Icon name={item.icon} className="h-5 w-5" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-xl border border-line bg-surface p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-ink">
              Quantité estimée
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Diminuer la quantité"
                onClick={() => setQuantity((value) => Math.max(10, value - 10))}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink hover:bg-surface-2"
              >
                <Icon name="minus" className="h-4 w-4" />
              </button>
              <span className="w-16 text-center text-sm font-bold text-ink">
                {quantity} kg
              </span>
              <button
                type="button"
                aria-label="Augmenter la quantité"
                onClick={() => setQuantity((value) => value + 10)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink hover:bg-surface-2"
              >
                <Icon name="plus" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-xl border border-line bg-surface p-4">
          <p className="text-xs font-medium text-muted">Votre localisation</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-ink">
            <Icon name="mapPin" className="h-4 w-4 text-[var(--wc-brand)]" />
            {currentUser.location}
          </p>
        </div>

        {submitted ? (
          <div
            ref={feedbackRef}
            role="status"
            aria-live="polite"
            className="mt-4 rounded-xl border border-[var(--wc-accent-2)] bg-[var(--wc-accent-2)] p-4 text-sm text-[var(--wc-success-text)]"
          >
            <p className="font-semibold">Prototype — demande non envoyée.</p>
            <p className="mt-1 text-xs leading-relaxed">
              Aucun serveur n&apos;a été contacté. Vous pouvez consulter les
              annonces de démonstration.
            </p>
            <Link
              href="/app/explorer"
              className="mt-3 inline-flex text-xs font-semibold text-accent underline underline-offset-2"
            >
              Voir les annonces
            </Link>
          </div>
        ) : null}

        <Button
          size="lg"
          className="mt-5 w-full"
          onClick={() => {
            setSubmitted(true);
            toast.info("Prototype — demande non envoyée.", {
              description: "Aucun serveur n'a été contacté.",
            });
          }}
        >
          Continuer
          <Icon name="arrowRight" className="h-4 w-4" />
        </Button>
      </div>
    </>
  );
}
