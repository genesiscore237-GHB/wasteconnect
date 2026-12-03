"use client";

import { COLLECTOR_AVAILABILITY_LABELS } from "@wasteconnect/contracts";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import {
  ErrorState,
  LoadingState,
} from "@/components/client-app/client-ui";

const c = fr.collectorApp;

export function CollectorProfile() {
  const me = api.collectorApp.me.useQuery();

  if (me.isLoading) return <LoadingState />;
  if (me.error) {
    return (
      <div className="px-4 py-6">
        <ErrorState message={me.error.message} onRetry={() => void me.refetch()} />
      </div>
    );
  }
  if (!me.data) return null;
  const { collector, categories, zones } = me.data;

  return (
    <div className="px-4 pb-6 pt-5">
      <h1 className="text-2xl font-bold tracking-tight text-ink">
        {c.profile.title}
      </h1>
      <p className="mt-1 text-sm text-muted">{c.profile.subtitle}</p>

      <section className="mt-5 rounded-2xl border border-line bg-surface p-4">
        <dl className="grid gap-3 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{c.profile.name}</dt>
            <dd className="text-right font-medium text-ink">{collector.name}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{c.profile.email}</dt>
            <dd className="text-right font-medium text-ink">{collector.email}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{c.profile.availability}</dt>
            <dd className="text-right font-medium text-ink">
              {COLLECTOR_AVAILABILITY_LABELS[
                collector.availability as keyof typeof COLLECTOR_AVAILABILITY_LABELS
              ] ?? collector.availability}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{c.profile.documents}</dt>
            <dd className="text-right font-medium text-ink">
              {collector.documentsValid
                ? c.profile.documentsValid
                : c.profile.documentsInvalid}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-muted">{c.profile.capacity}</dt>
            <dd className="text-right font-medium text-ink">
              {collector.capacityKg
                ? `${collector.capacityKg} kg`
                : c.profile.noCapacity}
            </dd>
          </div>
        </dl>
      </section>

      <section className="mt-4 rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-base font-bold text-ink">{c.profile.categories}</h2>
        {categories.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{c.profile.noCategories}</p>
        ) : (
          <ul className="mt-2 flex flex-wrap gap-2">
            {categories.map((category) => (
              <li
                key={category.id}
                className="rounded-full bg-[var(--wc-accent-2)] px-3 py-1 text-xs font-medium text-accent"
              >
                {category.name}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-4 rounded-2xl border border-line bg-surface p-4">
        <h2 className="text-base font-bold text-ink">{c.profile.zones}</h2>
        {zones.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{c.profile.noZones}</p>
        ) : (
          <ul className="mt-2 flex flex-wrap gap-2">
            {zones.map((zone) => (
              <li
                key={zone.id}
                className="rounded-full bg-[var(--wc-surface-2)] px-3 py-1 text-xs font-medium text-muted"
              >
                {zone.name}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
