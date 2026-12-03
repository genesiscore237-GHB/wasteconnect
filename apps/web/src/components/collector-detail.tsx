"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  COLLECTOR_AVAILABILITY,
  COLLECTOR_AVAILABILITY_LABELS,
  type CollectorAvailability,
} from "@wasteconnect/contracts";
import { api } from "@/trpc/client";

const INPUT =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink";
const PRIMARY =
  "rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60";

export function CollectorDetail({ id }: { id: string }) {
  const utils = api.useUtils();
  const detail = api.collectors.byId.useQuery(id);
  const categories = api.referentials.categories.list.useQuery();
  const zones = api.referentials.zones.list.useQuery();
  const [availability, setAvailability] =
    useState<CollectorAvailability>("available");
  const [capacity, setCapacity] = useState("");
  const [documentsValid, setDocumentsValid] = useState(false);
  const [active, setActive] = useState(true);
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [zoneIds, setZoneIds] = useState<string[]>([]);

  useEffect(() => {
    if (!detail.data) return;
    setAvailability(detail.data.availability as CollectorAvailability);
    setCapacity(detail.data.capacityKg ?? "");
    setDocumentsValid(detail.data.documentsValid);
    setActive(detail.data.active);
    setCategoryIds(detail.data.categories.map((category) => category.id));
    setZoneIds(detail.data.zones.map((zone) => zone.id));
  }, [detail.data]);

  const update = api.collectors.update.useMutation({
    onSuccess: () => {
      toast.success("Collecteur mis à jour");
      void utils.collectors.byId.invalidate(id);
      void utils.collectors.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  if (detail.isLoading) {
    return <p className="text-sm text-muted">Chargement…</p>;
  }
  if (detail.error || !detail.data) {
    return (
      <div className="rounded-md bg-[var(--wc-crit-bg)] px-4 py-3 text-sm text-[var(--wc-crit-text)]">
        Collecteur introuvable.
        <Link href="/gestion/collecteurs" className="ml-2 underline">
          Retour
        </Link>
      </div>
    );
  }

  const collector = detail.data;

  function toggle(
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
    checked: boolean,
  ) {
    setter((current) =>
      checked ? [...current, value] : current.filter((item) => item !== value),
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href="/gestion/collecteurs"
            className="text-sm font-medium text-accent underline"
          >
            ← Collecteurs
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-ink">{collector.name}</h1>
          <p className="text-sm text-muted">{collector.email}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium ${
            collector.active
              ? "bg-[var(--wc-success-bg)] text-[var(--wc-success-text)]"
              : "bg-[var(--wc-crit-bg)] text-[var(--wc-crit-text)]"
          }`}
        >
          {collector.active ? "Actif" : "Suspendu"}
        </span>
      </div>

      <form
        className="grid gap-4 rounded-xl border border-line bg-surface p-5 md:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const value = capacity.trim() ? Number(capacity.replace(",", ".")) : undefined;
          if (value !== undefined && (!Number.isFinite(value) || value <= 0)) {
            toast.error("Capacité invalide");
            return;
          }
          update.mutate({
            id,
            capacityKg: value,
            availability,
            documentsValid,
            active,
            categoryIds,
            zoneIds,
          });
        }}
      >
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Capacité (kg)
          <input
            value={capacity}
            onChange={(event) => setCapacity(event.target.value)}
            className={INPUT}
            inputMode="decimal"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Disponibilité
          <select
            value={availability}
            onChange={(event) =>
              setAvailability(event.target.value as CollectorAvailability)
            }
            className={INPUT}
          >
            {COLLECTOR_AVAILABILITY.map((value) => (
              <option key={value} value={value}>
                {COLLECTOR_AVAILABILITY_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={documentsValid}
            onChange={(event) => setDocumentsValid(event.target.checked)}
            className="h-4 w-4"
          />
          Documents vérifiés
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            checked={active}
            onChange={(event) => setActive(event.target.checked)}
            className="h-4 w-4"
          />
          Compte actif
        </label>

        <fieldset className="md:col-span-2">
          <legend className="text-xs font-medium text-muted">
            Catégories acceptées
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(categories.data ?? [])
              .filter((category) => category.active)
              .map((category) => (
                <label
                  key={category.id}
                  className="flex min-h-11 items-center gap-2 rounded-full border border-line px-3 text-sm text-ink"
                >
                  <input
                    type="checkbox"
                    checked={categoryIds.includes(category.id)}
                    onChange={(event) =>
                      toggle(setCategoryIds, category.id, event.target.checked)
                    }
                  />
                  {category.name}
                </label>
              ))}
          </div>
        </fieldset>

        <fieldset className="md:col-span-2">
          <legend className="text-xs font-medium text-muted">Zones</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(zones.data ?? [])
              .filter((zone) => zone.active)
              .map((zone) => (
                <label
                  key={zone.id}
                  className="flex min-h-11 items-center gap-2 rounded-full border border-line px-3 text-sm text-ink"
                >
                  <input
                    type="checkbox"
                    checked={zoneIds.includes(zone.id)}
                    onChange={(event) =>
                      toggle(setZoneIds, zone.id, event.target.checked)
                    }
                  />
                  {zone.name}
                </label>
              ))}
          </div>
        </fieldset>

        <div className="md:col-span-2">
          <button type="submit" className={PRIMARY} disabled={update.isPending}>
            {update.isPending ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>

      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="text-lg font-semibold text-ink">Dernières missions</h2>
        {collector.missions.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Aucune mission affectée.</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {collector.missions.map((mission) => (
              <li
                key={mission.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-3 text-sm"
              >
                <span className="font-mono text-xs">{mission.reference}</span>
                <span className="rounded-full bg-[var(--wc-surface-2)] px-2 py-1 text-xs text-muted">
                  {mission.status}
                </span>
                <span className="text-xs text-muted">
                  {mission.scheduledAt
                    ? new Date(mission.scheduledAt).toLocaleString("fr-FR")
                    : "Non planifiée"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
