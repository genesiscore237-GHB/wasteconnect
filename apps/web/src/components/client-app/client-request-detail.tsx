"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { PaymentMethod } from "@wasteconnect/contracts";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Field, inputClass } from "@/components/ui/field";
import { Icon } from "@/components/icons";
import {
  ErrorState,
  LoadingState,
  PaymentStatusBadge,
  QuoteStatusBadge,
  StatusBadge,
  formatAmount,
  formatDate,
  formatDateTime,
  statusLabel,
  unitLabel,
} from "@/components/client-app/client-ui";

const c = fr.clientApp;

const CANCELLABLE = new Set([
  "draft",
  "submitted",
  "qualification",
  "waiting_info",
  "waiting_quote",
  "quote_sent",
  "accepted",
  "to_plan",
]);

export function ClientRequestDetail({ id }: { id: string }) {
  const request = api.clientApp.requests.byId.useQuery(id);
  const utils = api.useUtils();
  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("mobile_money");
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const respond = api.clientApp.quotes.respond.useMutation({
    onSuccess: (_data, variables) => {
      toast.success(
        variables.decision === "accepted"
          ? c.detail.quoteAccepted
          : c.detail.quoteRefused,
      );
      void utils.clientApp.requests.byId.invalidate(id);
      void utils.clientApp.requests.listMine.invalidate();
      void utils.clientApp.requests.current.invalidate();
    },
    onError: (error) => toast.error(error.message || c.quote.error),
  });

  const declarePayment = api.clientApp.payments.declare.useMutation({
    onSuccess: () => {
      toast.success(c.detail.paymentDeclaredSuccess);
      setPaymentOpen(false);
      setPaymentError(null);
      void utils.clientApp.requests.byId.invalidate(id);
      void utils.clientApp.requests.listMine.invalidate();
      void utils.clientApp.requests.current.invalidate();
    },
    onError: (error) => {
      setPaymentError(error.message || c.detail.paymentDeclareError);
      toast.error(error.message || c.detail.paymentDeclareError);
    },
  });

  const cancel = api.clientApp.requests.cancel.useMutation({
    onSuccess: () => {
      toast.success(c.detail.cancelled);
      setShowCancel(false);
      setCancelReason("");
      void utils.clientApp.requests.byId.invalidate(id);
      void utils.clientApp.requests.listMine.invalidate();
      void utils.clientApp.requests.current.invalidate();
    },
    onError: (error) => toast.error(error.message || c.common.error),
  });

  if (request.isLoading) return <LoadingState />;
  if (request.error) {
    return (
      <div className="px-4 py-6">
        <ErrorState
          message={request.error.message}
          onRetry={() => void request.refetch()}
        />
      </div>
    );
  }
  if (!request.data) {
    return (
      <div className="px-4 py-6">
        <p className="text-sm text-muted">{c.detail.notFound}</p>
      </div>
    );
  }

  const row = request.data;
  const quote = row.quote;
  const canQuote = quote?.status === "sent" && row.status === "quote_sent";
  const canCancel = CANCELLABLE.has(row.status);
  const canDeclarePayment =
    ["accepted", "to_plan", "in_progress", "partially_done", "done", "closed"].includes(
      row.status,
    ) &&
    (!row.payment ||
      ["failed", "refunded"].includes(row.payment.status));
  const snapshot = (row.addressSnapshot ?? {}) as {
    city?: string | null;
    district?: string | null;
    description?: string | null;
    landmark?: string | null;
    accessInstructions?: string | null;
    siteContactName?: string | null;
    siteContactPhone?: string | null;
  };
  const place = row.address ?? snapshot;
  const quantity = `${row.estimatedQuantity} ${unitLabel(row.quantityUnit)}`;

  return (
    <div className="px-4 pb-6 pt-5">
      <Link
        href="/espace-client/demandes"
        className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent"
      >
        <Icon name="arrowLeft" className="h-4 w-4" />
        {c.detail.back}
      </Link>

      <header className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {c.detail.reference}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
            {row.reference}
          </h1>
          <p className="mt-1 text-xs text-muted">
            {c.detail.created} {formatDate(row.createdAt)}
          </p>
        </div>
        <StatusBadge status={row.status} />
      </header>

      <section className="mt-5 grid gap-3 rounded-2xl border border-line bg-surface-2 p-4 text-sm">
        <div className="flex justify-between gap-3">
          <span className="text-muted">{c.detail.slot}</span>
          <span className="text-right font-medium text-ink">
            {formatDate(row.slotDate)} · {row.slotWindow}
          </span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-muted">{c.detail.quantity}</span>
          <span className="text-right font-medium text-ink">{quantity}</span>
        </div>
        <div>
          <span className="text-muted">{c.detail.address}</span>
          <p className="mt-1 font-medium text-ink">
            {place.description ?? "—"}
          </p>
          <p className="text-muted">
            {[place.district, place.city].filter(Boolean).join(", ") || "—"}
          </p>
          {place.landmark ? (
            <p className="mt-1 text-xs text-muted">{place.landmark}</p>
          ) : null}
        </div>
        <div>
          <span className="text-muted">{c.detail.categories}</span>
          <p className="mt-1 font-medium text-ink">
            {row.categories.map((category) => category.name).join(", ") || "—"}
          </p>
        </div>
        {row.comment ? (
          <div>
            <span className="text-muted">{c.newRequest.comment}</span>
            <p className="mt-1 whitespace-pre-line text-ink">{row.comment}</p>
          </div>
        ) : null}
      </section>

      <section className="mt-6" aria-labelledby="quote-title">
        <h2 id="quote-title" className="text-base font-bold text-ink">
          {c.detail.quoteTitle}
        </h2>
        {quote ? (
          <div className="mt-3 rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-muted">{c.detail.amount}</p>
                <p className="text-xl font-bold text-ink">
                  {formatAmount(quote.amountXaf)}
                </p>
              </div>
              <QuoteStatusBadge status={quote.status} />
            </div>
            <dl className="mt-3 grid gap-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{c.detail.validUntil}</dt>
                <dd className="text-right font-medium text-ink">
                  {formatDate(quote.validUntil)}
                </dd>
              </div>
              {quote.conditions ? (
                <div>
                  <dt className="text-muted">{c.detail.conditions}</dt>
                  <dd className="mt-1 whitespace-pre-line text-ink">
                    {quote.conditions}
                  </dd>
                </div>
              ) : null}
            </dl>
            {canQuote ? (
              <div className="mt-4 grid gap-2">
                <p className="text-sm font-medium text-[var(--wc-warn-text)]">
                  {c.detail.quoteWaiting}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="md"
                    onClick={() =>
                      respond.mutate({ quoteId: quote.id, decision: "accepted" })
                    }
                    disabled={respond.isPending}
                  >
                    {c.detail.accept}
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() =>
                      respond.mutate({ quoteId: quote.id, decision: "refused" })
                    }
                    disabled={respond.isPending}
                  >
                    {c.detail.refuse}
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        ) : (
          <p className="mt-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
            {c.detail.noQuote}
          </p>
        )}
      </section>

      <section className="mt-6" aria-labelledby="mission-title">
        <h2 id="mission-title" className="text-base font-bold text-ink">
          {c.detail.missionTitle}
        </h2>
        {row.mission ? (
          <div className="mt-2 rounded-xl border border-line bg-surface p-4 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium text-ink">
                {(c.missionStatus as Record<string, string>)[row.mission.status] ??
                  row.mission.status}
              </span>
              {row.mission.scheduledAt ? (
                <span className="text-xs text-muted">
                  {formatDateTime(row.mission.scheduledAt)}
                </span>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="mt-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
            {c.detail.missionPending}
          </p>
        )}
      </section>

      <section className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-4">
          <h2 className="text-sm font-bold text-ink">{c.detail.collectionTitle}</h2>
          {row.collection ? (
            <div className="mt-2 text-sm">
              <p className="font-medium text-ink">
                {(c.collectionResult as Record<string, string>)[
                  row.collection.result
                ] ?? row.collection.result}
              </p>
              {row.collection.quantity ? (
                <p className="mt-1 text-muted">
                  {row.collection.quantity}{" "}
                  {row.collection.quantityUnit
                    ? unitLabel(row.collection.quantityUnit)
                    : ""}
                </p>
              ) : null}
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted">{c.detail.collectionPending}</p>
          )}
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <h2 className="text-sm font-bold text-ink">{c.detail.receptionTitle}</h2>
          {row.reception ? (
            <div className="mt-2 text-sm">
              <Badge
                tone={
                  row.reception.status === "received"
                    ? "success"
                    : row.reception.status === "reserved"
                      ? "warning"
                      : "neutral"
                }
              >
                {(c.receptionStatus as Record<string, string>)[
                  row.reception.status
                ] ?? row.reception.status}
              </Badge>
              {row.reception.quantity ? (
                <p className="mt-2 text-muted">
                  {row.reception.quantity}{" "}
                  {row.reception.quantityUnit
                    ? unitLabel(row.reception.quantityUnit)
                    : ""}
                </p>
              ) : null}
            </div>
          ) : (
            <p className="mt-2 text-sm text-muted">{c.detail.receptionPending}</p>
          )}
        </div>
      </section>

      <section className="mt-6" aria-labelledby="payment-title">
        <h2 id="payment-title" className="text-base font-bold text-ink">
          {c.detail.paymentTitle}
        </h2>
        {row.payment ? (
          <div className="mt-2 rounded-xl border border-line bg-surface p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-ink">
                {formatAmount(row.payment.amountXaf)}
              </span>
              <PaymentStatusBadge status={row.payment.status} />
            </div>
            {row.payment.declaredAt ? (
              <p className="mt-2 text-xs text-muted">
                {c.detail.paymentDeclared} {formatDateTime(row.payment.declaredAt)}
              </p>
            ) : null}
            {row.payment.reconciledAt ? (
              <p className="mt-1 text-xs text-muted">
                {c.detail.paymentConfirmed}{" "}
                {formatDateTime(row.payment.reconciledAt)}
              </p>
            ) : null}
            <p className="mt-2 text-xs leading-relaxed text-muted">
              {c.detail.paymentHint}
            </p>
          </div>
        ) : (
          <p className="mt-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
            {c.detail.paymentNone}
          </p>
        )}

        {canDeclarePayment && !paymentOpen ? (
          <Button
            className="mt-2 w-full"
            variant="secondary"
            size="md"
            onClick={() => {
              setPaymentAmount(quote?.amountXaf?.toString() ?? "");
              setPaymentError(null);
              setPaymentOpen(true);
            }}
          >
            {c.detail.declarePayment}
          </Button>
        ) : null}

        {canDeclarePayment && paymentOpen ? (
          <form
            className="mt-2 grid gap-3 rounded-xl border border-line bg-surface p-4"
            onSubmit={(event) => {
              event.preventDefault();
              setPaymentError(null);
              const amount = Number(paymentAmount.replace(",", "."));
              if (!Number.isFinite(amount) || amount <= 0) {
                setPaymentError(c.newRequest.requiredError);
                return;
              }
              declarePayment.mutate({
                requestId: row.id,
                amountXaf: Math.round(amount),
                method: paymentMethod,
                reference: paymentReference.trim() || undefined,
              });
            }}
          >
            <p className="text-xs leading-relaxed text-muted">
              {c.detail.paymentDeclareHint}
            </p>
            <Field label={c.detail.paymentAmount} htmlFor="payment-amount">
              <input
                id="payment-amount"
                value={paymentAmount}
                onChange={(event) => setPaymentAmount(event.target.value)}
                className={inputClass}
                inputMode="numeric"
              />
            </Field>
            <Field label={c.detail.paymentMethod} htmlFor="payment-method">
              <select
                id="payment-method"
                value={paymentMethod}
                onChange={(event) =>
                  setPaymentMethod(event.target.value as PaymentMethod)
                }
                className={inputClass}
              >
                {Object.entries(c.paymentMethod).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            <Field
              label={c.detail.paymentReference}
              htmlFor="payment-reference"
            >
              <input
                id="payment-reference"
                value={paymentReference}
                onChange={(event) => setPaymentReference(event.target.value)}
                className={inputClass}
              />
            </Field>
            {paymentError ? (
              <p
                role="alert"
                className="text-sm font-medium text-[var(--wc-crit-text)]"
              >
                {paymentError}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="md" disabled={declarePayment.isPending}>
                {declarePayment.isPending
                  ? c.common.saving
                  : c.detail.paymentDeclare}
              </Button>
              <Button
                type="button"
                size="md"
                variant="secondary"
                onClick={() => setPaymentOpen(false)}
                disabled={declarePayment.isPending}
              >
                {c.common.cancel}
              </Button>
            </div>
          </form>
        ) : null}
      </section>

      <section className="mt-6" aria-labelledby="history-title">
        <h2 id="history-title" className="text-base font-bold text-ink">
          {c.detail.historyTitle}
        </h2>
        {row.history.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{c.detail.noHistory}</p>
        ) : (
          <ol className="mt-3 grid gap-3">
            {row.history.map((event) => (
              <li key={event.id} className="flex gap-3 text-sm">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-accent" />
                <div>
                  <p className="font-medium text-ink">
                    {statusLabel(event.toStatus)}
                  </p>
                  <p className="text-xs text-muted">
                    {formatDateTime(event.createdAt)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="mt-6 grid gap-2">
        <Link
          href={`/espace-client/aide?requestId=${row.id}`}
          className="flex min-h-11 items-center justify-center rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink"
        >
          {c.detail.assistance}
        </Link>
        {canCancel ? (
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setShowCancel((value) => !value)}
          >
            {c.detail.cancel}
          </Button>
        ) : null}
      </div>

      {showCancel ? (
        <section className="mt-3 rounded-xl border border-[var(--wc-crit)] bg-[var(--wc-crit-bg)] p-4">
          <h2 className="text-sm font-bold text-[var(--wc-crit-text)]">
            {c.detail.cancelTitle}
          </h2>
          <p className="mt-1 text-sm text-[var(--wc-crit-text)]">
            {c.detail.cancelText}
          </p>
          <label className="mt-3 flex flex-col gap-1 text-sm font-medium text-[var(--wc-crit-text)]">
            {c.detail.cancelReason}
            <textarea
              value={cancelReason}
              onChange={(event) => setCancelReason(event.target.value)}
              className={`${inputClass} min-h-20`}
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="signal"
              size="md"
              onClick={() =>
                cancel.mutate({ id, reason: cancelReason.trim() || undefined })
              }
              disabled={cancel.isPending}
            >
              {c.detail.cancelConfirm}
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => setShowCancel(false)}
              disabled={cancel.isPending}
            >
              {c.common.close}
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
