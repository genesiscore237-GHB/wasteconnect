"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";

const INPUT =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink";

export function MissionsManager() {
  const list = api.missions.list.useQuery();
  const [term, setTerm] = useState("");
  const [status, setStatus] = useState("all");

  const filtered = useMemo(() => {
    const needle = term.trim().toLowerCase();
    return (list.data ?? []).filter((mission) => {
      if (status !== "all" && mission.status !== status) return false;
      if (!needle) return true;
      return `${mission.reference} ${mission.collectorName ?? ""} ${mission.collectorEmail ?? ""}`
        .toLowerCase()
        .includes(needle);
    });
  }, [list.data, status, term]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-ink">Missions et affectations</h1>
        <p className="mt-1 text-sm text-muted">
          Planification, affectation et suivi des interventions.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Rechercher
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Référence ou collecteur"
            className={INPUT}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-muted">
          Statut
          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className={INPUT}
          >
            <option value="all">Tous</option>
            {Object.entries(fr.clientApp.missionStatus).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {list.isLoading ? (
        <p className="text-sm text-muted">Chargement…</p>
      ) : list.error ? (
        <p className="rounded-md bg-[var(--wc-crit-bg)] px-4 py-3 text-sm text-[var(--wc-crit-text)]">
          {list.error.message}
        </p>
      ) : filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line bg-surface px-4 py-6 text-sm text-muted">
          Aucune mission. Affectez une mission depuis une demande acceptée.
        </p>
      ) : (
        <div className="grid gap-3">
          {filtered.map((mission) => (
            <article
              key={mission.id}
              className="rounded-xl border border-line bg-surface p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <Link
                    href={`/gestion/demandes/${mission.requestId}`}
                    className="font-mono text-sm font-semibold text-ink underline decoration-transparent hover:decoration-current"
                  >
                    {mission.reference}
                  </Link>
                  <p className="mt-1 text-xs text-muted">
                    {mission.collectorName
                      ? `${mission.collectorName} — ${mission.collectorEmail}`
                      : "Aucun collecteur affecté"}
                  </p>
                </div>
                <span className="rounded-full bg-[var(--wc-surface-2)] px-2 py-1 text-xs text-muted">
                  {fr.clientApp.missionStatus[
                    mission.status as keyof typeof fr.clientApp.missionStatus
                  ] ?? mission.status}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted">
                {mission.scheduledAt
                  ? new Date(mission.scheduledAt).toLocaleString("fr-FR")
                  : "Date non planifiée"}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
