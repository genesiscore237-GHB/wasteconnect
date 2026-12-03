"use client";

import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/trpc/client";

type Tab = "categories" | "zones" | "destinations";

type DestinationType = "dropoff" | "recycling" | "treatment" | "other";

const DESTINATION_TYPE_LABELS: Record<DestinationType, string> = {
  dropoff: "Point de dépôt",
  recycling: "Recyclage",
  treatment: "Traitement",
  other: "Autre",
};

interface CategoryRow {
  id: string;
  code: string;
  name: string;
  description: string | null;
  prepInstructions: string | null;
  hazardous: boolean;
  active: boolean;
}

interface ZoneRow {
  id: string;
  code: string;
  name: string;
  active: boolean;
}

interface DestinationRow {
  id: string;
  name: string;
  type: string;
  address: string | null;
  capacityKg: string | null;
  active: boolean;
  categories: Array<{ id: string; name: string; active: boolean }>;
}

const EMPTY_CATEGORY = {
  code: "",
  name: "",
  description: "",
  prepInstructions: "",
  hazardous: false,
};
const EMPTY_ZONE = { code: "", name: "" };
const EMPTY_DESTINATION = {
  name: "",
  type: "dropoff" as DestinationType,
  address: "",
  capacityKg: "",
  categoryIds: [] as string[],
};

const INPUT =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink";
const PRIMARY =
  "rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY =
  "rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-[var(--wc-surface-2)] disabled:cursor-not-allowed disabled:opacity-50";
const DANGER =
  "rounded-md border border-[var(--wc-crit)] px-3 py-1.5 text-xs font-medium text-[var(--wc-crit)] hover:bg-[var(--wc-crit-bg)]";

function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <label className="flex w-full max-w-sm flex-col gap-1 text-xs font-medium text-muted">
      Rechercher
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={INPUT}
      />
    </label>
  );
}

function LoadingRows() {
  return (
    <div className="flex flex-col gap-2" aria-busy="true" aria-label="Chargement">
      {[0, 1, 2].map((row) => (
        <div key={row} className="h-10 animate-pulse rounded-md bg-[var(--wc-surface-2)]" />
      ))}
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-md bg-[var(--wc-crit-bg)] px-4 py-3 text-sm text-[var(--wc-crit-text)]">
      <p>{message}</p>
      <button type="button" onClick={onRetry} className="mt-2 underline">
        Réessayer
      </button>
    </div>
  );
}

function EmptyState({ message, action }: { message: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-line px-4 py-8 text-center text-sm text-muted">
      <p>{message}</p>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function ReferentialsManager({ canWrite }: { canWrite: boolean }) {
  const [tab, setTab] = useState<Tab>("categories");
  const [search, setSearch] = useState("");
  const utils = api.useUtils();

  const categories = api.referentials.categories.list.useQuery();
  const zones = api.referentials.zones.list.useQuery();
  const destinations = api.referentials.destinations.list.useQuery();

  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [categoryDraft, setCategoryDraft] = useState(EMPTY_CATEGORY);
  const [editingCategory, setEditingCategory] = useState<CategoryRow | null>(null);

  const [zoneFormOpen, setZoneFormOpen] = useState(false);
  const [zoneDraft, setZoneDraft] = useState(EMPTY_ZONE);
  const [editingZone, setEditingZone] = useState<ZoneRow | null>(null);

  const [destinationFormOpen, setDestinationFormOpen] = useState(false);
  const [destinationDraft, setDestinationDraft] = useState(EMPTY_DESTINATION);
  const [editingDestination, setEditingDestination] = useState<DestinationRow | null>(null);

  function invalidateAll() {
    void utils.referentials.categories.list.invalidate();
    void utils.referentials.zones.list.invalidate();
    void utils.referentials.destinations.list.invalidate();
  }

  function resetCategoryForm() {
    setEditingCategory(null);
    setCategoryDraft(EMPTY_CATEGORY);
    setCategoryFormOpen(false);
  }
  function resetZoneForm() {
    setEditingZone(null);
    setZoneDraft(EMPTY_ZONE);
    setZoneFormOpen(false);
  }
  function resetDestinationForm() {
    setEditingDestination(null);
    setDestinationDraft(EMPTY_DESTINATION);
    setDestinationFormOpen(false);
  }

  const createCategory = api.referentials.categories.create.useMutation({
    onSuccess: () => {
      toast.success("Catégorie créée");
      invalidateAll();
      resetCategoryForm();
    },
    onError: (error) => toast.error(error.message),
  });
  const updateCategory = api.referentials.categories.update.useMutation({
    onSuccess: () => {
      toast.success("Catégorie mise à jour");
      invalidateAll();
      resetCategoryForm();
    },
    onError: (error) => toast.error(error.message),
  });
  const createZone = api.referentials.zones.create.useMutation({
    onSuccess: () => {
      toast.success("Zone créée");
      invalidateAll();
      resetZoneForm();
    },
    onError: (error) => toast.error(error.message),
  });
  const updateZone = api.referentials.zones.update.useMutation({
    onSuccess: () => {
      toast.success("Zone mise à jour");
      invalidateAll();
      resetZoneForm();
    },
    onError: (error) => toast.error(error.message),
  });
  const createDestination = api.referentials.destinations.create.useMutation({
    onSuccess: () => {
      toast.success("Destination créée");
      invalidateAll();
      resetDestinationForm();
    },
    onError: (error) => toast.error(error.message),
  });
  const updateDestination = api.referentials.destinations.update.useMutation({
    onSuccess: () => {
      toast.success("Destination mise à jour");
      invalidateAll();
      resetDestinationForm();
    },
    onError: (error) => toast.error(error.message),
  });

  const searchLower = search.trim().toLowerCase();

  const filteredCategories = (categories.data ?? []).filter(
    (row) =>
      row.name.toLowerCase().includes(searchLower) ||
      row.code.toLowerCase().includes(searchLower),
  );
  const filteredZones = (zones.data ?? []).filter(
    (row) =>
      row.name.toLowerCase().includes(searchLower) ||
      row.code.toLowerCase().includes(searchLower),
  );
  const filteredDestinations = (destinations.data ?? []).filter(
    (row) =>
      row.name.toLowerCase().includes(searchLower) ||
      (row.address ?? "").toLowerCase().includes(searchLower),
  );

  const categoryPending = createCategory.isPending || updateCategory.isPending;
  const zonePending = createZone.isPending || updateZone.isPending;
  const destinationPending = createDestination.isPending || updateDestination.isPending;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h2 className="text-2xl font-bold text-ink">Référentiels</h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted">
          Catégories de déchets, zones de service et destinations. Les modifications
          sont contrôlées côté serveur, tracées dans le journal d'audit et limitées
          aux rôles autorisés.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Référentiels">
        {(
          [
            ["categories", "Catégories"],
            ["zones", "Zones de service"],
            ["destinations", "Destinations"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => setTab(value)}
            className={
              tab === value
                ? "rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white"
                : "rounded-md border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-[var(--wc-surface-2)]"
            }
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Nom, code ou adresse…"
        />
        {canWrite ? (
          <button
            type="button"
            className={PRIMARY}
            onClick={() => {
              if (tab === "categories") {
                resetCategoryForm();
                setCategoryFormOpen(true);
              } else if (tab === "zones") {
                resetZoneForm();
                setZoneFormOpen(true);
              } else {
                resetDestinationForm();
                setDestinationFormOpen(true);
              }
            }}
          >
            {tab === "categories"
              ? "Nouvelle catégorie"
              : tab === "zones"
                ? "Nouvelle zone"
                : "Nouvelle destination"}
          </button>
        ) : (
          <p className="text-xs text-muted">Lecture seule : rôle non autorisé à modifier.</p>
        )}
      </div>

      {tab === "categories" ? (
        <section className="flex flex-col gap-4">
          {categoryFormOpen && canWrite ? (
            <form
              className="grid gap-3 rounded-xl border border-line bg-surface p-4 md:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (editingCategory) {
                  updateCategory.mutate({
                    id: editingCategory.id,
                    name: categoryDraft.name,
                    description: categoryDraft.description || undefined,
                    prepInstructions: categoryDraft.prepInstructions || undefined,
                    hazardous: categoryDraft.hazardous,
                    active: editingCategory.active,
                  });
                } else {
                  createCategory.mutate({
                    code: categoryDraft.code,
                    name: categoryDraft.name,
                    description: categoryDraft.description || undefined,
                    prepInstructions: categoryDraft.prepInstructions || undefined,
                    hazardous: categoryDraft.hazardous,
                  });
                }
              }}
            >
              <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                Code
                <input
                  className={INPUT}
                  value={categoryDraft.code}
                  disabled={Boolean(editingCategory)}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  title="Minuscules, chiffres et tirets"
                  required
                  onChange={(event) =>
                    setCategoryDraft({ ...categoryDraft, code: event.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                Nom
                <input
                  className={INPUT}
                  value={categoryDraft.name}
                  required
                  onChange={(event) =>
                    setCategoryDraft({ ...categoryDraft, name: event.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
                Description
                <textarea
                  className={INPUT}
                  rows={2}
                  value={categoryDraft.description}
                  onChange={(event) =>
                    setCategoryDraft({ ...categoryDraft, description: event.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
                Consignes de préparation
                <textarea
                  className={INPUT}
                  rows={2}
                  value={categoryDraft.prepInstructions}
                  onChange={(event) =>
                    setCategoryDraft({
                      ...categoryDraft,
                      prepInstructions: event.target.value,
                    })
                  }
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-ink md:col-span-2">
                <input
                  type="checkbox"
                  checked={categoryDraft.hazardous}
                  onChange={(event) =>
                    setCategoryDraft({ ...categoryDraft, hazardous: event.target.checked })
                  }
                />
                Catégorie dangereuse (exclue du pilote par défaut)
              </label>
              <div className="flex gap-2 md:col-span-2">
                <button type="submit" className={PRIMARY} disabled={categoryPending}>
                  {categoryPending ? "Enregistrement…" : "Enregistrer"}
                </button>
                <button type="button" className={SECONDARY} onClick={resetCategoryForm}>
                  Annuler
                </button>
              </div>
            </form>
          ) : null}

          {categories.isLoading ? (
            <LoadingRows />
          ) : categories.isError ? (
            <ErrorState
              message="Impossible de charger les catégories."
              onRetry={() => void categories.refetch()}
            />
          ) : filteredCategories.length === 0 ? (
            <EmptyState
              message={
                categories.data?.length === 0
                  ? "Aucune catégorie pour ce tenant."
                  : "Aucune catégorie ne correspond à la recherche."
              }
              action={
                canWrite && categories.data?.length === 0 ? (
                  <button
                    type="button"
                    className={PRIMARY}
                    onClick={() => setCategoryFormOpen(true)}
                  >
                    Créer la première catégorie
                  </button>
                ) : null
              }
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="min-w-full text-sm">
                <thead className="bg-[var(--wc-surface-2)] text-left text-xs uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Nom</th>
                    <th className="px-4 py-3">Dangereux</th>
                    <th className="px-4 py-3">Statut</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCategories.map((row) => (
                    <tr key={row.id} className="border-t border-line">
                      <td className="px-4 py-3 font-mono text-xs">{row.code}</td>
                      <td className="px-4 py-3 font-medium text-ink">{row.name}</td>
                      <td className="px-4 py-3">{row.hazardous ? "Oui" : "Non"}</td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            row.active
                              ? "rounded-full bg-[var(--wc-success-bg)] px-2 py-1 text-xs font-medium text-[var(--wc-success-text)]"
                              : "rounded-full bg-[var(--wc-surface-2)] px-2 py-1 text-xs font-medium text-muted"
                          }
                        >
                          {row.active ? "Active" : "Archivée"}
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
                                  setEditingCategory(row);
                                  setCategoryDraft({
                                    code: row.code,
                                    name: row.name,
                                    description: row.description ?? "",
                                    prepInstructions: row.prepInstructions ?? "",
                                    hazardous: row.hazardous,
                                  });
                                  setCategoryFormOpen(true);
                                }}
                              >
                                Modifier
                              </button>
                              <button
                                type="button"
                                className={row.active ? DANGER : SECONDARY}
                                onClick={() =>
                                  updateCategory.mutate({
                                    id: row.id,
                                    name: row.name,
                                    description: row.description ?? undefined,
                                    prepInstructions: row.prepInstructions ?? undefined,
                                    hazardous: row.hazardous,
                                    active: !row.active,
                                  })
                                }
                                disabled={updateCategory.isPending}
                              >
                                {row.active ? "Archiver" : "Réactiver"}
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
        </section>
      ) : null}

      {tab === "zones" ? (
        <section className="flex flex-col gap-4">
          {zoneFormOpen && canWrite ? (
            <form
              className="grid gap-3 rounded-xl border border-line bg-surface p-4 md:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                if (editingZone) {
                  updateZone.mutate({
                    id: editingZone.id,
                    name: zoneDraft.name,
                    active: editingZone.active,
                  });
                } else {
                  createZone.mutate({ code: zoneDraft.code, name: zoneDraft.name });
                }
              }}
            >
              <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                Code
                <input
                  className={INPUT}
                  value={zoneDraft.code}
                  disabled={Boolean(editingZone)}
                  pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
                  required
                  onChange={(event) =>
                    setZoneDraft({ ...zoneDraft, code: event.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                Nom
                <input
                  className={INPUT}
                  value={zoneDraft.name}
                  required
                  onChange={(event) =>
                    setZoneDraft({ ...zoneDraft, name: event.target.value })
                  }
                />
              </label>
              <div className="flex gap-2 md:col-span-2">
                <button type="submit" className={PRIMARY} disabled={zonePending}>
                  {zonePending ? "Enregistrement…" : "Enregistrer"}
                </button>
                <button type="button" className={SECONDARY} onClick={resetZoneForm}>
                  Annuler
                </button>
              </div>
            </form>
          ) : null}

          {zones.isLoading ? (
            <LoadingRows />
          ) : zones.isError ? (
            <ErrorState
              message="Impossible de charger les zones."
              onRetry={() => void zones.refetch()}
            />
          ) : filteredZones.length === 0 ? (
            <EmptyState
              message={
                zones.data?.length === 0
                  ? "Aucune zone de service pour ce tenant."
                  : "Aucune zone ne correspond à la recherche."
              }
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="min-w-full text-sm">
                <thead className="bg-[var(--wc-surface-2)] text-left text-xs uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3">Code</th>
                    <th className="px-4 py-3">Nom</th>
                    <th className="px-4 py-3">Statut</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredZones.map((row) => (
                    <tr key={row.id} className="border-t border-line">
                      <td className="px-4 py-3 font-mono text-xs">{row.code}</td>
                      <td className="px-4 py-3 font-medium text-ink">{row.name}</td>
                      <td className="px-4 py-3">{row.active ? "Active" : "Archivée"}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {canWrite ? (
                            <>
                              <button
                                type="button"
                                className={SECONDARY}
                                onClick={() => {
                                  setEditingZone(row);
                                  setZoneDraft({ code: row.code, name: row.name });
                                  setZoneFormOpen(true);
                                }}
                              >
                                Modifier
                              </button>
                              <button
                                type="button"
                                className={row.active ? DANGER : SECONDARY}
                                onClick={() =>
                                  updateZone.mutate({
                                    id: row.id,
                                    name: row.name,
                                    active: !row.active,
                                  })
                                }
                                disabled={updateZone.isPending}
                              >
                                {row.active ? "Archiver" : "Réactiver"}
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
        </section>
      ) : null}

      {tab === "destinations" ? (
        <section className="flex flex-col gap-4">
          {destinationFormOpen && canWrite ? (
            <form
              className="grid gap-3 rounded-xl border border-line bg-surface p-4 md:grid-cols-2"
              onSubmit={(event) => {
                event.preventDefault();
                const capacity = destinationDraft.capacityKg.trim();
                const capacityKg = capacity ? Number(capacity) : undefined;
                if (capacityKg !== undefined && (!Number.isFinite(capacityKg) || capacityKg <= 0)) {
                  toast.error("Capacité invalide : nombre positif attendu");
                  return;
                }
                if (editingDestination) {
                  updateDestination.mutate({
                    id: editingDestination.id,
                    name: destinationDraft.name,
                    type: destinationDraft.type,
                    address: destinationDraft.address || undefined,
                    capacityKg,
                    active: editingDestination.active,
                    categoryIds: destinationDraft.categoryIds,
                  });
                } else {
                  createDestination.mutate({
                    name: destinationDraft.name,
                    type: destinationDraft.type,
                    address: destinationDraft.address || undefined,
                    capacityKg,
                    categoryIds: destinationDraft.categoryIds,
                  });
                }
              }}
            >
              <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                Nom
                <input
                  className={INPUT}
                  value={destinationDraft.name}
                  required
                  onChange={(event) =>
                    setDestinationDraft({ ...destinationDraft, name: event.target.value })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                Type
                <select
                  className={INPUT}
                  value={destinationDraft.type}
                  onChange={(event) =>
                    setDestinationDraft({
                      ...destinationDraft,
                      type: event.target.value as DestinationType,
                    })
                  }
                >
                  {Object.entries(DESTINATION_TYPE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
                Adresse
                <input
                  className={INPUT}
                  value={destinationDraft.address}
                  onChange={(event) =>
                    setDestinationDraft({
                      ...destinationDraft,
                      address: event.target.value,
                    })
                  }
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-muted">
                Capacité (kg)
                <input
                  className={INPUT}
                  inputMode="decimal"
                  value={destinationDraft.capacityKg}
                  onChange={(event) =>
                    setDestinationDraft({
                      ...destinationDraft,
                      capacityKg: event.target.value,
                    })
                  }
                />
              </label>
              <fieldset className="md:col-span-2">
                <legend className="text-xs font-medium text-muted">
                  Catégories acceptées
                </legend>
                {(categories.data ?? []).filter((category) => category.active)
                  .length === 0 ? (
                  <p className="mt-1 text-xs text-muted">
                    Aucune catégorie active. Créez une catégorie avant de
                    configurer la destination.
                  </p>
                ) : (
                  <div className="mt-1 grid gap-2 sm:grid-cols-2">
                    {(categories.data ?? [])
                      .filter((category) => category.active)
                      .map((category) => (
                        <label
                          key={category.id}
                          className="flex min-h-11 items-center gap-2 rounded-md border border-line px-3 text-sm text-ink"
                        >
                          <input
                            type="checkbox"
                            checked={destinationDraft.categoryIds.includes(
                              category.id,
                            )}
                            onChange={(event) =>
                              setDestinationDraft({
                                ...destinationDraft,
                                categoryIds: event.target.checked
                                  ? [
                                      ...destinationDraft.categoryIds,
                                      category.id,
                                    ]
                                  : destinationDraft.categoryIds.filter(
                                      (id) => id !== category.id,
                                    ),
                              })
                            }
                          />
                          {category.name}
                        </label>
                      ))}
                  </div>
                )}
              </fieldset>
              <div className="flex gap-2 md:col-span-2">
                <button type="submit" className={PRIMARY} disabled={destinationPending}>
                  {destinationPending ? "Enregistrement…" : "Enregistrer"}
                </button>
                <button type="button" className={SECONDARY} onClick={resetDestinationForm}>
                  Annuler
                </button>
              </div>
            </form>
          ) : null}

          {destinations.isLoading ? (
            <LoadingRows />
          ) : destinations.isError ? (
            <ErrorState
              message="Impossible de charger les destinations."
              onRetry={() => void destinations.refetch()}
            />
          ) : filteredDestinations.length === 0 ? (
            <EmptyState
              message={
                destinations.data?.length === 0
                  ? "Aucune destination pour ce tenant."
                  : "Aucune destination ne correspond à la recherche."
              }
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-line bg-surface">
              <table className="min-w-full text-sm">
                <thead className="bg-[var(--wc-surface-2)] text-left text-xs uppercase text-muted">
                  <tr>
                    <th className="px-4 py-3">Nom</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Catégories</th>
                    <th className="px-4 py-3">Capacité</th>
                    <th className="px-4 py-3">Statut</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDestinations.map((row) => (
                    <tr key={row.id} className="border-t border-line">
                      <td className="px-4 py-3 font-medium text-ink">{row.name}</td>
                      <td className="px-4 py-3">
                        {DESTINATION_TYPE_LABELS[row.type as DestinationType] ?? row.type}
                      </td>
                      <td className="px-4 py-3">
                        {row.categories.length > 0
                          ? row.categories
                              .map((category) => category.name)
                              .join(", ")
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {row.capacityKg ? `${row.capacityKg} kg` : "—"}
                      </td>
                      <td className="px-4 py-3">{row.active ? "Active" : "Archivée"}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {canWrite ? (
                            <>
                              <button
                                type="button"
                                className={SECONDARY}
                                onClick={() => {
                                  setEditingDestination(row);
                                  setDestinationDraft({
                                    name: row.name,
                                    type: row.type as DestinationType,
                                    address: row.address ?? "",
                                    capacityKg: row.capacityKg ?? "",
                                    categoryIds: row.categories
                                      .filter((category) => category.active)
                                      .map((category) => category.id),
                                  });
                                  setDestinationFormOpen(true);
                                }}
                              >
                                Modifier
                              </button>
                              <button
                                type="button"
                                className={row.active ? DANGER : SECONDARY}
                                onClick={() =>
                                  updateDestination.mutate({
                                    id: row.id,
                                    name: row.name,
                                    type: row.type as DestinationType,
                                    address: row.address ?? undefined,
                                    capacityKg: row.capacityKg
                                      ? Number(row.capacityKg)
                                      : undefined,
                                    active: !row.active,
                                    categoryIds: row.categories.map(
                                      (category) => category.id,
                                    ),
                                  })
                                }
                                disabled={updateDestination.isPending}
                              >
                                {row.active ? "Archiver" : "Réactiver"}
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
        </section>
      ) : null}
    </div>
  );
}
