"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/trpc/client";
import {
  CLIENT_TYPE_LABELS,
  NOTIFICATION_CHANNEL_LABELS,
} from "@/lib/client-labels";
import { REQUEST_STATUS_LABELS, statusTone } from "@/lib/request-labels";

const INPUT =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink";
const PRIMARY =
  "rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60";
const SECONDARY =
  "rounded-md border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-[var(--wc-surface-2)]";
const DANGER =
  "rounded-md border border-[var(--wc-crit)] px-3 py-1.5 text-xs font-medium text-[var(--wc-crit)] hover:bg-[var(--wc-crit-bg)]";

const EMPTY_ADDRESS = {
  zoneId: "",
  city: "",
  district: "",
  description: "",
  landmark: "",
  accessInstructions: "",
  siteContactName: "",
  siteContactPhone: "",
};

const EMPTY_CONTACT = {
  name: "",
  role: "",
  phone: "",
  email: "",
  isPrimary: false,
};

export function ClientDetail({ id, canWrite }: { id: string; canWrite: boolean }) {
  const utils = api.useUtils();
  const detail = api.clients.byId.useQuery(id);
  const zones = api.referentials.zones.list.useQuery();

  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [addressDraft, setAddressDraft] = useState(EMPTY_ADDRESS);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);

  const [contactFormOpen, setContactFormOpen] = useState(false);
  const [contactDraft, setContactDraft] = useState(EMPTY_CONTACT);
  const [portalEmail, setPortalEmail] = useState("");
  const [portalError, setPortalError] = useState<string | null>(null);
  const [unlinkingUserId, setUnlinkingUserId] = useState<string | null>(null);

  function invalidate() {
    void utils.clients.byId.invalidate(id);
    void utils.clients.list.invalidate();
  }

  function resetAddressForm() {
    setEditingAddressId(null);
    setAddressDraft(EMPTY_ADDRESS);
    setAddressFormOpen(false);
  }

  function resetContactForm() {
    setContactDraft(EMPTY_CONTACT);
    setContactFormOpen(false);
  }

  const createAddress = api.clients.addresses.create.useMutation({
    onSuccess: () => {
      toast.success("Lieu de collecte ajouté");
      invalidate();
      resetAddressForm();
    },
    onError: (error) => toast.error(error.message),
  });
  const updateAddress = api.clients.addresses.update.useMutation({
    onSuccess: () => {
      toast.success("Lieu de collecte mis à jour");
      invalidate();
      resetAddressForm();
    },
    onError: (error) => toast.error(error.message),
  });
  const createContact = api.clients.contacts.create.useMutation({
    onSuccess: () => {
      toast.success("Contact ajouté");
      invalidate();
      resetContactForm();
    },
    onError: (error) => toast.error(error.message),
  });
  const updateContact = api.clients.contacts.update.useMutation({
    onSuccess: () => {
      toast.success("Contact mis à jour");
      invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  const linkPortalUser = api.clients.portalUsers.link.useMutation({
    onSuccess: (result) => {
      toast.success(
        result.alreadyLinked
          ? "Cet utilisateur a déjà accès au portail."
          : "Accès portail activé.",
      );
      setPortalEmail("");
      setPortalError(null);
      invalidate();
    },
    onError: (error) => {
      setPortalError(error.message);
      toast.error(error.message);
    },
  });

  const unlinkPortalUser = api.clients.portalUsers.unlink.useMutation({
    onSuccess: () => {
      toast.success("Accès portail désactivé.");
      setUnlinkingUserId(null);
      invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  if (detail.isLoading) {
    return (
      <div className="flex flex-col gap-2" aria-busy="true">
        {[0, 1, 2].map((row) => (
          <div key={row} className="h-16 animate-pulse rounded-md bg-[var(--wc-surface-2)]" />
        ))}
      </div>
    );
  }

  if (detail.isError || !detail.data) {
    return (
      <div className="rounded-md bg-[var(--wc-crit-bg)] px-4 py-3 text-sm text-[var(--wc-crit-text)]">
        <p>Client introuvable ou inaccessible.</p>
        <Link className="mt-2 inline-block underline" href="/gestion/clients">
          Retour à la liste
        </Link>
      </div>
    );
  }

  const client = detail.data;
  const activeZones = (zones.data ?? []).filter((zone) => zone.active);
  const addressPending = createAddress.isPending || updateAddress.isPending;
  const contactPending = createContact.isPending || updateContact.isPending;

  function submitAddress(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      zoneId: addressDraft.zoneId || undefined,
      city: addressDraft.city,
      district: addressDraft.district,
      description: addressDraft.description,
      landmark: addressDraft.landmark || undefined,
      accessInstructions: addressDraft.accessInstructions || undefined,
      siteContactName: addressDraft.siteContactName || undefined,
      siteContactPhone: addressDraft.siteContactPhone || undefined,
    };
    if (editingAddressId) {
      updateAddress.mutate({ id: editingAddressId, ...payload });
    } else {
      createAddress.mutate({ clientId: client.id, ...payload });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link className="text-xs font-medium text-accent underline" href="/gestion/clients">
            ← Clients
          </Link>
          <h2 className="mt-1 text-2xl font-bold text-ink">{client.name}</h2>
        </div>
        <span
          className={
            client.active
              ? "rounded-full bg-[var(--wc-success-bg)] px-3 py-1 text-sm font-medium text-[var(--wc-success-text)]"
              : "rounded-full bg-[var(--wc-surface-2)] px-3 py-1 text-sm font-medium text-muted"
          }
        >
          {client.active ? "Actif" : "Inactif"}
        </span>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Type</p>
          <p className="mt-2 text-lg font-semibold text-ink">
            {CLIENT_TYPE_LABELS[client.type as keyof typeof CLIENT_TYPE_LABELS] ?? client.type}
          </p>
        </article>
        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Contact</p>
          <p className="mt-2 text-sm text-ink">{client.phone}</p>
          <p className="text-sm text-muted">{client.email ?? "Pas d'e-mail"}</p>
        </article>
        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Notifications
          </p>
          <p className="mt-2 text-sm text-ink">
            {NOTIFICATION_CHANNEL_LABELS[
              client.notificationPreference as keyof typeof NOTIFICATION_CHANNEL_LABELS
            ] ?? client.notificationPreference}
          </p>
          <p className="text-sm text-muted">
            {client.requests.length} demande(s) · {client.addresses.length} lieu(x)
          </p>
        </article>
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-ink">Lieux de collecte</h3>
            <p className="text-sm text-muted">
              Adresses enregistrées, zones et instructions d'accès.
            </p>
          </div>
          {canWrite ? (
            <button
              type="button"
              className={PRIMARY}
              onClick={() => {
                resetAddressForm();
                setAddressFormOpen(true);
              }}
            >
              Ajouter un lieu
            </button>
          ) : null}
        </div>

        {addressFormOpen && canWrite ? (
          <form
            onSubmit={submitAddress}
            className="mt-4 grid gap-3 border-t border-line pt-4 md:grid-cols-2"
          >
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Zone de service
              <select
                className={INPUT}
                value={addressDraft.zoneId}
                onChange={(event) =>
                  setAddressDraft({ ...addressDraft, zoneId: event.target.value })
                }
              >
                <option value="">Non précisée</option>
                {activeZones.map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Ville
              <input
                className={INPUT}
                required
                value={addressDraft.city}
                onChange={(event) => setAddressDraft({ ...addressDraft, city: event.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Quartier
              <input
                className={INPUT}
                required
                value={addressDraft.district}
                onChange={(event) =>
                  setAddressDraft({ ...addressDraft, district: event.target.value })
                }
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Repère
              <input
                className={INPUT}
                value={addressDraft.landmark}
                onChange={(event) =>
                  setAddressDraft({ ...addressDraft, landmark: event.target.value })
                }
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
              Description du lieu
              <textarea
                className={INPUT}
                rows={2}
                required
                value={addressDraft.description}
                onChange={(event) =>
                  setAddressDraft({ ...addressDraft, description: event.target.value })
                }
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
              Instructions d'accès
              <textarea
                className={INPUT}
                rows={2}
                value={addressDraft.accessInstructions}
                onChange={(event) =>
                  setAddressDraft({ ...addressDraft, accessInstructions: event.target.value })
                }
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Contact sur place
              <input
                className={INPUT}
                value={addressDraft.siteContactName}
                onChange={(event) =>
                  setAddressDraft({ ...addressDraft, siteContactName: event.target.value })
                }
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Téléphone sur place
              <input
                className={INPUT}
                value={addressDraft.siteContactPhone}
                onChange={(event) =>
                  setAddressDraft({ ...addressDraft, siteContactPhone: event.target.value })
                }
              />
            </label>
            <div className="flex gap-2 md:col-span-2">
              <button type="submit" className={PRIMARY} disabled={addressPending}>
                {addressPending ? "Enregistrement…" : "Enregistrer"}
              </button>
              <button type="button" className={SECONDARY} onClick={resetAddressForm}>
                Annuler
              </button>
            </div>
          </form>
        ) : null}

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {client.addresses.length === 0 ? (
            <p className="text-sm text-muted">Aucun lieu de collecte enregistré.</p>
          ) : (
            client.addresses.map((address) => (
              <article key={address.id} className="rounded-lg border border-line p-4">
                <p className="text-sm font-semibold text-ink">
                  {address.district}, {address.city}
                </p>
                <p className="text-xs text-muted">{address.zoneName ?? "Zone non précisée"}</p>
                <p className="mt-2 text-sm text-ink">{address.description}</p>
                {address.landmark ? (
                  <p className="text-xs text-muted">Repère : {address.landmark}</p>
                ) : null}
                {address.accessInstructions ? (
                  <p className="text-xs text-muted">Accès : {address.accessInstructions}</p>
                ) : null}
                {address.siteContactName || address.siteContactPhone ? (
                  <p className="text-xs text-muted">
                    Sur place : {address.siteContactName ?? ""} {address.siteContactPhone ?? ""}
                  </p>
                ) : null}
                {canWrite ? (
                  <button
                    type="button"
                    className={`${SECONDARY} mt-3`}
                    onClick={() => {
                      setEditingAddressId(address.id);
                      setAddressDraft({
                        zoneId: address.zoneId ?? "",
                        city: address.city,
                        district: address.district,
                        description: address.description,
                        landmark: address.landmark ?? "",
                        accessInstructions: address.accessInstructions ?? "",
                        siteContactName: address.siteContactName ?? "",
                        siteContactPhone: address.siteContactPhone ?? "",
                      });
                      setAddressFormOpen(true);
                    }}
                  >
                    Modifier
                  </button>
                ) : null}
              </article>
            ))
          )}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-ink">Contacts</h3>
            <p className="text-sm text-muted">
              Contacts du client, avec contact principal pour les organisations.
            </p>
          </div>
          {canWrite ? (
            <button
              type="button"
              className={PRIMARY}
              onClick={() => {
                resetContactForm();
                setContactFormOpen(true);
              }}
            >
              Ajouter un contact
            </button>
          ) : null}
        </div>

        {contactFormOpen && canWrite ? (
          <form
            className="mt-4 grid gap-3 border-t border-line pt-4 md:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault();
              createContact.mutate({
                clientId: client.id,
                name: contactDraft.name,
                role: contactDraft.role || undefined,
                phone: contactDraft.phone || undefined,
                email: contactDraft.email || "",
                isPrimary: contactDraft.isPrimary,
              });
            }}
          >
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Nom
              <input
                className={INPUT}
                required
                value={contactDraft.name}
                onChange={(event) => setContactDraft({ ...contactDraft, name: event.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Fonction
              <input
                className={INPUT}
                value={contactDraft.role}
                onChange={(event) => setContactDraft({ ...contactDraft, role: event.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              Téléphone
              <input
                className={INPUT}
                value={contactDraft.phone}
                onChange={(event) => setContactDraft({ ...contactDraft, phone: event.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-muted">
              E-mail
              <input
                className={INPUT}
                type="email"
                value={contactDraft.email}
                onChange={(event) => setContactDraft({ ...contactDraft, email: event.target.value })}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-ink md:col-span-2">
              <input
                type="checkbox"
                checked={contactDraft.isPrimary}
                onChange={(event) =>
                  setContactDraft({ ...contactDraft, isPrimary: event.target.checked })
                }
              />
              Contact principal
            </label>
            <div className="flex gap-2 md:col-span-2">
              <button type="submit" className={PRIMARY} disabled={contactPending}>
                {contactPending ? "Enregistrement…" : "Enregistrer"}
              </button>
              <button type="button" className={SECONDARY} onClick={resetContactForm}>
                Annuler
              </button>
            </div>
          </form>
        ) : null}

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {client.contacts.length === 0 ? (
            <p className="text-sm text-muted">Aucun contact enregistré.</p>
          ) : (
            client.contacts.map((contact) => (
              <article key={contact.id} className="rounded-lg border border-line p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-semibold text-ink">{contact.name}</p>
                  {contact.isPrimary ? (
                    <span className="rounded-full bg-[var(--wc-accent-2)] px-2 py-0.5 text-xs font-medium text-accent">
                      Principal
                    </span>
                  ) : null}
                  {!contact.active ? (
                    <span className="rounded-full bg-[var(--wc-surface-2)] px-2 py-0.5 text-xs text-muted">
                      Inactif
                    </span>
                  ) : null}
                </div>
                <p className="text-xs text-muted">{contact.role ?? "—"}</p>
                <p className="mt-1 text-sm text-ink">
                  {contact.phone ?? "—"} · {contact.email ?? "—"}
                </p>
                {canWrite ? (
                  <button
                    type="button"
                    className={`${contact.active ? DANGER : SECONDARY} mt-3`}
                    disabled={updateContact.isPending}
                    onClick={() =>
                      updateContact.mutate({
                        id: contact.id,
                        name: contact.name,
                        role: contact.role ?? undefined,
                        phone: contact.phone ?? undefined,
                        email: contact.email ?? "",
                        isPrimary: contact.isPrimary,
                        active: !contact.active,
                      })
                    }
                  >
                    {contact.active ? "Désactiver" : "Réactiver"}
                  </button>
                ) : null}
              </article>
            ))
          )}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-ink">Accès portail client</h3>
            <p className="mt-1 text-sm text-muted">
              Utilisateurs autorisés à se connecter à `/espace-client`.
              Mono-client : un utilisateur ne peut être lié qu’à un seul client.
            </p>
          </div>
        </div>

        {client.portalUsers.length === 0 ? (
          <p className="mt-3 text-sm text-muted">
            Aucun accès portail activé pour ce client.
          </p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {client.portalUsers.map((portalUser) => (
              <li
                key={portalUser.userId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line p-3"
              >
                <div>
                  <p className="text-sm font-medium text-ink">
                    {portalUser.name}
                  </p>
                  <p className="text-xs text-muted">{portalUser.email}</p>
                  {!portalUser.active ? (
                    <p className="mt-1 text-xs font-medium text-[var(--wc-crit-text)]">
                      Utilisateur inactif
                    </p>
                  ) : null}
                </div>
                {canWrite ? (
                  unlinkingUserId === portalUser.userId ? (
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={DANGER}
                        disabled={unlinkPortalUser.isPending}
                        onClick={() =>
                          unlinkPortalUser.mutate({
                            clientId: client.id,
                            userId: portalUser.userId,
                          })
                        }
                      >
                        Confirmer la désactivation
                      </button>
                      <button
                        type="button"
                        className={SECONDARY}
                        onClick={() => setUnlinkingUserId(null)}
                      >
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={DANGER}
                      onClick={() => setUnlinkingUserId(portalUser.userId)}
                    >
                      Désactiver l’accès
                    </button>
                  )
                ) : null}
              </li>
            ))}
          </ul>
        )}

        {canWrite ? (
          <form
            className="mt-4 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-end"
            onSubmit={(event) => {
              event.preventDefault();
              setPortalError(null);
              if (!portalEmail.trim()) {
                setPortalError("E-mail requis.");
                return;
              }
              linkPortalUser.mutate({
                clientId: client.id,
                email: portalEmail,
              });
            }}
          >
            <label className="flex flex-1 flex-col gap-1 text-xs font-medium text-muted">
              E-mail de l’utilisateur existant
              <input
                type="email"
                value={portalEmail}
                onChange={(event) => setPortalEmail(event.target.value)}
                className={INPUT}
                autoComplete="email"
              />
            </label>
            <button
              type="submit"
              className={PRIMARY}
              disabled={linkPortalUser.isPending}
            >
              {linkPortalUser.isPending ? "Activation…" : "Activer l’accès"}
            </button>
          </form>
        ) : null}

        {portalError ? (
          <p role="alert" className="mt-2 text-sm text-[var(--wc-crit-text)]">
            {portalError}
          </p>
        ) : null}
        <p className="mt-3 text-xs text-muted">
          L’utilisateur doit déjà exister dans le tenant. L’auto-inscription
          publique n’est pas activée.
        </p>
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <h3 className="text-lg font-semibold text-ink">Historique des demandes</h3>
        {client.requests.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Aucune demande pour ce client.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-[var(--wc-surface-2)] text-left text-xs uppercase text-muted">
                <tr>
                  <th className="px-3 py-2">Référence</th>
                  <th className="px-3 py-2">Statut</th>
                  <th className="px-3 py-2">Créneau</th>
                  <th className="px-3 py-2">Créée le</th>
                  <th className="px-3 py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {client.requests.map((request) => (
                  <tr key={request.id} className="border-t border-line">
                    <td className="px-3 py-2 font-mono text-xs">{request.reference}</td>
                    <td className="px-3 py-2">
                      <span className={`rounded-full px-2 py-1 text-xs font-medium ${statusTone(request.status)}`}>
                        {REQUEST_STATUS_LABELS[request.status] ?? request.status}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      {request.slotDate ?? "—"} {request.slotWindow ?? ""}
                    </td>
                    <td className="px-3 py-2 text-muted">
                      {new Date(request.createdAt).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-3 py-2">
                      <Link
                        href={`/gestion/demandes/${request.id}`}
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
        <p className="mt-3 text-xs text-muted">
          Paiements et réclamations seront affichés ici lorsque les modules correspondants
          seront livrés (P1f/P1g).
        </p>
      </section>
    </div>
  );
}
