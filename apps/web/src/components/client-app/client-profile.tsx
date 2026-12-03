"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { NotificationChannel } from "@wasteconnect/contracts";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import {
  ErrorState,
  LoadingState,
} from "@/components/client-app/client-ui";

const c = fr.clientApp;

const EMPTY = {
  id: undefined as string | undefined,
  zoneId: "",
  city: "",
  district: "",
  description: "",
  landmark: "",
  accessInstructions: "",
  siteContactName: "",
  siteContactPhone: "",
};

export function ClientProfile() {
  const me = api.clientApp.me.useQuery();
  const addresses = api.clientApp.addresses.list.useQuery();
  const referentials = api.clientApp.referentials.useQuery();
  const utils = api.useUtils();

  const [form, setForm] = useState(EMPTY);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileForm, setProfileForm] = useState<{
    phone: string;
    email: string;
    notificationPreference: NotificationChannel;
  }>({ phone: "", email: "", notificationPreference: "email" });

  const updateProfile = api.clientApp.profile.update.useMutation({
    onSuccess: () => {
      toast.success(c.profile.profileSaved);
      setProfileOpen(false);
      setProfileError(null);
      void utils.clientApp.me.invalidate();
    },
    onError: (mutationError) => {
      setProfileError(mutationError.message || c.profile.profileError);
      toast.error(mutationError.message || c.profile.profileError);
    },
  });

  const save = api.clientApp.addresses.upsert.useMutation({
    onSuccess: () => {
      toast.success(c.profile.addressSaved);
      setOpen(false);
      setForm(EMPTY);
      setError(null);
      void utils.clientApp.addresses.list.invalidate();
    },
    onError: (mutationError) => {
      setError(mutationError.message || c.profile.addressError);
      toast.error(mutationError.message || c.profile.addressError);
    },
  });

  const preference = useMemo(() => {
    const value = me.data?.client.notificationPreference;
    if (!value) return c.profile.preferenceNone;
    return (
      (c.profile as Record<string, string>)[
        value === "email"
          ? "preferenceEmail"
          : value === "sms"
            ? "preferenceSms"
            : "preferenceWhatsapp"
      ] ?? value
    );
  }, [me.data?.client.notificationPreference]);

  function editAddress(address: (typeof EMPTY & { id?: string }) | null) {
    setOpen(true);
    setError(null);
    if (!address) {
      setForm(EMPTY);
      return;
    }
    setForm({
      id: address.id,
      zoneId: address.zoneId ?? "",
      city: address.city,
      district: address.district,
      description: address.description,
      landmark: address.landmark ?? "",
      accessInstructions: address.accessInstructions ?? "",
      siteContactName: address.siteContactName ?? "",
      siteContactPhone: address.siteContactPhone ?? "",
    });
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (
      !form.city.trim() ||
      !form.district.trim() ||
      form.description.trim().length < 5
    ) {
      setError(c.newRequest.addressRequired);
      return;
    }
    save.mutate({
      id: form.id,
      zoneId: form.zoneId || undefined,
      city: form.city,
      district: form.district,
      description: form.description,
      landmark: form.landmark || undefined,
      accessInstructions: form.accessInstructions || undefined,
      siteContactName: form.siteContactName || undefined,
      siteContactPhone: form.siteContactPhone || undefined,
    });
  }

  if (me.isLoading) return <LoadingState />;
  if (me.error) {
    return (
      <div className="px-4 py-6">
        <ErrorState message={me.error.message} onRetry={() => void me.refetch()} />
      </div>
    );
  }
  if (!me.data) return null;

  const client = me.data.client;

  return (
    <div className="px-4 pb-6 pt-5">
      <h1 className="text-2xl font-bold tracking-tight text-ink">{c.profile.title}</h1>
      <p className="mt-1 text-sm text-muted">{c.profile.subtitle}</p>

      <section className="mt-5 rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-base font-bold text-ink">{c.profile.clientTitle}</h2>
        <dl className="mt-3 grid gap-2 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{c.profile.name}</dt>
            <dd className="text-right font-medium text-ink">{client.name}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{c.profile.type}</dt>
            <dd className="text-right font-medium text-ink">
              {(c.clientType as Record<string, string>)[client.type] ?? client.type}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{c.profile.phone}</dt>
            <dd className="text-right font-medium text-ink">{client.phone}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{c.profile.email}</dt>
            <dd className="text-right font-medium text-ink">{client.email || "—"}</dd>
          </div>
        </dl>

        {!profileOpen ? (
          <Button
            size="md"
            variant="secondary"
            className="mt-4 w-full"
            onClick={() => {
              setProfileForm({
                phone: client.phone,
                email: client.email ?? "",
                notificationPreference:
                  (client.notificationPreference as NotificationChannel) ??
                  "email",
              });
              setProfileError(null);
              setProfileOpen(true);
            }}
          >
            {c.profile.editProfile}
          </Button>
        ) : (
          <form
            className="mt-4 grid gap-3 rounded-xl border border-line p-3"
            onSubmit={(event) => {
              event.preventDefault();
              setProfileError(null);
              if (profileForm.phone.trim().length < 6) {
                setProfileError(c.newRequest.requiredError);
                return;
              }
              updateProfile.mutate({
                phone: profileForm.phone,
                email: profileForm.email,
                notificationPreference: profileForm.notificationPreference,
              });
            }}
          >
            <p className="text-xs leading-relaxed text-muted">
              {c.profile.profileHint}
            </p>
            <Field label={c.profile.phone} htmlFor="profile-phone">
              <input
                id="profile-phone"
                value={profileForm.phone}
                onChange={(event) =>
                  setProfileForm((value) => ({
                    ...value,
                    phone: event.target.value,
                  }))
                }
                className={inputClass}
                inputMode="tel"
                autoComplete="tel"
              />
            </Field>
            <Field label={c.profile.email} htmlFor="profile-email">
              <input
                id="profile-email"
                type="email"
                value={profileForm.email}
                onChange={(event) =>
                  setProfileForm((value) => ({
                    ...value,
                    email: event.target.value,
                  }))
                }
                className={inputClass}
                autoComplete="email"
              />
            </Field>
            <Field
              label={c.profile.preference}
              htmlFor="profile-preference"
            >
              <select
                id="profile-preference"
                value={profileForm.notificationPreference}
                onChange={(event) =>
                  setProfileForm((value) => ({
                    ...value,
                    notificationPreference: event.target
                      .value as NotificationChannel,
                  }))
                }
                className={inputClass}
              >
                <option value="email">{c.profile.preferenceEmail}</option>
                <option value="sms">{c.profile.preferenceSms}</option>
                <option value="whatsapp">{c.profile.preferenceWhatsapp}</option>
                <option value="none">{c.profile.preferenceNoChannel}</option>
              </select>
            </Field>
            {profileError ? (
              <p
                role="alert"
                className="text-sm font-medium text-[var(--wc-crit-text)]"
              >
                {profileError}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="md" disabled={updateProfile.isPending}>
                {updateProfile.isPending
                  ? c.common.saving
                  : c.profile.saveProfile}
              </Button>
              <Button
                type="button"
                size="md"
                variant="secondary"
                onClick={() => setProfileOpen(false)}
                disabled={updateProfile.isPending}
              >
                {c.profile.cancelEdit}
              </Button>
            </div>
          </form>
        )}
      </section>

      <section className="mt-4 rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-base font-bold text-ink">
          {c.profile.preferencesTitle}
        </h2>
        <div className="mt-3 flex items-center justify-between gap-3 text-sm">
          <span className="text-muted">{c.profile.preference}</span>
          <Badge tone="accent">{preference}</Badge>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          {c.profile.preferenceHint}
        </p>
      </section>

      <section className="mt-4 rounded-2xl border border-line bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-ink">
            {c.profile.addressesTitle}
          </h2>
          <Button size="md" variant="secondary" onClick={() => editAddress(null)}>
            {c.profile.addAddress}
          </Button>
        </div>

        {addresses.isLoading ? (
          <LoadingState />
        ) : addresses.error ? (
          <ErrorState
            message={addresses.error.message}
            onRetry={() => void addresses.refetch()}
          />
        ) : (addresses.data ?? []).length === 0 ? (
          <p className="mt-3 text-sm text-muted">{c.profile.addressEmpty}</p>
        ) : (
          <ul className="mt-3 grid gap-2">
            {(addresses.data ?? []).map((address) => (
              <li
                key={address.id}
                className="rounded-xl border border-line bg-surface-2 p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {address.description}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {address.district}, {address.city}
                    </p>
                    {address.landmark ? (
                      <p className="mt-1 text-xs text-muted">{address.landmark}</p>
                    ) : null}
                  </div>
                  <Button
                    size="md"
                    variant="ghost"
                    onClick={() =>
                      editAddress({
                        id: address.id,
                        zoneId: address.zoneId ?? "",
                        city: address.city,
                        district: address.district,
                        description: address.description,
                        landmark: address.landmark ?? "",
                        accessInstructions: address.accessInstructions ?? "",
                        siteContactName: address.siteContactName ?? "",
                        siteContactPhone: address.siteContactPhone ?? "",
                      })
                    }
                  >
                    {c.profile.editAddress}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {open ? (
          <form
            onSubmit={submit}
            className="mt-4 grid gap-3 rounded-xl border border-line p-3"
          >
            <Field label={c.profile.zone} htmlFor="profile-zone">
              <select
                id="profile-zone"
                value={form.zoneId}
                onChange={(event) =>
                  setForm((value) => ({ ...value, zoneId: event.target.value }))
                }
                className={inputClass}
              >
                <option value="">—</option>
                {(referentials.data?.zones ?? []).map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={c.profile.city} htmlFor="profile-city">
              <input
                id="profile-city"
                value={form.city}
                onChange={(event) =>
                  setForm((value) => ({ ...value, city: event.target.value }))
                }
                className={inputClass}
              />
            </Field>
            <Field label={c.profile.district} htmlFor="profile-district">
              <input
                id="profile-district"
                value={form.district}
                onChange={(event) =>
                  setForm((value) => ({ ...value, district: event.target.value }))
                }
                className={inputClass}
              />
            </Field>
            <Field label={c.profile.description} htmlFor="profile-description">
              <textarea
                id="profile-description"
                value={form.description}
                onChange={(event) =>
                  setForm((value) => ({
                    ...value,
                    description: event.target.value,
                  }))
                }
                className={`${inputClass} min-h-20`}
              />
            </Field>
            <Field
              label={`${c.profile.landmark} (${c.common.optional})`}
              htmlFor="profile-landmark"
            >
              <input
                id="profile-landmark"
                value={form.landmark}
                onChange={(event) =>
                  setForm((value) => ({ ...value, landmark: event.target.value }))
                }
                className={inputClass}
              />
            </Field>
            <Field
              label={`${c.profile.access} (${c.common.optional})`}
              htmlFor="profile-access"
            >
              <textarea
                id="profile-access"
                value={form.accessInstructions}
                onChange={(event) =>
                  setForm((value) => ({
                    ...value,
                    accessInstructions: event.target.value,
                  }))
                }
                className={`${inputClass} min-h-20`}
              />
            </Field>
            <Field
              label={`${c.profile.siteContactName} (${c.common.optional})`}
              htmlFor="profile-contact-name"
            >
              <input
                id="profile-contact-name"
                value={form.siteContactName}
                onChange={(event) =>
                  setForm((value) => ({
                    ...value,
                    siteContactName: event.target.value,
                  }))
                }
                className={inputClass}
              />
            </Field>
            <Field
              label={`${c.profile.siteContactPhone} (${c.common.optional})`}
              htmlFor="profile-contact-phone"
            >
              <input
                id="profile-contact-phone"
                value={form.siteContactPhone}
                onChange={(event) =>
                  setForm((value) => ({
                    ...value,
                    siteContactPhone: event.target.value,
                  }))
                }
                className={inputClass}
                inputMode="tel"
              />
            </Field>
            {error ? (
              <p role="alert" className="text-sm font-medium text-[var(--wc-crit-text)]">
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="md" disabled={save.isPending}>
                {save.isPending ? c.common.sending : c.profile.saveAddress}
              </Button>
              <Button
                type="button"
                size="md"
                variant="secondary"
                onClick={() => {
                  setOpen(false);
                  setForm(EMPTY);
                  setError(null);
                }}
                disabled={save.isPending}
              >
                {c.profile.cancelEdit}
              </Button>
            </div>
          </form>
        ) : null}
      </section>

      <section className="mt-4 rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-base font-bold text-ink">{c.profile.legalTitle}</h2>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          {c.profile.legalText}
        </p>
      </section>

      <Link
        href="/espace-client/aide"
        className="mt-4 flex min-h-11 items-center justify-center rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink"
      >
        {c.profile.assistance}
      </Link>
    </div>
  );
}
