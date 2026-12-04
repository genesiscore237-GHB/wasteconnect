"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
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

const FILTERS = [
  ["all", c.all],
  ["declared", c.declared],
  ["reconciled", c.reconciled],
  ["partial", c.partial],
  ["failed", c.failed],
] as const;

export function PaymentsManager() {
  const utils = api.useUtils();
  const payments = api.payments.list.useQuery();
  const me = api.auth.me.useQuery();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<
    "all" | "declared" | "reconciled" | "partial" | "failed"
  >("all");
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [partialFor, setPartialFor] = useState<string | null>(null);
  const [rejectFor, setRejectFor] = useState<string | null>(null);
  const [partialAmount, setPartialAmount] = useState("");
  const [partialReason, setPartialReason] = useState("");
  const [rejectReason, setRejectReason] = useState("");

  const reconcile = api.payments.reconcile.useMutation({
    onSuccess: () => {
      toast.success(c.reconciledToast);
      setConfirmingId(null);
      void utils.payments.list.invalidate();
      void utils.clientApp.requests.listMine.invalidate();
    },
    onError: (error) => toast.error(error.message || c.actionError),
  });
  const partial = api.payments.partial.useMutation({
    onSuccess: () => {
      toast.success(c.partialToast);
      setPartialFor(null);
      setPartialAmount("");
      setPartialReason("");
      void utils.payments.list.invalidate();
    },
    onError: (error) => toast.error(error.message || c.actionError),
  });
  const reject = api.payments.reject.useMutation({
    onSuccess: () => {
      toast.success(c.rejectToast);
      setRejectFor(null);
      setRejectReason("");
      void utils.payments.list.invalidate();
    },
    onError: (error) => toast.error(error.message || c.actionError),
  });
  const exportCsv = api.payments.exportCsv.useMutation({
    onSuccess: ({ filename, csv }) => {
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
      toast.success(c.exportToast);
    },
    onError: (error) => toast.error(error.message || c.actionError),
  });

  const canReconcile =
    me.data?.permissions.includes("payments.reconcile") ?? false;
  const searchLower = search.trim().toLowerCase();

  const rows = useMemo(
    () =>
      (payments.data ?? []).filter((row) => {
        if (filter !== "all" && row.status !== filter) return false;
        if (!searchLower) return true;
        return (
          row.reference.toLowerCase().includes(searchLower) ||
          row.clientName.toLowerCase().includes(searchLower) ||
          (row.reference ?? "").toLowerCase().includes(searchLower)
        );
      }),
    [filter, payments.data, searchLower],
  );

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">{c.title}</h1>
          <p className="mt-1 text-sm text-muted">{c.subtitle}</p>
        </div>
        <button
          type="button"
          className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink hover:bg-[var(--wc-surface-2)] disabled:opacity-60"
          onClick={() => exportCsv.mutate()}
          disabled={exportCsv.isPending}
        >
          {c.exportCsv}
        </button>
      </header>

      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-64 flex-1 flex-col gap-1 text-xs font-medium text-muted">
          {c.search}
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label={c.search}
            className="min-h-11 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink"
          />
        </label>
        <div className="flex flex-wrap gap-2" aria-label={c.filter}>
          {FILTERS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
                filter === value
                  ? "border-accent bg-[var(--wc-accent-2)] text-accent"
                  : "border-line bg-surface text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {payments.isLoading ? (
        <LoadingState />
      ) : payments.error ? (
        <ErrorState
          message={payments.error.message || c.error}
          onRetry={() => void payments.refetch()}
        />
      ) : rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-surface px-4 py-6 text-sm text-muted">
          {c.empty}
        </p>
      ) : (
        <div className="grid gap-3" aria-label={c.aria}>
          {rows.map((payment) => {
            const status =
              PAYMENT_STATUS_LABELS[payment.status as PaymentStatus] ??
              payment.status;
            const method =
              PAYMENT_METHOD_LABELS[payment.method as PaymentMethod] ??
              payment.method;
            const canThis =
              canReconcile &&
              ["pending", "declared"].includes(payment.status);
            return (
              <article
                key={payment.id}
                className="rounded-xl border border-line bg-surface p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-sm font-semibold text-ink">
                      {payment.reference}
                    </p>
                    <p className="text-xs text-muted">
                      {payment.clientName} · {method}
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--wc-surface-2)] px-3 py-1 text-xs font-medium text-muted">
                    {status}
                  </span>
                </div>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-muted">{c.amount}</dt>
                    <dd className="font-semibold text-ink">
                      {formatAmount(payment.amountXaf)}
                    </dd>
                  </div>
                  {payment.confirmedAmountXaf != null ? (
                    <div>
                      <dt className="text-xs text-muted">
                        {c.confirmedAmount}
                      </dt>
                      <dd className="font-semibold text-ink">
                        {formatAmount(payment.confirmedAmountXaf)}
                      </dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="text-xs text-muted">{c.declaredAt}</dt>
                    <dd className="text-ink">
                      {formatDateTime(payment.declaredAt)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">{c.reconciledAt}</dt>
                    <dd className="text-ink">
                      {formatDateTime(payment.reconciledAt)}
                    </dd>
                  </div>
                </dl>
                {payment.statusReason ? (
                  <p className="mt-2 text-xs text-muted">
                    {c.reason}: {payment.statusReason}
                  </p>
                ) : null}
                {["reconciled", "partial"].includes(payment.status) ? (
                  <Link
                    href={`/gestion/paiements/${payment.id}/recu`}
                    className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-accent"
                  >
                    {c.receipt}
                  </Link>
                ) : null}
                {canThis ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {confirmingId === payment.id ? (
                      <>
                        <button
                          type="button"
                          className="min-h-11 rounded-md bg-accent px-4 text-sm font-semibold text-white disabled:opacity-60"
                          onClick={() =>
                            reconcile.mutate(payment.id, {
                              onSettled: () => setConfirmingId(null),
                            })
                          }
                          disabled={reconcile.isPending}
                        >
                          {c.confirm}
                        </button>
                        <button
                          type="button"
                          className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                          onClick={() => setConfirmingId(null)}
                        >
                          {c.cancel}
                        </button>
                      </>
                    ) : partialFor === payment.id ? (
                      <div className="flex w-full flex-col gap-2 rounded-md border border-line p-3">
                        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                          {c.partialAmount}
                          <input
                            value={partialAmount}
                            onChange={(event) =>
                              setPartialAmount(event.target.value)
                            }
                            inputMode="numeric"
                            className="min-h-11 rounded-md border border-line bg-surface px-3 text-sm text-ink"
                          />
                        </label>
                        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                          {c.reason}
                          <textarea
                            value={partialReason}
                            onChange={(event) =>
                              setPartialReason(event.target.value)
                            }
                            className="min-h-20 rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink"
                          />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="min-h-11 rounded-md bg-accent px-4 text-sm font-semibold text-white disabled:opacity-60"
                            disabled={partial.isPending}
                            onClick={() => {
                              const amount = Number(
                                partialAmount.replace(",", "."),
                              );
                              if (!Number.isFinite(amount) || amount <= 0) {
                                toast.error(c.actionError);
                                return;
                              }
                              partial.mutate({
                                id: payment.id,
                                confirmedAmountXaf: Math.round(amount),
                                reason: partialReason || undefined,
                              });
                            }}
                          >
                            {c.confirmPartial}
                          </button>
                          <button
                            type="button"
                            className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                            onClick={() => setPartialFor(null)}
                          >
                            {c.cancel}
                          </button>
                        </div>
                      </div>
                    ) : rejectFor === payment.id ? (
                      <div className="flex w-full flex-col gap-2 rounded-md border border-line p-3">
                        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                          {c.reason}
                          <textarea
                            value={rejectReason}
                            onChange={(event) =>
                              setRejectReason(event.target.value)
                            }
                            className="min-h-20 rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink"
                          />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            className="min-h-11 rounded-md bg-accent px-4 text-sm font-semibold text-white disabled:opacity-60"
                            disabled={reject.isPending || !rejectReason.trim()}
                            onClick={() =>
                              reject.mutate({
                                id: payment.id,
                                reason: rejectReason,
                              })
                            }
                          >
                            {c.confirmReject}
                          </button>
                          <button
                            type="button"
                            className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink"
                            onClick={() => setRejectFor(null)}
                          >
                            {c.cancel}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink hover:bg-[var(--wc-surface-2)]"
                          onClick={() => setConfirmingId(payment.id)}
                        >
                          {c.reconcile}
                        </button>
                        <button
                          type="button"
                          className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink hover:bg-[var(--wc-surface-2)]"
                          onClick={() => setPartialFor(payment.id)}
                        >
                          {c.markPartial}
                        </button>
                        <button
                          type="button"
                          className="min-h-11 rounded-md border border-line px-4 text-sm font-semibold text-ink hover:bg-[var(--wc-surface-2)]"
                          onClick={() => setRejectFor(payment.id)}
                        >
                          {c.reject}
                        </button>
                      </>
                    )}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
