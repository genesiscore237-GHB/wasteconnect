"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { fr } from "@wasteconnect/i18n";
import { AppHeader } from "@/components/app/app-header";
import { MediaPlaceholder } from "@/components/app/media-placeholder";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Icon } from "@/components/icons";
import type { DemoListing } from "@/lib/demo";

const a = fr.app.proposal;

const offerTypes = [
  { value: "fixe", label: a.offerTypes[0]! },
  { value: "negociable", label: a.offerTypes[1]! },
  { value: "devis", label: a.offerTypes[2]! },
] as const;

type OfferType = (typeof offerTypes)[number]["value"];

function formatXaf(value: number) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function ProposalForm({ listing }: { listing: DemoListing }) {
  const [offerType, setOfferType] = useState<OfferType>("fixe");
  const [price, setPrice] = useState(listing.priceValue ?? 140);
  const [transport, setTransport] = useState(a.transportOptions[0]!);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const total = price * listing.quantityKg;

  if (submitted) {
    return (
      <>
        <AppHeader title={a.title} backHref={`/app/annonces/${listing.id}`} />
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
              {a.successTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {a.successText}
            </p>
            <div className="mt-5 grid gap-2">
              <Button onClick={() => setSubmitted(false)} variant="secondary" size="lg">
                {a.edit}
              </Button>
              <Link
                href={`/app/annonces/${listing.id}`}
                className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-[var(--wc-accent-ink)]"
              >
                {a.back}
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
        title={a.title}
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
          <p className="text-sm font-semibold text-ink">{a.offerTitle}</p>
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
                  {a.price}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label={a.decrease}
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
                    aria-label={a.increase}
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
                {a.transport}
              </label>
              <div className="relative mt-2">
                <select
                  id="transport"
                  value={transport}
                  onChange={(event) => setTransport(event.target.value)}
                  className={`${inputClass} appearance-none pr-9`}
                >
                  <option>{a.transportOptions[0]}</option>
                  <option>{a.transportOptions[1]}</option>
                  <option>{a.transportOptions[2]}</option>
                </select>
                <Icon
                  name="chevronDown"
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-xl bg-[var(--wc-accent-2)] p-4">
              <span className="text-sm font-semibold text-ink">
                {a.estimate}
              </span>
              <span className="text-lg font-bold text-accent">
                {formatXaf(total)} FCFA
              </span>
            </div>
          </>
        ) : (
          <div className="mt-4 rounded-xl border border-line bg-surface p-4 text-sm text-muted">
            {a.devis}
          </div>
        )}

        <div className="mt-4">
          <Field
            label={a.messageLabel}
            htmlFor="proposal-message"
            hint={a.messageHint}
          >
            <textarea
              id="proposal-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              rows={3}
              className={`${inputClass} resize-none`}
              placeholder={a.messagePlaceholder}
            />
          </Field>
        </div>

        <Button
          size="lg"
          className="mt-5 w-full"
          onClick={() => {
            setSubmitted(true);
            toast.info(a.toastTitle, {
              description: a.toastDescription,
            });
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          {a.submit}
          <Icon name="send" className="h-4 w-4" />
        </Button>

        <p className="mt-3 text-center text-micro leading-relaxed text-muted">
          {a.note}
        </p>
      </div>
    </>
  );
}
