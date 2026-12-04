"use client";

import { useState } from "react";
import {
  COMPLAINT_STATUS_LABELS,
  MISSION_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  RECEPTION_STATUS_LABELS,
  REQUEST_STATUS_LABELS,
  type ComplaintStatus,
  type MissionStatus,
  type PaymentStatus,
  type ReceptionStatus,
  type RequestStatus,
} from "@wasteconnect/contracts";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import {
  ErrorState,
  LoadingState,
  formatAmount,
  formatDateTime,
} from "@/components/client-app/client-ui";

const c = fr.reports;
type Period = 0 | 7 | 30 | 90;

const PERIODS: Array<{ value: Period; label: string }> = [
  { value: 7, label: c.days7 },
  { value: 30, label: c.days30 },
  { value: 90, label: c.days90 },
  { value: 0, label: c.all },
];

function StatusRows({
  title,
  rows,
  label,
}: {
  title: string;
  rows: Record<string, number>;
  label: (status: string) => string;
}) {
  const entries = Object.entries(rows).sort((a, b) => b[1] - a[1]);
  return (
    <section className="rounded-xl border border-line bg-surface p-4">
      <h2 className="text-base font-bold text-ink">{title}</h2>
      {entries.length === 0 ? (
        <p className="mt-2 text-sm text-muted">{c.noData}</p>
      ) : (
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-muted">
              <th className="py-1">{c.status}</th>
              <th className="py-1 text-right">{c.value}</th>
            </tr>
          </thead>
          <tbody>
            {entries.map(([status, value]) => (
              <tr key={status} className="border-t border-line">
                <td className="py-2 text-ink">{label(status)}</td>
                <td className="py-2 text-right font-medium text-ink">
                  {value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export function ReportsDashboard() {
  const [days, setDays] = useState<Period>(30);
  const report = api.reports.overview.useQuery({ days });

  if (report.isLoading) return <LoadingState />;
  if (report.error) {
    return (
      <ErrorState
        message={report.error.message || c.error}
        onRetry={() => void report.refetch()}
      />
    );
  }
  if (!report.data) return null;
  const data = report.data;

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">{c.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">{c.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2" aria-label={c.period}>
          {PERIODS.map((period) => (
            <button
              key={period.value}
              type="button"
              onClick={() => setDays(period.value)}
              aria-pressed={days === period.value}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
                days === period.value
                  ? "border-accent bg-[var(--wc-accent-2)] text-accent"
                  : "border-line bg-surface text-ink"
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {[
          [c.requests, data.requests.total],
          [c.missions, data.missions.total],
          [c.payments, data.payments.total],
          [c.complaints, data.complaints.open],
          [c.receptions, data.receptions.total],
        ].map(([label, value]) => (
          <article
            key={String(label)}
            className="rounded-xl border border-line bg-surface p-4"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {label}
            </p>
            <p className="mt-2 text-2xl font-bold text-ink">{value}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-3 rounded-xl border border-line bg-surface p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted">{c.declaredAmount}</p>
          <p className="mt-1 text-lg font-semibold text-ink">
            {formatAmount(data.payments.declaredAmountXaf)}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted">{c.confirmedAmount}</p>
          <p className="mt-1 text-lg font-semibold text-ink">
            {formatAmount(data.payments.confirmedAmountXaf)}
          </p>
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-2">
        <StatusRows
          title={`${c.requests} · ${c.byStatus}`}
          rows={data.requests.byStatus}
          label={(status) =>
            REQUEST_STATUS_LABELS[status as RequestStatus] ?? status
          }
        />
        <StatusRows
          title={`${c.missions} · ${c.byStatus}`}
          rows={data.missions.byStatus}
          label={(status) =>
            MISSION_STATUS_LABELS[status as MissionStatus] ?? status
          }
        />
        <StatusRows
          title={`${c.payments} · ${c.byStatus}`}
          rows={data.payments.byStatus}
          label={(status) =>
            PAYMENT_STATUS_LABELS[status as PaymentStatus] ?? status
          }
        />
        <StatusRows
          title={`${c.complaints} · ${c.byStatus}`}
          rows={data.complaints.byStatus}
          label={(status) =>
            COMPLAINT_STATUS_LABELS[status as ComplaintStatus] ?? status
          }
        />
        <StatusRows
          title={`${c.receptions} · ${c.byStatus}`}
          rows={data.receptions.byStatus}
          label={(status) =>
            RECEPTION_STATUS_LABELS[status as ReceptionStatus] ?? status
          }
        />
        <section className="rounded-xl border border-line bg-surface p-4">
          <h2 className="text-base font-bold text-ink">{c.quantities}</h2>
          {data.receptions.quantities.length === 0 ? (
            <p className="mt-2 text-sm text-muted">{c.noData}</p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-muted">
                  <th className="py-1">{c.unit}</th>
                  <th className="py-1 text-right">{c.count}</th>
                  <th className="py-1 text-right">{c.quantity}</th>
                </tr>
              </thead>
              <tbody>
                {data.receptions.quantities.map((row) => (
                  <tr key={row.unit} className="border-t border-line">
                    <td className="py-2 text-ink">{row.unit}</td>
                    <td className="py-2 text-right">{row.count}</td>
                    <td className="py-2 text-right font-medium text-ink">
                      {row.quantity}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <section className="rounded-xl border border-line bg-surface p-4 text-sm">
        <h2 className="text-base font-bold text-ink">{c.definitions}</h2>
        <p className="mt-2 text-muted">
          <strong>{c.source} :</strong> {data.definitions.source}
        </p>
        <p className="mt-1 text-muted">
          <strong>{c.limits} :</strong> {data.definitions.limits}
        </p>
        <p className="mt-1 text-xs text-muted">
          {c.generatedAt} {formatDateTime(data.generatedAt)} · {c.period}{" "}
          {days === 0 ? c.all : `${days} j`}
        </p>
      </section>
    </div>
  );
}
