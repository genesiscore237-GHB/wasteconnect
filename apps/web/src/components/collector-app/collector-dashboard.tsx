"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import { Icon } from "@/components/icons";
import { LoadingState, ErrorState, formatDate } from "@/components/client-app/client-ui";

const c = fr.collectorApp;
const MISSION_LABELS = fr.clientApp.missionStatus as Record<string, string>;

function statusLabel(status: string) {
  return MISSION_LABELS[status] ?? status;
}

export function CollectorDashboard() {
  const missions = api.collectorApp.missions.listMine.useQuery();
  const [filter, setFilter] = useState<"all" | "todo" | "active" | "done">(
    "all",
  );

  const rows = useMemo(() => {
    return (missions.data ?? []).filter((row) => {
      if (filter === "all") return true;
      if (filter === "todo") return ["assigned", "waiting_response"].includes(row.mission.status);
      if (filter === "active") {
        return ["accepted", "en_route", "on_site", "collecting", "partially_done"].includes(
          row.mission.status,
        );
      }
      return ["collected", "failed", "to_verify", "validated"].includes(
        row.mission.status,
      );
    });
  }, [filter, missions.data]);

  return (
    <div className="px-4 pb-6 pt-5">
      <h1 className="text-2xl font-bold tracking-tight text-ink">
        {c.dashboard.title}
      </h1>
      <p className="mt-1 text-sm text-muted">{c.dashboard.subtitle}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {(
          [
            ["all", c.dashboard.all],
            ["todo", c.dashboard.toDo],
            ["active", c.dashboard.active],
            ["done", c.dashboard.done],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={`min-h-11 rounded-full border px-4 text-sm font-semibold ${
              filter === value
                ? "border-accent bg-[var(--wc-accent-2)] text-accent"
                : "border-line bg-surface text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {missions.isLoading ? (
        <LoadingState />
      ) : missions.error ? (
        <ErrorState
          message={missions.error.message}
          onRetry={() => void missions.refetch()}
        />
      ) : rows.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-line bg-surface p-5">
          <p className="text-sm font-semibold text-ink">
            {c.dashboard.emptyTitle}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            {c.dashboard.emptyText}
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-3">
          {rows.map((row) => {
            const snapshot = (row.addressSnapshot ?? {}) as {
              district?: string | null;
              city?: string | null;
            };
            return (
              <Link
                key={row.mission.id}
                href={`/espace-collecteur/missions/${row.mission.id}`}
                className="rounded-2xl border border-line bg-surface p-4 transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wc-focus)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {row.reference}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {snapshot.district ?? "—"}
                      {snapshot.city ? ` · ${snapshot.city}` : ""}
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--wc-surface-2)] px-2.5 py-1 text-xs font-medium text-muted">
                    {statusLabel(row.mission.status)}
                  </span>
                </div>
                <p className="mt-3 text-xs text-muted">
                  {formatDate(row.mission.scheduledAt)} ·{" "}
                  {row.slotWindow ?? "—"}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent">
                  {c.dashboard.open}
                  <Icon name="chevronRight" className="h-4 w-4" />
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
