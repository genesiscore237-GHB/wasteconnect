"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { RECEPTION_STATUS_LABELS } from "@wasteconnect/contracts";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";

const c = fr.receptions;

const INPUT =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink";
const PRIMARY =
  "rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60";

const STATUSES = [
  "received",
  "received_with_reserve",
  "refused",
  "not_set",
] as const;

export function ReceptionsManager() {
  const utils = api.useUtils();
  const list = api.receptions.list.useQuery();
  const missions = api.missions.list.useQuery();
  const destinations = api.referentials.destinations.list.useQuery();
  const [formOpen, setFormOpen] = useState(false);
  const [missionId, setMissionId] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [status, setStatus] = useState("received");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("kg");
  const [reason, setReason] = useState("");

  const eligibleMissions = useMemo(
    () =>
      (missions.data ?? []).filter((mission) =>
        ["collected", "to_verify", "validated"].includes(mission.status),
      ),
    [missions.data],
  );

  const create = api.receptions.create.useMutation({
    onSuccess: () => {
      toast.success(c.success);
      setFormOpen(false);
      setMissionId("");
      setDestinationId("");
      setQuantity("");
      setReason("");
      void utils.receptions.list.invalidate();
      void utils.missions.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">{c.title}</h1>
          <p className="mt-1 text-sm text-muted">{c.subtitle}</p>
        </div>
        <button
          type="button"
          className={PRIMARY}
          onClick={() => setFormOpen((open) => !open)}
        >
          {formOpen ? c.closeForm : c.openForm}
        </button>
      </div>

      {formOpen ? (
        <form
          className="grid gap-4 rounded-xl border border-line bg-surface p-5 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!missionId || !destinationId) {
              toast.error(c.missingSelection);
              return;
            }
            const amount = quantity.trim()
              ? Number(quantity.replace(",", "."))
              : undefined;
            if (amount !== undefined && (!Number.isFinite(amount) || amount <= 0)) {
              toast.error(c.invalidQuantity);
              return;
            }
            create.mutate({
              missionId,
              destinationId,
              status: status as
                | "received"
                | "received_with_reserve"
                | "refused"
                | "not_set",
              receivedQuantity: amount
                ? { value: amount, unit: unit as "bag" | "container" | "m3" | "kg" | "unit" }
                : undefined,
              reserveReason: reason || undefined,
            });
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            {c.mission}
            <select
              value={missionId}
              onChange={(event) => setMissionId(event.target.value)}
              className={INPUT}
              required
            >
              <option value="">—</option>
              {eligibleMissions.map((mission) => (
                <option key={mission.id} value={mission.id}>
                  {mission.reference} — {mission.collectorName ?? c.noCollector}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            {c.destination}
            <select
              value={destinationId}
              onChange={(event) => setDestinationId(event.target.value)}
              className={INPUT}
              required
            >
              <option value="">—</option>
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
              onChange={(event) => setStatus(event.target.value)}
              className={INPUT}
            >
              {STATUSES.map((value) => (
                <option key={value} value={value}>
                  {RECEPTION_STATUS_LABELS[value]}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              {c.quantity}
              <input
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className={INPUT}
                inputMode="decimal"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              {c.unit}
              <select
                value={unit}
                onChange={(event) => setUnit(event.target.value)}
                className={INPUT}
              >
                {Object.entries(fr.clientApp.unit).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
            {c.reason}
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className={`${INPUT} min-h-20`}
            />
          </label>
          <div className="md:col-span-2">
            <button type="submit" className={PRIMARY} disabled={create.isPending}>
              {create.isPending ? c.submitting : c.submit}
            </button>
          </div>
        </form>
      ) : null}

      {list.isLoading ? (
        <p className="text-sm text-muted">{c.loading}</p>
      ) : list.error ? (
        <p className="rounded-md bg-[var(--wc-crit-bg)] px-4 py-3 text-sm text-[var(--wc-crit-text)]">
          {list.error.message}
        </p>
      ) : (list.data ?? []).length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-surface px-4 py-6 text-sm text-muted">
          {c.empty}
        </p>
      ) : (
        <div className="grid gap-3">
          {(list.data ?? []).map((reception) => (
            <article
              key={reception.id}
              className="rounded-xl border border-line bg-surface p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold text-ink">
                    {reception.reference}
                  </p>
                  <p className="text-xs text-muted">
                    {reception.destinationName}
                  </p>
                </div>
                <span className="rounded-full bg-[var(--wc-surface-2)] px-2 py-1 text-xs text-muted">
                  {RECEPTION_STATUS_LABELS[
                    reception.status as keyof typeof RECEPTION_STATUS_LABELS
                  ] ?? reception.status}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted">
                {reception.quantity ?? "—"} {reception.quantityUnit ?? ""}
                {reception.reserveReason ? ` · ${reception.reserveReason}` : ""}
              </p>
              <Link
                href={`/gestion/receptions/${reception.id}`}
                className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent"
              >
                {c.open}
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
