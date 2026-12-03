"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import { Icon } from "@/components/icons";
import { inputClass } from "@/components/ui/field";
import {
  ErrorState,
  LoadingState,
  RequestRow,
} from "@/components/client-app/client-ui";

const c = fr.clientApp;

export function ClientRequests() {
  const requests = api.clientApp.requests.listMine.useQuery();
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState("all");

  const filtered = useMemo(() => {
    const needle = term.trim().toLowerCase();
    return (requests.data ?? []).filter((row) => {
      const matchesStatus = status === "all" || row.status === status;
      if (!matchesStatus) return false;
      if (!needle) return true;
      const snapshot = (row.addressSnapshot ?? {}) as {
        city?: string | null;
        district?: string | null;
      };
      const haystack = [
        row.reference,
        snapshot.city,
        snapshot.district,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [requests.data, status, term]);

  return (
    <div className="px-4 pb-6 pt-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {c.requests.title}
          </h1>
          <p className="mt-1 text-sm text-muted">{c.requests.subtitle}</p>
        </div>
        <Link
          href="/espace-client/demandes/nouvelle"
          aria-label={c.requests.create}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-[var(--wc-accent-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wc-focus)] focus-visible:ring-offset-2"
        >
          <Icon name="plus" className="h-5 w-5" />
        </Link>
      </div>

      <div className="mt-5 grid gap-3">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          {c.requests.search}
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder={c.requests.searchPlaceholder}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink">
          {c.home.status}
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={inputClass}
          >
            <option value="all">{c.requests.all}</option>
            {Object.entries(c.status).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5">
        {requests.isLoading ? (
          <LoadingState />
        ) : requests.error ? (
          <ErrorState
            message={requests.error.message}
            onRetry={() => void requests.refetch()}
          />
        ) : (requests.data ?? []).length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-5">
            <p className="text-sm font-semibold text-ink">
              {c.requests.emptyTitle}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {c.requests.emptyText}
            </p>
            <Link
              href="/espace-client/demandes/nouvelle"
              className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent"
            >
              {c.requests.create}
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <p className="rounded-xl border border-line bg-surface px-4 py-4 text-sm text-muted">
            {c.requests.noResults}
          </p>
        ) : (
          <>
            <p className="mb-2 text-xs font-medium text-muted">
              {filtered.length} {c.requests.count}
            </p>
            <div className="grid gap-2">
              {filtered.map((row) => (
                <RequestRow key={row.id} request={row} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
