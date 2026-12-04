"use client";

import Link from "next/link";
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  type PaymentMethod,
  type PaymentStatus,
} from "@wasteconnect/contracts";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import {
  ErrorState,
  LoadingState,
  formatAmount,
  formatDateTime,
} from "@/components/client-app/client-ui";

const c = fr.payments;

export function PaymentReceipt({ id }: { id: string }) {
  const payment = api.payments.byId.useQuery(id);
  if (payment.isLoading) return <LoadingState />;
  if (payment.error) {
    return (
      <ErrorState
        message={payment.error.message}
        onRetry={() => void payment.refetch()}
      />
    );
  }
  if (!payment.data) return null;
  const row = payment.data;
  const hasReceipt = ["reconciled", "partial"].includes(row.status);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <Link
          href="/gestion/paiements"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-accent"
        >
          {c.receiptBack}
        </Link>
        {hasReceipt ? (
          <button
            type="button"
            className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
            onClick={() => window.print()}
          >
            {c.print}
          </button>
        ) : null}
      </div>

      <article className="rounded-xl border border-line bg-surface p-6">
        <header className="border-b border-line pb-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">
            WasteConnect
          </p>
          <h1 className="mt-1 text-2xl font-bold text-ink">
            {c.receiptTitle}
          </h1>
          <p className="mt-1 font-mono text-sm text-muted">{row.reference}</p>
        </header>

        {!hasReceipt ? (
          <p className="mt-4 rounded-md bg-[var(--wc-surface-2)] p-3 text-sm text-muted">
            {c.noReceipt}
          </p>
        ) : (
          <>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">{c.client}</dt>
                <dd className="font-medium text-ink">{row.clientName}</dd>
              </div>
              <div>
                <dt className="text-muted">{c.request}</dt>
                <dd className="font-mono text-ink">{row.reference}</dd>
              </div>
              <div>
                <dt className="text-muted">{c.declaredAmount}</dt>
                <dd className="font-medium text-ink">
                  {formatAmount(row.amountXaf)}
                </dd>
              </div>
              <div>
                <dt className="text-muted">{c.confirmedAmount}</dt>
                <dd className="font-medium text-ink">
                  {formatAmount(row.confirmedAmountXaf)}
                </dd>
              </div>
              <div>
                <dt className="text-muted">{c.method}</dt>
                <dd className="text-ink">
                  {PAYMENT_METHOD_LABELS[
                    row.method as PaymentMethod
                  ] ?? row.method}
                </dd>
              </div>
              <div>
                <dt className="text-muted">{c.status}</dt>
                <dd className="text-ink">
                  {PAYMENT_STATUS_LABELS[row.status as PaymentStatus] ??
                    row.status}
                </dd>
              </div>
              <div>
                <dt className="text-muted">{c.declaredAt}</dt>
                <dd className="text-ink">{formatDateTime(row.declaredAt)}</dd>
              </div>
              <div>
                <dt className="text-muted">{c.decidedAt}</dt>
                <dd className="text-ink">
                  {formatDateTime(row.reconciledAt)}
                </dd>
              </div>
            </dl>
            {row.statusReason ? (
              <p className="mt-4 text-sm text-muted">
                {c.reason}: {row.statusReason}
              </p>
            ) : null}
            <p className="mt-6 border-t border-line pt-3 text-xs text-muted">
              {c.receiptNotice}
            </p>
          </>
        )}
      </article>
    </div>
  );
}
