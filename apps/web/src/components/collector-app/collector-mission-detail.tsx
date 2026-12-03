"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { MissionStatus } from "@wasteconnect/contracts";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { Icon } from "@/components/icons";
import {
  ErrorState,
  LoadingState,
  formatDate,
  unitLabel,
} from "@/components/client-app/client-ui";

const c = fr.collectorApp;

const TRANSITIONS: Record<
  string,
  Array<{ to: MissionStatus; label: string }>
> = {
  accepted: [
    { to: "en_route", label: c.mission.onRoute },
    { to: "collecting", label: c.mission.startCollection },
  ],
  en_route: [
    { to: "on_site", label: c.mission.onSite },
    { to: "collecting", label: c.mission.startCollection },
  ],
  on_site: [
    { to: "collecting", label: c.mission.startCollection },
    { to: "failed", label: c.mission.failed },
  ],
  collecting: [
    { to: "collected", label: c.mission.collected },
    { to: "partially_done", label: c.mission.partial },
    { to: "failed", label: c.mission.failed },
  ],
  collected: [{ to: "to_verify", label: c.mission.toVerify }],
  partially_done: [{ to: "to_verify", label: c.mission.toVerify }],
  failed: [{ to: "to_verify", label: c.mission.toVerify }],
};

export function CollectorMissionDetail({ id }: { id: string }) {
  const mission = api.collectorApp.missions.byId.useQuery(id);
  const utils = api.useUtils();
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState("");

  const respond = api.collectorApp.missions.respond.useMutation({
    onSuccess: (result) => {
      toast.success(
        result.status === "accepted" ? c.mission.accepted : c.mission.refused,
      );
      setRefusing(false);
      setReason("");
      void utils.collectorApp.missions.byId.invalidate(id);
      void utils.collectorApp.missions.listMine.invalidate();
    },
    onError: (error) => toast.error(error.message || c.mission.error),
  });

  const transition = api.collectorApp.missions.transition.useMutation({
    onSuccess: () => {
      toast.success(c.mission.updated);
      void utils.collectorApp.missions.byId.invalidate(id);
      void utils.collectorApp.missions.listMine.invalidate();
    },
    onError: (error) => toast.error(error.message || c.mission.error),
  });

  if (mission.isLoading) return <LoadingState />;
  if (mission.error) {
    return (
      <div className="px-4 py-6">
        <ErrorState
          message={mission.error.message}
          onRetry={() => void mission.refetch()}
        />
      </div>
    );
  }
  if (!mission.data) return null;

  const row = mission.data;
  const snapshot = (row.request.addressSnapshot ?? {}) as {
    city?: string | null;
    district?: string | null;
    description?: string | null;
    landmark?: string | null;
    accessInstructions?: string | null;
    siteContactName?: string | null;
    siteContactPhone?: string | null;
  };
  const place = row.address ?? snapshot;
  const canRespond = ["assigned", "waiting_response"].includes(row.status);
  const actions = TRANSITIONS[row.status] ?? [];
  const statusLabel =
    (fr.clientApp.missionStatus as Record<string, string>)[row.status] ??
    row.status;

  return (
    <div className="px-4 pb-6 pt-5">
      <Link
        href="/espace-collecteur"
        className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent"
      >
        <Icon name="arrowLeft" className="h-4 w-4" />
        {c.mission.back}
      </Link>

      <header className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {c.mission.reference}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-ink">
            {row.request.reference}
          </h1>
          <p className="mt-1 text-xs text-muted">
            {formatDate(row.scheduledAt)} · {row.request.slotWindow ?? "—"}
          </p>
        </div>
        <span className="rounded-full bg-[var(--wc-surface-2)] px-3 py-1 text-sm font-medium text-muted">
          {statusLabel}
        </span>
      </header>

      <section className="mt-5 grid gap-3 rounded-2xl border border-line bg-surface-2 p-4 text-sm">
        <div>
          <p className="text-muted">{c.mission.address}</p>
          <p className="mt-1 font-medium text-ink">
            {place.description ?? "—"}
          </p>
          <p className="text-muted">
            {[place.district, place.city].filter(Boolean).join(", ") || "—"}
          </p>
          {place.landmark ? (
            <p className="mt-1 text-xs text-muted">{place.landmark}</p>
          ) : null}
          {place.accessInstructions ? (
            <p className="mt-1 text-xs text-muted">
              {place.accessInstructions}
            </p>
          ) : null}
          {place.siteContactName || place.siteContactPhone ? (
            <p className="mt-2 text-xs text-muted">
              {c.mission.contact}: {place.siteContactName ?? ""}{" "}
              {place.siteContactPhone ?? ""}
            </p>
          ) : null}
        </div>
        <div>
          <p className="text-muted">{c.mission.quantity}</p>
          <p className="mt-1 font-medium text-ink">
            {row.request.estimatedQuantity}{" "}
            {unitLabel(row.request.quantityUnit)}
          </p>
        </div>
        <div>
          <p className="text-muted">{c.mission.categories}</p>
          <p className="mt-1 font-medium text-ink">
            {row.categories.map((category) => category.name).join(", ") || "—"}
          </p>
        </div>
        {row.request.comment ? (
          <div>
            <p className="text-muted">{c.mission.comment}</p>
            <p className="mt-1 whitespace-pre-line text-ink">
              {row.request.comment}
            </p>
          </div>
        ) : null}
      </section>

      {canRespond ? (
        <div className="mt-5 grid gap-2">
          <Button
            size="lg"
            onClick={() =>
              respond.mutate({ missionId: row.id, decision: "accepted" })
            }
            disabled={respond.isPending}
          >
            {c.mission.accept}
          </Button>
          {!refusing ? (
            <Button
              variant="secondary"
              size="lg"
              onClick={() => setRefusing(true)}
              disabled={respond.isPending}
            >
              {c.mission.refuse}
            </Button>
          ) : (
            <div className="rounded-xl border border-line bg-surface p-3">
              <label className="flex flex-col gap-1 text-sm font-medium text-ink">
                {c.mission.refuseReason}
                <textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  className={`${inputClass} min-h-20`}
                />
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  variant="signal"
                  size="md"
                  onClick={() =>
                    respond.mutate({
                      missionId: row.id,
                      decision: "refused",
                      reason,
                    })
                  }
                  disabled={respond.isPending || !reason.trim()}
                >
                  {c.mission.confirmRefuse}
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setRefusing(false)}
                >
                  {c.common.cancel}
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : actions.length > 0 ? (
        <div className="mt-5 grid gap-2">
          {actions.map((action) => (
            <Button
              key={action.to}
              size="lg"
              variant={action.to === "failed" ? "secondary" : "primary"}
              onClick={() =>
                transition.mutate({ missionId: row.id, to: action.to })
              }
              disabled={transition.isPending}
            >
              {action.label}
            </Button>
          ))}
        </div>
      ) : (
        <p className="mt-5 text-sm text-muted">{c.mission.noAction}</p>
      )}
    </div>
  );
}
