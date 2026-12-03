"use client";

import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/trpc/client";

export function MissionAssignmentPanel({
  requestId,
  status,
  enabled,
}: {
  requestId: string;
  status: string;
  enabled: boolean;
}) {
  const utils = api.useUtils();
  const [open, setOpen] = useState(false);
  const [collectorId, setCollectorId] = useState("");
  const [scheduledAt, setScheduledAt] = useState(() => {
    const date = new Date(Date.now() + 86_400_000);
    date.setHours(8, 0, 0, 0);
    return date.toISOString().slice(0, 16);
  });
  const [notes, setNotes] = useState("");

  const canAssign =
    enabled && (status === "accepted" || status === "to_plan");
  const eligible = api.missions.eligibleCollectors.useQuery(requestId, {
    enabled: canAssign,
  });
  const assign = api.missions.assign.useMutation({
    onSuccess: () => {
      toast.success("Mission affectée");
      setOpen(false);
      setCollectorId("");
      setNotes("");
      void utils.requests.byId.invalidate(requestId);
      void utils.requests.list.invalidate();
      void utils.missions.list.invalidate();
    },
    onError: (error) => toast.error(error.message),
  });

  if (!canAssign) return null;

  const allowed = (eligible.data ?? []).filter((collector) => collector.allowed);

  return (
    <section className="rounded-xl border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-ink">
            Affectation d’une mission
          </h3>
          <p className="mt-1 text-sm text-muted">
            Les collecteurs sont filtrés côté serveur selon la zone, la catégorie,
            la capacité et les vérifications.
          </p>
        </div>
        <button
          type="button"
          className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-[var(--wc-surface-2)]"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Fermer" : "Affecter"}
        </button>
      </div>

      {open ? (
        <form
          className="mt-4 grid gap-3 border-t border-line pt-4 md:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!collectorId) {
              toast.error("Sélectionnez un collecteur");
              return;
            }
            const date = new Date(scheduledAt);
            if (Number.isNaN(date.getTime())) {
              toast.error("Date d’intervention invalide");
              return;
            }
            assign.mutate({
              requestId,
              collectorId,
              scheduledAt: date.toISOString(),
              notes: notes.trim() || undefined,
            });
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-medium text-muted md:col-span-2">
            Collecteur éligible
            <select
              value={collectorId}
              onChange={(event) => setCollectorId(event.target.value)}
              className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink"
              disabled={eligible.isLoading}
            >
              <option value="">—</option>
              {allowed.map((collector) => (
                <option key={collector.id} value={collector.id}>
                  {collector.name} — {collector.email}
                </option>
              ))}
            </select>
          </label>
          {eligible.isLoading ? (
            <p className="text-sm text-muted md:col-span-2">
              Recherche des collecteurs…
            </p>
          ) : allowed.length === 0 ? (
            <p className="text-sm text-[var(--wc-warn-text)] md:col-span-2">
              Aucun collecteur éligible pour cette demande. Vérifiez les zones,
              catégories et documents.
            </p>
          ) : null}
          {eligible.data
            ?.filter((collector) => !collector.allowed)
            .slice(0, 3)
            .map((collector) => (
              <p
                key={collector.id}
                className="text-xs text-muted md:col-span-2"
              >
                {collector.name} non éligible : {collector.reasons.join(" ; ")}
              </p>
            ))}
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Date et heure
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(event) => setScheduledAt(event.target.value)}
              className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-muted">
            Note d’affectation
            <input
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink"
            />
          </label>
          <div className="flex gap-2 md:col-span-2">
            <button
              type="submit"
              className="rounded-md bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
              disabled={assign.isPending || allowed.length === 0}
            >
              {assign.isPending ? "Affectation…" : "Confirmer l’affectation"}
            </button>
            <button
              type="button"
              className="rounded-md border border-line px-4 py-2 text-sm font-medium text-ink"
              onClick={() => setOpen(false)}
            >
              Annuler
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
