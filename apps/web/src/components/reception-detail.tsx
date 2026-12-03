"use client";

import Link from "next/link";
import {
  MISSION_STATUS_LABELS,
  RECEPTION_STATUS_LABELS,
  type MissionStatus,
} from "@wasteconnect/contracts";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import {
  ErrorState,
  LoadingState,
  formatDateTime,
  unitLabel,
} from "@/components/client-app/client-ui";

const c = fr.receptions;

export function ReceptionDetail({ id }: { id: string }) {
  const reception = api.receptions.byId.useQuery(id);

  if (reception.isLoading) {
    return (
      <div className="py-4">
        <LoadingState />
      </div>
    );
  }
  if (reception.error) {
    return (
      <div className="py-4">
        <ErrorState
          message={reception.error.message}
          onRetry={() => void reception.refetch()}
        />
      </div>
    );
  }
  if (!reception.data) {
    return (
      <p className="rounded-xl border border-dashed border-line bg-surface p-5 text-sm text-muted">
        {c.detail.empty}
      </p>
    );
  }

  const row = reception.data;
  const statusLabel =
    RECEPTION_STATUS_LABELS[
      row.status as keyof typeof RECEPTION_STATUS_LABELS
    ] ?? row.status;

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/gestion/receptions"
        className="inline-flex min-h-11 w-fit items-center text-sm font-semibold text-accent"
      >
        {c.detail.back}
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {c.detail.title}
          </p>
          <h1 className="mt-1 font-mono text-2xl font-bold text-ink">
            {row.reference}
          </h1>
          <p className="mt-1 text-sm text-muted">{row.destinationName}</p>
        </div>
        <span className="rounded-full bg-[var(--wc-surface-2)] px-3 py-1 text-sm font-medium text-muted">
          {statusLabel}
        </span>
      </header>

      <section className="grid gap-3 rounded-xl border border-line bg-surface p-5 text-sm sm:grid-cols-2">
        <div>
          <p className="text-muted">{c.detail.missionStatus}</p>
          <p className="mt-1 font-medium text-ink">
            {MISSION_STATUS_LABELS[row.mission.status as MissionStatus] ??
              row.mission.status}
          </p>
        </div>
        <div>
          <p className="text-muted">{c.detail.destination}</p>
          <p className="mt-1 font-medium text-ink">{row.destinationName}</p>
        </div>
        <div>
          <p className="text-muted">{c.detail.quantity}</p>
          <p className="mt-1 font-medium text-ink">
            {row.quantity
              ? `${row.quantity} ${unitLabel(row.quantityUnit ?? "")}`
              : "—"}
          </p>
        </div>
        <div>
          <p className="text-muted">{c.detail.reason}</p>
          <p className="mt-1 font-medium text-ink">
            {row.reserveReason ?? c.detail.noReason}
          </p>
        </div>
        <div>
          <p className="text-muted">{c.detail.receivedAt}</p>
          <p className="mt-1 font-medium text-ink">
            {formatDateTime(row.receivedAt)}
          </p>
        </div>
        <div>
          <p className="text-muted">{c.detail.createdAt}</p>
          <p className="mt-1 font-medium text-ink">
            {formatDateTime(row.createdAt)}
          </p>
        </div>
      </section>
    </div>
  );
}
