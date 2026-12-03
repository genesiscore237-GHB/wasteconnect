"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { fr } from "@wasteconnect/i18n";
import type { QuantityUnit } from "@wasteconnect/contracts";
import { api } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Field, inputClass } from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import { Icon } from "@/components/icons";
import {
  ErrorState,
  LoadingState,
  formatDate,
  unitLabel,
} from "@/components/client-app/client-ui";

const c = fr.clientApp;
const UNITS = Object.entries(c.unit) as Array<[QuantityUnit, string]>;

type Created = { id: string; reference: string };

export function NewRequestForm() {
  const referentials = api.clientApp.referentials.useQuery();
  const addresses = api.clientApp.addresses.list.useQuery();
  const utils = api.useUtils();

  const [step, setStep] = useState(1);
  const [stepError, setStepError] = useState<string | null>(null);
  const [created, setCreated] = useState<Created | null>(null);

  const [addressMode, setAddressMode] = useState<"new" | "existing">("new");
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [description, setDescription] = useState("");
  const [landmark, setLandmark] = useState("");
  const [accessInstructions, setAccessInstructions] = useState("");
  const [siteContactName, setSiteContactName] = useState("");
  const [siteContactPhone, setSiteContactPhone] = useState("");

  const [categories, setCategories] = useState<string[]>([]);
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState<QuantityUnit>("kg");
  const [comment, setComment] = useState("");

  const [slotDate, setSlotDate] = useState("");
  const [slotWindow, setSlotWindow] = useState("");

  const createRequest = api.clientApp.requests.create.useMutation({
    onSuccess: (result) => {
      setCreated(result);
      toast.success(c.newRequest.successTitle);
      void utils.clientApp.requests.listMine.invalidate();
      void utils.clientApp.requests.current.invalidate();
      void utils.clientApp.addresses.list.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || c.newRequest.submitError);
    },
  });

  const selectedAddress = useMemo(
    () =>
      (addresses.data ?? []).find((address) => address.id === selectedAddressId) ??
      null,
    [addresses.data, selectedAddressId],
  );

  const selectedCategories = useMemo(
    () =>
      (referentials.data?.categories ?? []).filter((category) =>
        categories.includes(category.id),
      ),
    [categories, referentials.data?.categories],
  );

  function selectExistingAddress(id: string) {
    setSelectedAddressId(id);
    const address = (addresses.data ?? []).find((item) => item.id === id);
    if (!address) return;
    setZoneId(address.zoneId ?? "");
    setCity(address.city);
    setDistrict(address.district);
    setDescription(address.description);
    setLandmark(address.landmark ?? "");
    setAccessInstructions(address.accessInstructions ?? "");
    setSiteContactName(address.siteContactName ?? "");
    setSiteContactPhone(address.siteContactPhone ?? "");
  }

  function validateStep(current: number): string | null {
    if (current === 1) {
      if (!city.trim() || !district.trim() || description.trim().length < 5) {
        return c.newRequest.addressRequired;
      }
      if (addressMode === "existing" && !selectedAddressId) {
        return c.newRequest.addressRequired;
      }
      return null;
    }
    if (current === 2) {
      if (categories.length === 0) return c.newRequest.categoriesError;
      const value = Number(quantity.replace(",", "."));
      if (!Number.isFinite(value) || value <= 0) {
        return c.newRequest.requiredError;
      }
      return null;
    }
    if (current === 3) {
      if (!slotDate || !slotWindow.trim()) return c.newRequest.requiredError;
      return null;
    }
    return null;
  }

  function next() {
    const error = validateStep(step);
    if (error) {
      setStepError(error);
      return;
    }
    setStepError(null);
    setStep((value) => Math.min(5, value + 1));
  }

  function previous() {
    setStepError(null);
    setStep((value) => Math.max(1, value - 1));
  }

  function submit() {
    const error = validateStep(1) ?? validateStep(2) ?? validateStep(3);
    if (error) {
      setStepError(error);
      return;
    }
    const value = Number(quantity.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) {
      setStepError(c.newRequest.requiredError);
      return;
    }

    setStepError(null);
    createRequest.mutate({
      addressId:
        addressMode === "existing" && selectedAddressId
          ? selectedAddressId
          : undefined,
      categories,
      estimatedQuantity: { value, unit },
      address: {
        zoneId: zoneId || undefined,
        city,
        district,
        description,
        landmark: landmark || undefined,
        accessInstructions: accessInstructions || undefined,
        siteContactName: siteContactName || undefined,
        siteContactPhone: siteContactPhone || undefined,
      },
      slotDate,
      slotWindow,
      comment: comment || undefined,
    });
  }

  if (created) {
    return (
      <div className="px-4 pb-6 pt-5">
        <div className="rounded-2xl border border-[var(--wc-success-text)] bg-[var(--wc-success-bg)] p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-[var(--wc-success-text)]">
            <Icon name="check" className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-ink">
            {c.newRequest.successTitle}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink">
            {c.newRequest.successText}
          </p>
          <p className="mt-4 text-xs font-medium uppercase tracking-wide text-muted">
            {c.newRequest.reference}
          </p>
          <p className="mt-1 text-2xl font-bold tracking-wide text-ink">
            {created.reference}
          </p>
        </div>
        <div className="mt-5 grid gap-2">
          <Link
            href={`/espace-client/demandes/${created.id}`}
            className="flex min-h-11 items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-[var(--wc-accent-ink)]"
          >
            {c.newRequest.track}
          </Link>
          <Link
            href="/espace-client/demandes/nouvelle"
            className="flex min-h-11 items-center justify-center rounded-full border border-line bg-surface px-5 text-sm font-semibold text-ink"
          >
            {c.newRequest.another}
          </Link>
        </div>
      </div>
    );
  }

  if (referentials.isLoading || addresses.isLoading) return <LoadingState />;
  if (referentials.error) {
    return (
      <div className="px-4 py-6">
        <ErrorState
          message={referentials.error.message}
          onRetry={() => void referentials.refetch()}
        />
      </div>
    );
  }
  if (addresses.error) {
    return (
      <div className="px-4 py-6">
        <ErrorState
          message={addresses.error.message}
          onRetry={() => void addresses.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="px-4 pb-6 pt-5">
      <h1 className="text-2xl font-bold tracking-tight text-ink">
        {c.newRequest.title}
      </h1>
      <p className="mt-1 text-sm text-muted">{c.newRequest.subtitle}</p>

      <div className="mt-4">
        <Progress value={step} max={5} label={`${c.common.step} ${step} ${c.common.of} 5`} />
        <ol className="mt-3 grid grid-cols-5 gap-1" aria-label={c.newRequest.subtitle}>
          {c.newRequest.steps.map((label, index) => {
            const number = index + 1;
            const active = number === step;
            const done = number < step;
            return (
              <li
                key={label}
                aria-current={active ? "step" : undefined}
                className={`text-center text-2xs font-medium ${
                  active ? "text-accent" : done ? "text-ink" : "text-muted"
                }`}
              >
                <span
                  className={`mx-auto mb-1 flex h-6 w-6 items-center justify-center rounded-full text-2xs ${
                    active
                      ? "bg-accent text-[var(--wc-accent-ink)]"
                      : done
                        ? "bg-[var(--wc-success-bg)] text-[var(--wc-success-text)]"
                        : "bg-[var(--wc-surface-2)] text-muted"
                  }`}
                >
                  {number}
                </span>
                {label}
              </li>
            );
          })}
        </ol>
      </div>

      {stepError ? (
        <p
          role="alert"
          className="mt-4 rounded-md bg-[var(--wc-crit-bg)] px-3 py-2 text-sm font-medium text-[var(--wc-crit-text)]"
        >
          {stepError}
        </p>
      ) : null}

      {step === 1 ? (
        <section className="mt-6">
          <h2 className="text-lg font-bold text-ink">{c.newRequest.addressTitle}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {c.newRequest.addressHint}
          </p>

          {(addresses.data ?? []).length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setAddressMode("new")}
                className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
                  addressMode === "new"
                    ? "border-accent bg-[var(--wc-accent-2)] text-accent"
                    : "border-line bg-surface text-ink"
                }`}
              >
                {c.newRequest.newAddress}
              </button>
              <button
                type="button"
                onClick={() => setAddressMode("existing")}
                className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
                  addressMode === "existing"
                    ? "border-accent bg-[var(--wc-accent-2)] text-accent"
                    : "border-line bg-surface text-ink"
                }`}
              >
                {c.newRequest.existingAddress}
              </button>
            </div>
          ) : null}

          {addressMode === "existing" ? (
            <div className="mt-4 grid gap-3">
              <Field label={c.newRequest.existingAddress} htmlFor="existing-address">
                <select
                  id="existing-address"
                  value={selectedAddressId}
                  onChange={(event) => selectExistingAddress(event.target.value)}
                  className={inputClass}
                >
                  <option value="">—</option>
                  {(addresses.data ?? []).map((address) => (
                    <option key={address.id} value={address.id}>
                      {address.description} — {address.district}, {address.city}
                    </option>
                  ))}
                </select>
              </Field>
              {selectedAddress ? (
                <div className="rounded-xl border border-line bg-surface-2 p-4 text-sm text-ink">
                  <p className="font-semibold">{selectedAddress.description}</p>
                  <p className="mt-1 text-muted">
                    {selectedAddress.district}, {selectedAddress.city}
                  </p>
                  {selectedAddress.landmark ? (
                    <p className="mt-1 text-muted">{selectedAddress.landmark}</p>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="mt-4 grid gap-4">
              <Field label={c.newRequest.zone} htmlFor="zone">
                <select
                  id="zone"
                  value={zoneId}
                  onChange={(event) => setZoneId(event.target.value)}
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
              <Field label={c.newRequest.city} htmlFor="city">
                <input
                  id="city"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  className={inputClass}
                  autoComplete="address-level2"
                />
              </Field>
              <Field label={c.newRequest.district} htmlFor="district">
                <input
                  id="district"
                  value={district}
                  onChange={(event) => setDistrict(event.target.value)}
                  className={inputClass}
                  autoComplete="address-level3"
                />
              </Field>
              <Field label={c.newRequest.description} htmlFor="description">
                <textarea
                  id="description"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className={`${inputClass} min-h-24`}
                />
              </Field>
              <Field label={`${c.newRequest.landmark} (${c.common.optional})`} htmlFor="landmark">
                <input
                  id="landmark"
                  value={landmark}
                  onChange={(event) => setLandmark(event.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field
                label={`${c.newRequest.access} (${c.common.optional})`}
                htmlFor="access"
              >
                <textarea
                  id="access"
                  value={accessInstructions}
                  onChange={(event) => setAccessInstructions(event.target.value)}
                  className={`${inputClass} min-h-20`}
                />
              </Field>
              <Field
                label={`${c.newRequest.siteContactName} (${c.common.optional})`}
                htmlFor="site-contact-name"
              >
                <input
                  id="site-contact-name"
                  value={siteContactName}
                  onChange={(event) => setSiteContactName(event.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field
                label={`${c.newRequest.siteContactPhone} (${c.common.optional})`}
                htmlFor="site-contact-phone"
              >
                <input
                  id="site-contact-phone"
                  value={siteContactPhone}
                  onChange={(event) => setSiteContactPhone(event.target.value)}
                  className={inputClass}
                  inputMode="tel"
                />
              </Field>
            </div>
          )}
        </section>
      ) : null}

      {step === 2 ? (
        <section className="mt-6">
          <h2 className="text-lg font-bold text-ink">{c.newRequest.wasteTitle}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {c.newRequest.wasteHint}
          </p>
          <fieldset className="mt-4">
            <legend className="text-sm font-medium text-ink">
              {c.newRequest.categories}
            </legend>
            <div className="mt-2 grid gap-2">
              {(referentials.data?.categories ?? []).map((category) => (
                <label
                  key={category.id}
                  className="flex min-h-11 items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink"
                >
                  <input
                    type="checkbox"
                    checked={categories.includes(category.id)}
                    onChange={(event) => {
                      setCategories((current) =>
                        event.target.checked
                          ? [...current, category.id]
                          : current.filter((id) => id !== category.id),
                      );
                    }}
                    className="h-5 w-5"
                  />
                  <span>
                    {category.name}
                    {category.hazardous ? (
                      <span className="ml-2 text-xs font-semibold text-[var(--wc-warn-text)]">
                        {c.newRequest.hazardous}
                      </span>
                    ) : null}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Field label={c.newRequest.quantity} htmlFor="quantity">
              <input
                id="quantity"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
                className={inputClass}
                inputMode="decimal"
              />
            </Field>
            <Field label={c.newRequest.unit} htmlFor="unit">
              <select
                id="unit"
                value={unit}
                onChange={(event) => setUnit(event.target.value as QuantityUnit)}
                className={inputClass}
              >
                {UNITS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mt-4">
            <Field
              label={`${c.newRequest.comment} (${c.common.optional})`}
              htmlFor="comment"
            >
              <textarea
                id="comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                className={`${inputClass} min-h-20`}
              />
            </Field>
          </div>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="mt-6">
          <h2 className="text-lg font-bold text-ink">{c.newRequest.dateTitle}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {c.newRequest.dateHint}
          </p>
          <div className="mt-4 grid gap-4">
            <Field label={c.newRequest.slotDate} htmlFor="slot-date">
              <input
                id="slot-date"
                type="date"
                value={slotDate}
                min={new Date().toISOString().slice(0, 10)}
                onChange={(event) => setSlotDate(event.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label={c.newRequest.slotWindow} htmlFor="slot-window">
              <input
                id="slot-window"
                value={slotWindow}
                onChange={(event) => setSlotWindow(event.target.value)}
                className={inputClass}
              />
            </Field>
          </div>
        </section>
      ) : null}

      {step === 4 ? (
        <section className="mt-6">
          <h2 className="text-lg font-bold text-ink">{c.newRequest.reviewTitle}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {c.newRequest.reviewHint}
          </p>
          <dl className="mt-4 grid gap-3 rounded-xl border border-line bg-surface p-4 text-sm">
            <div>
              <dt className="text-xs font-medium text-muted">{c.newRequest.addressTitle}</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {description} — {district}, {city}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">{c.newRequest.categories}</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {selectedCategories.map((category) => category.name).join(", ") || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">{c.newRequest.quantity}</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {quantity} {unitLabel(unit)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted">{c.home.slot}</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {formatDate(slotDate)} · {slotWindow}
              </dd>
            </div>
            {comment ? (
              <div>
                <dt className="text-xs font-medium text-muted">{c.newRequest.comment}</dt>
                <dd className="mt-0.5 whitespace-pre-line text-ink">{comment}</dd>
              </div>
            ) : null}
          </dl>
          <div className="mt-3 grid gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-11 text-left text-sm font-semibold text-accent"
            >
              {c.newRequest.change} — {c.newRequest.steps[0]}
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="min-h-11 text-left text-sm font-semibold text-accent"
            >
              {c.newRequest.change} — {c.newRequest.steps[1]}
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="min-h-11 text-left text-sm font-semibold text-accent"
            >
              {c.newRequest.change} — {c.newRequest.steps[2]}
            </button>
          </div>
        </section>
      ) : null}

      {step === 5 ? (
        <section className="mt-6">
          <h2 className="text-lg font-bold text-ink">{c.newRequest.submitTitle}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {c.newRequest.submitHint}
          </p>
          <dl className="mt-4 grid gap-3 rounded-xl border border-line bg-surface p-4 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">{c.newRequest.addressTitle}</dt>
              <dd className="text-right font-medium text-ink">
                {district}, {city}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">{c.newRequest.quantity}</dt>
              <dd className="text-right font-medium text-ink">
                {quantity} {unitLabel(unit)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">{c.home.slot}</dt>
              <dd className="text-right font-medium text-ink">
                {formatDate(slotDate)} · {slotWindow}
              </dd>
            </div>
          </dl>
          {createRequest.error ? (
            <p
              role="alert"
              className="mt-4 rounded-md bg-[var(--wc-crit-bg)] px-3 py-2 text-sm font-medium text-[var(--wc-crit-text)]"
            >
              {c.newRequest.submitError}
            </p>
          ) : null}
        </section>
      ) : null}

      <div className="mt-8 flex gap-3">
        {step > 1 ? (
          <Button
            variant="secondary"
            size="lg"
            className="flex-1"
            onClick={previous}
            disabled={createRequest.isPending}
          >
            <Icon name="arrowLeft" className="h-4 w-4" />
            {c.common.previous}
          </Button>
        ) : null}
        {step < 5 ? (
          <Button size="lg" className="flex-1" onClick={next}>
            {c.common.next}
            <Icon name="arrowRight" className="h-4 w-4" />
          </Button>
        ) : (
          <Button
            size="lg"
            className="flex-1"
            onClick={submit}
            disabled={createRequest.isPending}
          >
            {createRequest.isPending ? c.common.sending : c.newRequest.submit}
          </Button>
        )}
      </div>
    </div>
  );
}
