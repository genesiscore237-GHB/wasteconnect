"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/trpc/client";
import {
  CLIENT_TYPE_LABELS,
  NOTIFICATION_CHANNEL_LABELS,
  type ClientType,
  type NotificationChannel,
} from "@/lib/client-labels";

interface ClientRow {
  id: string;
  type: string;
  name: string;
  email: string | null;
  phone: string;
  notificationPreference: string;
  active: boolean;
  requestCount: number;
  lastActivityAt: Date | string | null;
  zones: string[];
}

const EMPTY = {
  type: "individual",
  name: "",
  phone: "",
  email: "",
  notificationPreference: "email",
  contactName: "",
  contactRole: "",
};

const INPUT =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink";
const PRIMARY =
  "rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY =
  "rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-[var(--wc-surface-2)]";
const DANGER =
  "rounded-md border border-[var(--wc-crit)] px-3 py-1.5 text-xs font-medium text-[var(--wc-crit)] hover:bg-[var(--wc-crit-bg)]";

export function ClientsManager({ canWrite }: { canWrite: boolean }) {
  const utils = api.useUtils();
  const clients = api.clients.list.useQuery();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [zoneFilter, setZoneFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [draft, setDraft] = useState(EMPTY);
  const [editing, setEditing] = useState<ClientRow | null>(null);

  function resetForm() {
    setEditing(null);
    setDraft(EMPTY);
    setFormOpen(false);
  }

  const createClient = api.clients.create.useMutation({
    onSuccess: () => {
      toast.success("Client créé");
      void utils.clients.list.invalidate();
      resetForm();
    },
    onError: (error) => toast.error(error.message),
  });
  const updateClient = api.clients.update.useMutation({
    onSuccess: () => {
      toast.success("Client mis à jour");
      void utils.clients.list.invalidate();
      resetForm();
    },
    onError: (error) => toast.error(error.message),
  });

  const zones = Array.from(
    new Set((clients.data ?? []).flatMap((row) => row.zones ?? [])),
  ).sort();

  const filtered = (clients.data ?? []).filter((row) => {
    const term = search.trim().toLowerCase();
    const matchesTerm =
      !term ||
      row.name.toLowerCase().includes(term) ||
      (row.email ?? "").toLowerCase().includes(term) ||
      row.phone.toLowerCase().includes(term);
    const matchesType = typeFilter === "all" || row.type === typeFilter;
    const matchesStatus =
      statusFilter === "all" || (statusFilter === "active" ? row.active : !row.active);
    const matchesZone = zoneFilter === "all" || (row.zones ?? []).includes(zoneFilter);
    return matchesTerm && matchesType && matchesStatus && matchesZone;
  });

  const pending = createClient.isPending || updateClient.isPending;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold text-ink">Clients & organisations</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted">
          Types CDC : particulier, ménage, commerce, entreprise, organisation,
          institution (et immeuble selon le référentiel). Chaque client peut avoir
          plusieurs lieux de collecte et plusieurs contacts.
        </p>
      </header>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          <label className="flex w-full max-w-xs flex-col gap-1 text-xs font-medium text-muted">
            Rechercher
            <input
              className={INPUT}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Nom, e-mail ou téléphone…"
            />
          </label>
          <label className="flex w-full max-w-[10rem] flex-col gap-1 text-xs font-medium text-muted">
            Type
            <select
              className={INPUT}
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
            >
              <option value="all">Tous</option>
              {Object.entries(CLIENT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex w-full max-w-[9rem] flex-col gap-1 text-xs font-medium text-muted">
            Statut
            <select
              className={INPUT}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">Tous</option>
              <option value="active">Actifs</option>
              <option value="inactive">Inactifs</option>
            </select>
          </label>
          <label className="flex w-full max-w-[10rem] flex-col gap-1 text-xs font-medium text-muted">
            Zone
            <select
              className={INPUT}
              value={zoneFilter}
              onChange={(event) => setZoneFilter(event.target.value)}
            >
              <option value="all">Toutes</option>
              {zones.map((zone) => (
                <option key={zone} value={zone}>
                  {zone}
                </option>
              ))}
            </select>
          </label>
        </div>
        {canWrite ? (
          <button
            type="button"
            className={PRIMARY}
            onClick={() => {
              resetForm();
              setFormOpen(true);
            }}
          >
            Nouveau client
          </button>
        ) : (
          <p className="text-xs text-muted">Lecture seule : rôle non autorisé à modifier.</p>
        )}
      </div>

      {formOpen && canWrite ? (
        <form
          className="grid gap-3 rounded-xl border border-line bg-surface p-4 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (editing) {
              updateClient.mutate({
                id: editing.id,
                type: draft.type as ClientType,
                name: draft.name,
                phone: draft.phone,
                email: draft.email || "",
                notificationPreference: draft.notificationPreference as NotificationChannel,
                active: editing.active,
              });
            } else {
              createClient.mutate({
                type: draft.type as ClientType,
                name: draft.name,
                phone: draft.phone,
                email: draft.email || "",
                notificationPreference: draft.notificationPreference as NotificationChannel,
                contactName: draft.contactName || undefined,
                contactRole: draft.contactRole || undefined,
              });
            }
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Type
            <select
              className={INPUT}
              value={draft.type}
              onChange={(event) => setDraft({ ...draft, type: event.target.value })}
            >
              {Object.entries(CLIENT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Nom ou raison sociale
            <input
              className={INPUT}
              value={draft.name}
              required
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Téléphone
            <input
              className={INPUT}
              required
              minLength={6}
              value={draft.phone}
              onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            E-mail (facultatif)
            <input
              className={INPUT}
              type="email"
              value={draft.email}
              onChange={(event) => setDraft({ ...draft, email: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Préférence de notification
            <select
              className={INPUT}
              value={draft.notificationPreference}
              onChange={(event) =>
                setDraft({ ...draft, notificationPreference: event.target.value })
              }
            >
              {Object.entries(NOTIFICATION_CHANNEL_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {!editing ? (
            <>
              <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                Contact principal (facultatif)
                <input
                  className={INPUT}
                  value={draft.contactName}
                  onChange={(event) => setDraft({ ...draft, contactName: event.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                Fonction du contact
                <input
                  className={INPUT}
                  value={draft.contactRole}
                  onChange={(event) => setDraft({ ...draft, contactRole: event.target.value })}
                />
              </label>
            </>
          ) : null}
          <div className="flex gap-2 md:col-span-2">
            <button type="submit" className={PRIMARY} disabled={pending}>
              {pending ? "Enregistrement…" : "Enregistrer"}
            </button>
            <button type="button" className={SECONDARY} onClick={resetForm}>
              Annuler
            </button>
          </div>
        </form>
      ) : null}

      {clients.isLoading ? (
        <div className="flex flex-col gap-2" aria-busy="true">
          {[0, 1, 2].map((row) => (
            <div key={row} className="h-10 animate-pulse rounded-md bg-[var(--wc-surface-2)]" />
          ))}
        </div>
      ) : clients.isError ? (
        <div className="rounded-md bg-[var(--wc-crit-bg)] px-4 py-3 text-sm text-[var(--wc-crit-text)]">
          <p>Impossible de charger les clients.</p>
          <button type="button" className="mt-2 underline" onClick={() => void clients.refetch()}>
            Réessayer
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-md border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
          <p>
            {clients.data?.length === 0
              ? "Aucun client pour ce tenant."
              : "Aucun client ne correspond aux filtres."}
          </p>
          {canWrite && clients.data?.length === 0 ? (
            <button
              type="button"
              className={`${PRIMARY} mt-3`}
              onClick={() => setFormOpen(true)}
            >
              Créer le premier client
            </button>
          ) : null}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="min-w-full text-sm">
            <thead className="bg-[var(--wc-surface-2)] text-left text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Identité</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Zones</th>
                <th className="px-4 py-3">Demandes</th>
                <th className="px-4 py-3">Dernière activité</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  <td className="px-4 py-3">
                    <Link
                      href={`/gestion/clients/${row.id}`}
                      className="font-medium text-accent underline"
                    >
                      {row.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {CLIENT_TYPE_LABELS[row.type as ClientType] ?? row.type}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {row.phone}
                    <br />
                    {row.email ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {(row.zones ?? []).length > 0 ? row.zones.join(", ") : "—"}
                  </td>
                  <td className="px-4 py-3">{row.requestCount ?? 0}</td>
                  <td className="px-4 py-3 text-muted">
                    {row.lastActivityAt
                      ? new Date(row.lastActivityAt).toLocaleDateString("fr-FR")
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        row.active
                          ? "rounded-full bg-[var(--wc-success-bg)] px-2 py-1 text-xs font-medium text-[var(--wc-success-text)]"
                          : "rounded-full bg-[var(--wc-surface-2)] px-2 py-1 text-xs font-medium text-muted"
                      }
                    >
                      {row.active ? "Actif" : "Inactif"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {canWrite ? (
                        <>
                          <button
                            type="button"
                            className={SECONDARY}
                            onClick={() => {
                              setEditing(row);
                              setDraft({
                                type: row.type,
                                name: row.name,
                                phone: row.phone,
                                email: row.email ?? "",
                                notificationPreference: row.notificationPreference,
                                contactName: "",
                                contactRole: "",
                              });
                              setFormOpen(true);
                            }}
                          >
                            Modifier
                          </button>
                          <button
                            type="button"
                            className={row.active ? DANGER : SECONDARY}
                            onClick={() =>
                              updateClient.mutate({
                                id: row.id,
                                type: row.type as ClientType,
                                name: row.name,
                                phone: row.phone,
                                email: row.email ?? "",
                                notificationPreference:
                                  row.notificationPreference as NotificationChannel,
                                active: !row.active,
                              })
                            }
                            disabled={updateClient.isPending}
                          >
                            {row.active ? "Désactiver" : "Réactiver"}
                          </button>
                        </>
                      ) : (
                        <span className="text-xs text-muted">Lecture seule</span>
                      )}
                    </div>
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
