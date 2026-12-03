"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  MISSION_STATUS_LABELS,
  RECEPTION_STATUS_LABELS,
  RECEPTION_STATUSES,
  type MissionStatus,
  type ReceptionStatus,
} from "@wasteconnect/contracts";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import {
  ErrorState,
  LoadingState,
  formatDateTime,
  unitLabel,
} from "@/components/client-app/client-ui";
import { inputClass } from "@/components/ui/field";

const c = fr.receptions;

const PRIMARY =
  "min-h-11 rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY =
  "min-h-11 rounded-md border border-line px-4 py-2 text-sm font-semibold text-ink hover:bg-[var(--wc-surface-2)]";

export function ReceptionDetail({ id }: { id: string }) {
  const reception = api.receptions.byId.useQuery(id);
  const destinations = api.referentials.destinations.list.useQuery();
  const utils = api.useUtils();
  const [editing, setEditing] = useState(false);
  const [initializedFor, setInitializedFor] = useState<string | null>(null);
  const [status, setStatus] = useState<ReceptionStatus>("received");
  const [destinationId, setDestinationId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("kg");
  const [reason, setReason] = useState("");

  const row = reception.data;

  useEffect(() => {
    if (!row || initializedFor === row.id) return;
    setStatus(row.status as ReceptionStatus);
    setDestinationId(row.destinationId);
    setQuantity(row.quantity ?? "");
    setUnit(row.quantityUnit ?? "kg");
    setReason(row.reserveReason ?? "");
    setInitializedFor(row.id);
  }, [initializedFor, row]);

  const update = api.receptions.update.useMutation({
    onSuccess: () => {
      toast.success(c.detail.updated);
      setEditing(false);
      void utils.receptions.byId.invalidate(id);
      void utils.receptions.list.invalidate();
      void utils.receptions.eligibleMissions.invalidate();
    },
    onError: (error) =>
      toast.error(error.message || c.detail.updateError),
  });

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
  if (!row) {
    return (
      <p className="rounded-xl border border-dashed border-line bg-surface p-5 text-sm text-muted">
        {c.detail.empty}
      </p>
    );
  }

  const statusLabel =
    RECEPTION_STATUS_LABELS[
      row.status as keyof typeof RECEPTION_STATUS_LABELS
    ] ?? row.status;
  const locked = ["received", "received_with_reserve"].includes(row.status);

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
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--wc-surface-2)] px-3 py-1 text-sm font-medium text-muted">
            {statusLabel}
          </span>
          {!editing ? (
            <button
              type="button"
              className={SECONDARY}
              onClick={() => setEditing(true)}
            >
              {c.detail.edit}
            </button>
          ) : null}
        </div>
      </header>

      {editing ? (
        <form
          className="grid gap-3 rounded-xl border border-line bg-surface p-5 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const amount = quantity.trim()
              ? Number(quantity.replace(",", "."))
              : undefined;
            if (amount !== undefined && (!Number.isFinite(amount) || amount <= 0)) {
              toast.error(c.invalidQuantity);
              return;
            }
            update.mutate({
              id: row.id,
              destinationId,
              status,
              receivedQuantity: amount
                ? {
                    value: amount,
                    unit: unit as "bag" | "container" | "m3" | "kg" | "unit",
                  }
                : undefined,
              reserveReason: reason || undefined,
            });
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            {c.destination}
            <select
              value={destinationId}
              onChange={(event) => setDestinationId(event.target.value)}
              className={inputClass}
              required
            >
              {(destinations.data ?? [])
                .filter((destination) => destination.active)
                .map((destination) => (
                  <option key={destination.id} value={destination.id}>
                    {destination.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            {c.status}
            <select
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ReceptionStatus)
              }
              className={inputClass}
            >
              {RECEPTION_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {RECEPTION_STATUS_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            {c.quantity}
            <input
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className={inputClass}
              inputMode="decimal"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            {c.unit}
            <select
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
              className={inputClass}
            >
              {Object.entries(fr.clientApp.unit).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted sm:col-span-2">
            {c.reason}
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className={`${inputClass} min-h-20`}
            />
          </label>
          {locked ? (
            <p className="text-xs text-muted sm:col-span-2">
              {c.detail.lockedHint}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button
              type="submit"
              className={PRIMARY}
              disabled={update.isPending}
            >
              {update.isPending ? c.submitting : c.detail.save}
            </button>
            <button
              type="button"
              className={SECONDARY}
              onClick={() => setEditing(false)}
            >
              {c.detail.cancel}
            </button>
          </div>
        </form>
      ) : null}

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
