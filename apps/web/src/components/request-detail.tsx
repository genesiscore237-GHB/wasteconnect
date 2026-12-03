"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/trpc/client";
import { MissionAssignmentPanel } from "@/components/mission-assignment-panel";
import {
  QUANTITY_UNIT_LABELS,
  REQUEST_STATUS_LABELS,
  statusTone,
} from "@/lib/request-labels";

const INPUT =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink";
const PRIMARY =
  "rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY =
  "rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-[var(--wc-surface-2)]";
const DANGER =
  "rounded-md border border-[var(--wc-crit)] px-3 py-1.5 text-xs font-medium text-[var(--wc-crit)] hover:bg-[var(--wc-crit-bg)]";

interface AddressSnapshot {
  zoneName?: string | null;
  city?: string;
  district?: string;
  description?: string;
  landmark?: string | null;
  accessInstructions?: string | null;
  siteContactName?: string | null;
  siteContactPhone?: string | null;
}

function nextDate(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

export function RequestDetail({ id, canManage }: { id: string; canManage: boolean }) {
  const utils = api.useUtils();
  const detail = api.requests.byId.useQuery(id);
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteValidUntil, setQuoteValidUntil] = useState(nextDate(15));
  const [quoteConditions, setQuoteConditions] = useState("");

  function invalidate() {
    void utils.requests.byId.invalidate(id);
    void utils.requests.list.invalidate();
  }

  const transition = api.requests.transition.useMutation({
    onSuccess: () => {
      toast.success("Statut mis à jour");
      invalidate();
    },
    onError: (error) => toast.error(error.message),
  });
  const createQuote = api.requests.createQuote.useMutation({
    onSuccess: () => {
      toast.success("Devis créé");
      setQuoteAmount("");
      setQuoteConditions("");
      invalidate();
    },
    onError: (error) => toast.error(error.message),
  });
  const sendQuote = api.requests.sendQuote.useMutation({
    onSuccess: () => {
      toast.success("Devis envoyé");
      invalidate();
    },
    onError: (error) => toast.error(error.message),
  });
  const respondQuote = api.requests.respondQuote.useMutation({
    onSuccess: (_data, variables) => {
      toast.success(variables.decision === "accepted" ? "Devis accepté" : "Devis refusé");
      invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  if (detail.isLoading) {
    return (
      <div className="flex flex-col gap-2" aria-busy="true">
        {[0, 1, 2].map((row) => (
          <div key={row} className="h-16 animate-pulse rounded-md bg-[var(--wc-surface-2)]" />
        ))}
      </div>
    );
  }

  if (detail.isError || !detail.data) {
    return (
      <div className="rounded-md bg-[var(--wc-crit-bg)] px-4 py-3 text-sm text-[var(--wc-crit-text)]">
        <p>Demande introuvable ou inaccessible.</p>
        <Link className="mt-2 inline-block underline" href="/gestion/demandes">
          Retour à la liste
        </Link>
      </div>
    );
  }

  const request = detail.data;
  const quote = request.quote;
  const addressSnapshot = (request.addressSnapshot ?? {}) as AddressSnapshot;
  const statusLabel = REQUEST_STATUS_LABELS[request.status] ?? request.status;
  const unitLabel = QUANTITY_UNIT_LABELS[request.quantityUnit] ?? request.quantityUnit;
  const canCreateQuote =
    canManage &&
    !quote &&
    (request.status === "qualification" || request.status === "waiting_quote");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link className="text-xs font-medium text-accent underline" href="/gestion/demandes">
            ← Demandes
          </Link>
          <h2 className="mt-1 text-2xl font-bold text-ink">{request.reference}</h2>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${statusTone(request.status)}`}>
          {statusLabel}
        </span>
      </div>

      <MissionAssignmentPanel
        requestId={request.id}
        status={request.status}
        enabled={canManage}
      />

      <section className="grid gap-4 md:grid-cols-2">
        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Client (au moment de la demande)
          </p>
          <p className="mt-2 text-lg font-semibold text-ink">
            {request.clientNameSnapshot}
          </p>
          <p className="text-sm text-muted">
            {request.clientPhoneSnapshot}
            {request.clientEmailSnapshot ? ` · ${request.clientEmailSnapshot}` : ""}
          </p>
          <Link
            href={`/gestion/clients/${request.client.id}`}
            className="mt-2 inline-block text-xs font-medium text-accent underline"
          >
            Voir la fiche client actuelle
          </Link>
        </article>
        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Quantité estimée</p>
          <p className="mt-2 text-lg font-semibold text-ink">
            {request.estimatedQuantity} {unitLabel}
          </p>
          <p className="text-sm text-muted">Quantité déclarée, non pesée.</p>
        </article>
        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Créneau</p>
          <p className="mt-2 text-lg font-semibold text-ink">
            {request.slotDate ?? "—"} · {request.slotWindow ?? "—"}
          </p>
        </article>
        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Catégories</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {request.categories.length === 0 ? (
              <span className="text-sm text-muted">Aucune</span>
            ) : (
              request.categories.map((category) => (
                <span
                  key={category.id}
                  className="rounded-full bg-[var(--wc-accent-2)] px-2 py-1 text-xs font-medium text-accent"
                >
                  {category.name}
                </span>
              ))
            )}
          </div>
        </article>
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          Adresse de collecte (instantané)
        </p>
        <div className="mt-2 text-sm leading-relaxed text-ink">
          <p>
            {addressSnapshot.district ?? "—"}, {addressSnapshot.city ?? "—"}
            {addressSnapshot.zoneName ? ` · ${addressSnapshot.zoneName}` : ""}
          </p>
          <p>{addressSnapshot.description ?? "Description non renseignée."}</p>
          {addressSnapshot.landmark ? (
            <p className="text-muted">Repère : {addressSnapshot.landmark}</p>
          ) : null}
          {addressSnapshot.accessInstructions ? (
            <p className="text-muted">Accès : {addressSnapshot.accessInstructions}</p>
          ) : null}
          {addressSnapshot.siteContactName || addressSnapshot.siteContactPhone ? (
            <p className="text-muted">
              Sur place : {addressSnapshot.siteContactName ?? ""}{" "}
              {addressSnapshot.siteContactPhone ?? ""}
            </p>
          ) : null}
        </div>
        <p className="mt-2 text-xs text-muted">
          Ces informations sont figées à la création de la demande : une modification
          ultérieure de la fiche client ne réécrit pas l'historique.
        </p>
        {request.comment ? (
          <p className="mt-3 text-sm text-muted">Commentaire : {request.comment}</p>
        ) : null}
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">Devis</p>
            <p className="mt-1 text-sm text-muted">
              {quote
                ? `Statut du devis : ${quote.status}`
                : "Aucun devis pour cette demande."}
            </p>
          </div>
          {canManage && quote?.status === "draft" ? (
            <button
              type="button"
              className={PRIMARY}
              disabled={sendQuote.isPending}
              onClick={() => sendQuote.mutate(quote.id)}
            >
              {sendQuote.isPending ? "Envoi…" : "Envoyer le devis"}
            </button>
          ) : null}
        </div>

        {quote ? (
          <div className="mt-4 grid gap-2 text-sm">
            <p>
              Montant : <strong>{quote.amountXaf.toLocaleString("fr-FR")} FCFA</strong>
            </p>
            <p>Valable jusqu'au : {quote.validUntil}</p>
            {quote.conditions ? <p>Conditions : {quote.conditions}</p> : null}
            {canManage && quote.status === "sent" ? (
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  className={PRIMARY}
                  disabled={respondQuote.isPending}
                  onClick={() => respondQuote.mutate({ quoteId: quote.id, decision: "accepted" })}
                >
                  Enregistrer l'acceptation
                </button>
                <button
                  type="button"
                  className={DANGER}
                  disabled={respondQuote.isPending}
                  onClick={() => respondQuote.mutate({ quoteId: quote.id, decision: "refused" })}
                >
                  Enregistrer le refus
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        {canCreateQuote ? (
          <form
            className="mt-4 grid gap-3 border-t border-line pt-4 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              const amount = Number(quoteAmount);
              if (!Number.isFinite(amount) || amount <= 0) {
                toast.error("Montant invalide");
                return;
              }
              createQuote.mutate({
                requestId: request.id,
                amountXaf: Math.round(amount),
                validUntil: quoteValidUntil,
                conditions: quoteConditions || undefined,
              });
            }}
          >
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Montant (FCFA)
              <input
                className={INPUT}
                inputMode="numeric"
                value={quoteAmount}
                required
                onChange={(event) => setQuoteAmount(event.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Valable jusqu'au
              <input
                className={INPUT}
                type="date"
                value={quoteValidUntil}
                required
                onChange={(event) => setQuoteValidUntil(event.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
              Conditions
              <textarea
                className={INPUT}
                rows={2}
                value={quoteConditions}
                onChange={(event) => setQuoteConditions(event.target.value)}
              />
            </label>
            <button type="submit" className={PRIMARY} disabled={createQuote.isPending}>
              {createQuote.isPending ? "Création…" : "Créer le devis"}
            </button>
          </form>
        ) : null}
      </section>

      {canManage ? (
        <section className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Actions</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {request.status === "submitted" ? (
              <button
                type="button"
                className={PRIMARY}
                disabled={transition.isPending}
                onClick={() => transition.mutate({ id: request.id, to: "qualification" })}
              >
                Qualifier la demande
              </button>
            ) : null}
            {request.status === "qualification" ? (
              <>
                <button
                  type="button"
                  className={PRIMARY}
                  disabled={transition.isPending}
                  onClick={() => transition.mutate({ id: request.id, to: "waiting_quote" })}
                >
                  Demander un devis
                </button>
                <button
                  type="button"
                  className={SECONDARY}
                  disabled={transition.isPending}
                  onClick={() => transition.mutate({ id: request.id, to: "to_plan" })}
                >
                  Planifier sans devis
                </button>
              </>
            ) : null}
            {request.status === "quote_sent" && quote?.status === "sent" ? (
              <>
                <button
                  type="button"
                  className={PRIMARY}
                  disabled={respondQuote.isPending}
                  onClick={() => respondQuote.mutate({ quoteId: quote.id, decision: "accepted" })}
                >
                  Accepter le devis
                </button>
                <button
                  type="button"
                  className={DANGER}
                  disabled={respondQuote.isPending}
                  onClick={() => respondQuote.mutate({ quoteId: quote.id, decision: "refused" })}
                >
                  Refuser le devis
                </button>
              </>
            ) : null}
            {request.status === "accepted" ? (
              <button
                type="button"
                className={PRIMARY}
                disabled={transition.isPending}
                onClick={() => transition.mutate({ id: request.id, to: "to_plan" })}
              >
                Passer à la planification
              </button>
            ) : null}
            {request.status === "refused" ? (
              <button
                type="button"
                className={SECONDARY}
                disabled={transition.isPending}
                onClick={() => transition.mutate({ id: request.id, to: "closed" })}
              >
                Clôturer la demande
              </button>
            ) : null}
            {request.status === "to_plan" ? (
              <p className="text-sm text-muted">
                Demande prête pour l'affectation d'une mission (P1e).
              </p>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
