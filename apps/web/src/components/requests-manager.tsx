"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/trpc/client";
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

const EMPTY_FORM = {
  clientId: "",
  categoryIds: [] as string[],
  qtyValue: "1",
  qtyUnit: "bag",
  zoneId: "",
  city: "",
  district: "",
  description: "",
  landmark: "",
  accessInstructions: "",
  siteContactName: "",
  siteContactPhone: "",
  slotDate: "",
  slotWindow: "08:00-10:00",
  comment: "",
};

export function RequestsManager({ canCreate }: { canCreate: boolean }) {
  const router = useRouter();
  const utils = api.useUtils();
  const requests = api.requests.list.useQuery();
  const clients = api.clients.list.useQuery();
  const categories = api.referentials.categories.list.useQuery();
  const zones = api.referentials.zones.list.useQuery();

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const createRequest = api.requests.create.useMutation({
    onSuccess: (result) => {
      toast.success(`Demande ${result.reference} créée`);
      void utils.requests.list.invalidate();
      setForm(EMPTY_FORM);
      setFormOpen(false);
      router.push(`/gestion/demandes/${result.id}`);
    },
    onError: (error) => toast.error(error.message),
  });

  const filtered = (requests.data ?? []).filter((row) => {
    const term = search.trim().toLowerCase();
    const matchesTerm =
      !term ||
      row.reference.toLowerCase().includes(term) ||
      row.clientName.toLowerCase().includes(term);
    const matchesStatus = statusFilter === "all" || row.status === statusFilter;
    return matchesTerm && matchesStatus;
  });

  const noReferences =
    (clients.data?.length ?? 0) === 0 || (categories.data?.length ?? 0) === 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold text-ink">Demandes & devis</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted">
          Centre des demandes de collecte : création, qualification, devis, acceptation
          ou refus. Les statuts sont contrôlés côté serveur et chaque changement est audité.
        </p>
      </header>

      {noReferences ? (
        <div className="rounded-md bg-[var(--wc-warn-bg)] px-4 py-3 text-sm text-[var(--wc-warn-text)]">
          Pour créer une demande, il faut au moins{" "}
          <Link className="underline" href="/gestion/clients">
            un client
          </Link>{" "}
          et{" "}
          <Link className="underline" href="/gestion/referentiels">
            une catégorie de déchets
          </Link>
          .
        </div>
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          <label className="flex w-full max-w-xs flex-col gap-1 text-xs font-medium text-muted">
            Rechercher
            <input
              className={INPUT}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Référence ou client…"
            />
          </label>
          <label className="flex w-full max-w-xs flex-col gap-1 text-xs font-medium text-muted">
            Statut
            <select
              className={INPUT}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">Tous les statuts</option>
              {Object.entries(REQUEST_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        {canCreate ? (
          <button
            type="button"
            className={PRIMARY}
            disabled={noReferences}
            onClick={() => setFormOpen((open) => !open)}
          >
            Nouvelle demande
          </button>
        ) : (
          <p className="text-xs text-muted">Lecture seule : rôle non autorisé à créer.</p>
        )}
      </div>

      {formOpen && canCreate ? (
        <form
          className="grid gap-3 rounded-xl border border-line bg-surface p-4 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (form.categoryIds.length === 0) {
              toast.error("Sélectionnez au moins une catégorie");
              return;
            }
            const qty = Number(form.qtyValue);
            if (!Number.isFinite(qty) || qty <= 0) {
              toast.error("Quantité invalide");
              return;
            }
            createRequest.mutate({
              clientId: form.clientId,
              categories: form.categoryIds,
              estimatedQuantity: {
                value: qty,
                unit: form.qtyUnit as "bag" | "container" | "m3" | "kg" | "unit",
              },
              address: {
                zoneId: form.zoneId || undefined,
                city: form.city,
                district: form.district,
                description: form.description,
                landmark: form.landmark || undefined,
                accessInstructions: form.accessInstructions || undefined,
                siteContactName: form.siteContactName || undefined,
                siteContactPhone: form.siteContactPhone || undefined,
              },
              slotDate: form.slotDate,
              slotWindow: form.slotWindow,
              comment: form.comment || undefined,
            });
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Client
            <select
              className={INPUT}
              value={form.clientId}
              required
              onChange={(event) => setForm({ ...form, clientId: event.target.value })}
            >
              <option value="">Sélectionner…</option>
              {(clients.data ?? [])
                .filter((client) => client.active)
                .map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Catégories
            <span className="max-h-28 overflow-y-auto rounded-md border border-line bg-surface p-2">
              {(categories.data ?? [])
                .filter((category) => category.active && !category.hazardous)
                .map((category) => (
                  <label key={category.id} className="flex items-center gap-2 py-1 text-sm">
                    <input
                      type="checkbox"
                      checked={form.categoryIds.includes(category.id)}
                      onChange={(event) => {
                        setForm({
                          ...form,
                          categoryIds: event.target.checked
                            ? [...form.categoryIds, category.id]
                            : form.categoryIds.filter((id) => id !== category.id),
                        });
                      }}
                    />
                    {category.name}
                  </label>
                ))}
            </span>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Quantité estimée
            <div className="flex gap-2">
              <input
                className={INPUT}
                inputMode="decimal"
                value={form.qtyValue}
                onChange={(event) => setForm({ ...form, qtyValue: event.target.value })}
              />
              <select
                className={INPUT}
                value={form.qtyUnit}
                onChange={(event) => setForm({ ...form, qtyUnit: event.target.value })}
              >
                {Object.entries(QUANTITY_UNIT_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Zone de service
            <select
              className={INPUT}
              value={form.zoneId}
              onChange={(event) => setForm({ ...form, zoneId: event.target.value })}
            >
              <option value="">Non précisée</option>
              {(zones.data ?? [])
                .filter((zone) => zone.active)
                .map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name}
                  </option>
                ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Date souhaitée
            <input
              className={INPUT}
              type="date"
              required
              value={form.slotDate}
              onChange={(event) => setForm({ ...form, slotDate: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Créneau
            <input
              className={INPUT}
              required
              value={form.slotWindow}
              onChange={(event) => setForm({ ...form, slotWindow: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Ville
            <input
              className={INPUT}
              required
              value={form.city}
              onChange={(event) => setForm({ ...form, city: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Quartier
            <input
              className={INPUT}
              required
              value={form.district}
              onChange={(event) => setForm({ ...form, district: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
            Description du lieu
            <textarea
              className={INPUT}
              rows={2}
              required
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Point de repère
            <input
              className={INPUT}
              value={form.landmark}
              onChange={(event) => setForm({ ...form, landmark: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
            Instructions d'accès
            <textarea
              className={INPUT}
              rows={2}
              value={form.accessInstructions}
              onChange={(event) =>
                setForm({ ...form, accessInstructions: event.target.value })
              }
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Contact sur place
            <input
              className={INPUT}
              value={form.siteContactName}
              onChange={(event) =>
                setForm({ ...form, siteContactName: event.target.value })
              }
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Téléphone sur place
            <input
              className={INPUT}
              value={form.siteContactPhone}
              onChange={(event) =>
                setForm({ ...form, siteContactPhone: event.target.value })
              }
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
            Commentaire
            <textarea
              className={INPUT}
              rows={2}
              value={form.comment}
              onChange={(event) => setForm({ ...form, comment: event.target.value })}
            />
          </label>
          <div className="flex gap-2 md:col-span-2">
            <button type="submit" className={PRIMARY} disabled={createRequest.isPending}>
              {createRequest.isPending ? "Création…" : "Créer la demande"}
            </button>
            <button
              type="button"
              className={SECONDARY}
              onClick={() => {
                setForm(EMPTY_FORM);
                setFormOpen(false);
              }}
            >
              Annuler
            </button>
          </div>
        </form>
      ) : null}

      {requests.isLoading ? (
        <div className="flex flex-col gap-2" aria-busy="true">
          {[0, 1, 2].map((row) => (
            <div key={row} className="h-10 animate-pulse rounded-md bg-[var(--wc-surface-2)]" />
          ))}
        </div>
      ) : requests.isError ? (
        <div className="rounded-md bg-[var(--wc-crit-bg)] px-4 py-3 text-sm text-[var(--wc-crit-text)]">
          <p>Impossible de charger les demandes.</p>
          <button type="button" className="mt-2 underline" onClick={() => void requests.refetch()}>
            Réessayer
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-md border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          <p>
            {requests.data?.length === 0
              ? "Aucune demande pour ce tenant."
              : "Aucune demande ne correspond aux filtres."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--wc-surface-2)] text-left text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Référence</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Quantité</th>
                <th className="px-4 py-3">Créneau</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  <td className="px-4 py-3 font-mono text-xs">{row.reference}</td>
                  <td className="px-4 py-3 font-medium text-ink">{row.clientName}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusTone(row.status)}`}>
                      {REQUEST_STATUS_LABELS[row.status] ?? row.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {row.estimatedQuantity} {QUANTITY_UNIT_LABELS[row.quantityUnit] ?? row.quantityUnit}
                  </td>
                  <td className="px-4 py-3">
                    {row.slotDate ?? "—"} {row.slotWindow ?? ""}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/gestion/demandes/${row.id}`}
                      className="text-xs font-medium text-accent underline"
                    >
                      Ouvrir
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
