"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { AppHeader } from "@/components/app/app-header";
import { MediaPlaceholder } from "@/components/app/media-placeholder";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Icon } from "@/components/icons";
import type { DemoListing } from "@/lib/demo";

const offerTypes = [
  { value: "fixe", label: "Prix fixe" },
  { value: "negociable", label: "Prix négociable" },
  { value: "devis", label: "Sur devis" },
] as const;

type OfferType = (typeof offerTypes)[number]["value"];

function formatXaf(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function ProposalForm({ listing }: { listing: DemoListing }) {
  const [offerType, setOfferType] = useState<OfferType>("fixe");
  const [price, setPrice] = useState(listing.priceValue ?? 140);
  const [transport, setTransport] = useState("À ma charge");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const total = price * listing.quantityKg;

  if (submitted) {
    return (
      <>
        <AppHeader title="Votre proposition" backHref={`/app/annonces/${listing.id}`} />
        <div className="px-4 pb-6 pt-6">
          <div
            role="status"
            aria-live="polite"
            className="rounded-2xl border border-[var(--wc-accent-2)] bg-[var(--wc-accent-2)] p-5 text-center"
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--wc-surface)] text-accent">
              <Icon name="check" className="h-6 w-6" />
            </span>
            <h1 className="mt-4 text-lg font-bold text-ink">
              Prototype — proposition non envoyée.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Aucun serveur n&apos;a été contacté et aucune proposition réelle
              n&apos;a été transmise. Le parcours sera branché après validation
              du backend.
            </p>
            <div className="mt-5 grid gap-2">
              <Button onClick={() => setSubmitted(false)} variant="secondary" size="lg">
                Modifier la proposition
              </Button>
              <Link
                href={`/app/annonces/${listing.id}`}
                className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-[var(--wc-accent-ink)]"
              >
                Revenir à l&apos;annonce
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AppHeader
        title="Votre proposition"
        backHref={`/app/annonces/${listing.id}`}
      />

      <div className="px-4 pb-6 pt-4">
        <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
          <MediaPlaceholder
            icon={listing.icon}
            tone={listing.tone}
            className="h-16 w-16"
          />
          <div className="min-w-0">
            <p className="line-clamp-2 text-sm font-semibold text-ink">
              {listing.title}
            </p>
            <p className="mt-1 text-xs text-muted">
              {listing.quantity} · {listing.location}
            </p>
          </div>
        </div>

        <div className="mt-5">
          <p className="text-sm font-semibold text-ink">Votre offre</p>
          <div className="mt-2 flex rounded-full bg-[var(--wc-surface-2)] p-1">
            {offerTypes.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => setOfferType(type.value)}
                className={`flex min-h-11 flex-1 items-center justify-center rounded-full py-2 text-xs font-semibold transition-colors ${
                  offerType === type.value
                    ? "bg-[var(--wc-surface)] text-ink shadow-sm"
                    : "text-muted"
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {offerType !== "devis" ? (
          <>
            <div className="mt-5 rounded-xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">
                  Prix proposé (FCFA/kg)
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Diminuer le prix"
                    onClick={() => setPrice((value) => Math.max(10, value - 10))}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink hover:bg-surface-2"
                  >
                    <Icon name="minus" className="h-4 w-4" />
                  </button>
                  <span className="w-14 text-center text-sm font-bold text-ink">
                    {price}
                  </span>
                  <button
                    type="button"
                    aria-label="Augmenter le prix"
                    onClick={() => setPrice((value) => value + 10)}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink hover:bg-surface-2"
                  >
                    <Icon name="plus" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-line bg-surface p-4">
              <label htmlFor="transport" className="text-sm font-semibold text-ink">
                Transport
              </label>
              <div className="relative mt-2">
                <select
                  id="transport"
                  value={transport}
                  onChange={(event) => setTransport(event.target.value)}
                  className={`${inputClass} appearance-none pr-9`}
                >
                  <option>À ma charge</option>
                  <option>À la charge du vendeur</option>
                  <option>À convenir</option>
                </select>
                <Icon
                  name="chevronDown"
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-[var(--wc-accent-2)] p-4">
              <span className="text-sm font-semibold text-ink">
                Estimation totale
              </span>
              <span className="text-lg font-bold text-accent">
                {formatXaf(total)} FCFA
              </span>
            </div>
          </>
        ) : (
          <div className="mt-4 rounded-xl border border-line bg-surface p-4 text-sm text-muted">
            Le vendeur recevra votre demande et vous répondra avec ses
            conditions.
          </div>
        )}

        <div className="mt-4">
          <Field
            label="Message (optionnel)"
            htmlFor="proposal-message"
            hint="Précisez vos conditions, la date d'enlèvement ou toute question utile."
          >
            <textarea
              id="proposal-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={3}
              className={`${inputClass} resize-none`}
              placeholder="Précisez vos conditions…"
            />
          </Field>
        </div>

        <Button
          size="lg"
          className="mt-5 w-full"
          onClick={() => {
            setSubmitted(true);
            toast.info("Prototype — proposition non envoyée.", {
              description: "Aucun serveur n'a été contacté.",
            });
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          Envoyer la proposition
          <Icon name="send" className="h-4 w-4" />
        </Button>

        <p className="mt-3 text-center text-micro leading-relaxed text-muted">
          Prototype de démonstration. Aucune proposition réelle n&apos;est
          envoyée.
        </p>
      </div>
    </>
  );
}
