"use client";

import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/trpc/client";

interface ClientRow {
  id: string;
  type: string;
  name: string;
  email: string | null;
  phone: string | null;
  active: boolean;
}

const EMPTY = {
  type: "individual",
  name: "",
  email: "",
  phone: "",
};

const INPUT =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink";
const PRIMARY =
  "rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY =
  "rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-[var(--wc-surface-2)]";
const DANGER =
  "rounded-md border border-[var(--wc-crit)] px-3 py-1.5 text-xs font-medium text-[var(--wc-crit)] hover:bg-[var(--wc-crit-bg)]";

const TYPE_LABELS: Record<string, string> = {
  individual: "Particulier",
  organization: "Organisation",
};

export function ClientsManager({ canWrite }: { canWrite: boolean }) {
  const utils = api.useUtils();
  const clients = api.clients.list.useQuery();
  const [search, setSearch] = useState("");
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

  const filtered = (clients.data ?? []).filter((row) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      row.name.toLowerCase().includes(term) ||
      (row.email ?? "").toLowerCase().includes(term) ||
      (row.phone ?? "").toLowerCase().includes(term)
    );
  });

  const pending = createClient.isPending || updateClient.isPending;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold text-ink">Clients & organisations</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted">
          Particuliers et organisations desservis par le tenant. Les adresses de collecte
          sont créées avec les demandes ; la fiche client reste le point d'entrée.
        </p>
      </header>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <label className="flex w-full max-w-sm flex-col gap-1 text-xs font-medium text-muted">
          Rechercher
          <input
            className={INPUT}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Nom, e-mail ou téléphone…"
          />
        </label>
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
                type: draft.type as "individual" | "organization",
                name: draft.name,
                email: draft.email || "",
                phone: draft.phone || undefined,
                active: editing.active,
              });
            } else {
              createClient.mutate({
                type: draft.type as "individual" | "organization",
                name: draft.name,
                email: draft.email || "",
                phone: draft.phone || undefined,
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
              <option value="individual">Particulier</option>
              <option value="organization">Organisation</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Nom
            <input
              className={INPUT}
              value={draft.name}
              required
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            E-mail
            <input
              className={INPUT}
              type="email"
              value={draft.email}
              onChange={(event) => setDraft({ ...draft, email: event.target.value })}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Téléphone
            <input
              className={INPUT}
              value={draft.phone}
              onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
            />
          </label>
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
              : "Aucun client ne correspond à la recherche."}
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
                <th className="px-4 py-3">Nom</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  <td className="px-4 py-3 font-medium text-ink">{row.name}</td>
                  <td className="px-4 py-3">{TYPE_LABELS[row.type] ?? row.type}</td>
                  <td className="px-4 py-3 text-muted">
                    {row.email ?? "—"}
                    <br />
                    {row.phone ?? ""}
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
                                email: row.email ?? "",
                                phone: row.phone ?? "",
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
                                type: row.type as "individual" | "organization",
                                name: row.name,
                                email: row.email ?? "",
                                phone: row.phone ?? undefined,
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
