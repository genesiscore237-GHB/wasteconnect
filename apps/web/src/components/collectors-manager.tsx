"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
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

const EMPTY_FORM = {
  email: "",
  capacityKg: "",
  availability: "available" as CollectorAvailability,
  documentsValid: false,
  categoryIds: [] as string[],
  zoneIds: [] as string[],
};

export function CollectorsManager() {
  const utils = api.useUtils();
  const list = api.collectors.list.useQuery();
  const categories = api.referentials.categories.list.useQuery();
  const zones = api.referentials.zones.list.useQuery();

  const [term, setTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const create = api.collectors.create.useMutation({
    onSuccess: () => {
      toast.success("Collecteur créé");
      setForm(EMPTY_FORM);
      setFormOpen(false);
      void utils.collectors.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const filtered = useMemo(() => {
    const needle = term.trim().toLowerCase();
    return (list.data ?? []).filter((row) => {
      if (activeFilter === "active" && !row.active) return false;
      if (activeFilter === "inactive" && row.active) return false;
      if (availabilityFilter !== "all" && row.availability !== availabilityFilter) {
        return false;
      }
      if (!needle) return true;
      return `${row.name} ${row.email}`.toLowerCase().includes(needle);
    });
  }, [activeFilter, availabilityFilter, list.data, term]);

  function toggleArray(
    key: "categoryIds" | "zoneIds",
    value: string,
    checked: boolean,
  ) {
    setForm((current) => ({
      ...current,
      [key]: checked
        ? [...current[key], value]
        : current[key].filter((id) => id !== value),
    }));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Collecteurs et prestataires
          </h1>
          <p className="mt-1 text-sm text-muted">
            Profils, zones, catégories acceptées et disponibilité.
          </p>
        </div>
        <button
          type="button"
          className={PRIMARY}
          onClick={() => setFormOpen((open) => !open)}
        >
          {formOpen ? "Fermer le formulaire" : "Nouveau collecteur"}
        </button>
      </div>

      {formOpen ? (
        <form
          className="grid gap-4 rounded-xl border border-line bg-surface p-5 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const capacity = form.capacityKg.trim()
              ? Number(form.capacityKg.replace(",", "."))
              : undefined;
            if (capacity !== undefined && (!Number.isFinite(capacity) || capacity <= 0)) {
              toast.error("Capacité invalide");
              return;
            }
            create.mutate({
              email: form.email,
              capacityKg: capacity,
              availability: form.availability,
              documentsValid: form.documentsValid,
              categoryIds: form.categoryIds,
              zoneIds: form.zoneIds,
            });
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            E-mail de l’utilisateur existant
            <input
              type="email"
              required
              value={form.email}
              onChange={(event) =>
                setForm((current) => ({ ...current, email: event.target.value }))
              }
              className={INPUT}
              autoComplete="email"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Capacité (kg)
            <input
              inputMode="decimal"
              value={form.capacityKg}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  capacityKg: event.target.value,
                }))
              }
              className={INPUT}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Disponibilité
            <select
              value={form.availability}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  availability: event.target.value as CollectorAvailability,
                }))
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
              checked={form.documentsValid}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  documentsValid: event.target.checked,
                }))
              }
              className="h-4 w-4"
            />
            Documents vérifiés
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
                      checked={form.categoryIds.includes(category.id)}
                      onChange={(event) =>
                        toggleArray("categoryIds", category.id, event.target.checked)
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
                      checked={form.zoneIds.includes(zone.id)}
                      onChange={(event) =>
                        toggleArray("zoneIds", zone.id, event.target.checked)
                      }
                    />
                    {zone.name}
                  </label>
                ))}
            </div>
          </fieldset>

          <div className="flex gap-2 md:col-span-2">
            <button type="submit" className={PRIMARY} disabled={create.isPending}>
              {create.isPending ? "Création…" : "Créer le collecteur"}
            </button>
            <button
              type="button"
              className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-[var(--wc-surface-2)]"
              onClick={() => {
                setFormOpen(false);
                setForm(EMPTY_FORM);
              }}
            >
              Annuler
            </button>
          </div>
        </form>
      ) : null}

      <div className="grid gap-3 md:grid-cols-3">
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Rechercher
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Nom ou e-mail"
            className={INPUT}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Statut
          <select
            value={activeFilter}
            onChange={(event) => setActiveFilter(event.target.value)}
            className={INPUT}
          >
            <option value="all">Tous</option>
            <option value="active">Actifs</option>
            <option value="inactive">Suspendus</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Disponibilité
          <select
            value={availabilityFilter}
            onChange={(event) => setAvailabilityFilter(event.target.value)}
            className={INPUT}
          >
            <option value="all">Toutes</option>
            {COLLECTOR_AVAILABILITY.map((value) => (
              <option key={value} value={value}>
                {COLLECTOR_AVAILABILITY_LABELS[value]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {list.isLoading ? (
        <p className="text-sm text-muted">Chargement…</p>
      ) : list.error ? (
        <p className="rounded-md bg-[var(--wc-crit-bg)] px-4 py-3 text-sm text-[var(--wc-crit-text)]">
          {list.error.message}
        </p>
      ) : filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-surface px-4 py-6 text-sm text-muted">
          Aucun collecteur ne correspond aux filtres.
        </p>
      ) : (
        <div className="grid gap-3">
          {filtered.map((collector) => (
            <article
              key={collector.id}
              className="rounded-xl border border-line bg-surface p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-ink">
                    <Link
                      href={`/gestion/collecteurs/${collector.id}`}
                      className="underline decoration-transparent hover:decoration-current"
                    >
                      {collector.name}
                    </Link>
                  </h2>
                  <p className="text-xs text-muted">{collector.email}</p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span
                    className={`rounded-full px-2 py-1 font-medium ${
                      collector.active
                        ? "bg-[var(--wc-success-bg)] text-[var(--wc-success-text)]"
                        : "bg-[var(--wc-crit-bg)] text-[var(--wc-crit-text)]"
                    }`}
                  >
                    {collector.active ? "Actif" : "Suspendu"}
                  </span>
                  <span className="rounded-full bg-[var(--wc-surface-2)] px-2 py-1 text-muted">
                    {COLLECTOR_AVAILABILITY_LABELS[
                      collector.availability as CollectorAvailability
                    ] ?? collector.availability}
                  </span>
                  {collector.documentsValid ? (
                    <span className="rounded-full bg-[var(--wc-info-bg)] px-2 py-1 text-[var(--wc-info-text)]">
                      Documents vérifiés
                    </span>
                  ) : null}
                </div>
              </div>
              <p className="mt-2 text-xs text-muted">
                {collector.categoryIds.length} catégorie(s) ·{" "}
                {collector.zoneIds.length} zone(s)
                {collector.capacityKg ? ` · ${collector.capacityKg} kg` : ""}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
