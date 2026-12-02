"use client";

import { useState } from "react";
import { fr } from "@wasteconnect/i18n";
import { AppHeader } from "@/components/app/app-header";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icons";
import { operations } from "@/lib/demo";

const a = fr.app.activities;

type Tab = "En cours" | "Terminées";

const statusTone = {
  "En cours": "info",
  Livrée: "success",
} as const;

export function ActivitiesView() {
  const [tab, setTab] = useState<Tab>("En cours");

  const filtered = operations.filter((operation) =>
    tab === "En cours"
      ? operation.status === "En cours"
      : operation.status === "Livrée",
  );

  return (
    <>
      <AppHeader title={a.title} />

      <div className="px-4 pb-6 pt-4">
        <div className="rounded-2xl bg-[var(--wc-navy)] p-4 text-[var(--wc-navy-ink)]">
          <p className="text-xs text-[var(--wc-navy-dim)]">{a.month}</p>
          <div className="mt-1 flex items-end justify-between gap-4">
            <div>
              <p className="text-2xl font-bold text-[var(--wc-accent-ink)]">
                {a.summary}
              </p>
              <p className="mt-1 text-xs">{a.summaryDetail}</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--wc-surface)] text-[var(--wc-navy)]">
              <Icon name="recycle" className="h-5 w-5" />
            </span>
          </div>
        </div>

        <div className="mt-4 flex rounded-full bg-[var(--wc-surface-2)] p-1">
          {(["En cours", "Terminées"] as const).map((item, index) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`flex min-h-11 flex-1 items-center justify-center rounded-full py-2 text-xs font-semibold transition-colors ${
                tab === item
                  ? "bg-[var(--wc-surface)] text-ink shadow-sm"
                  : "text-muted"
              }`}
            >
              {a.tabs[index]}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3">
          {filtered.map((operation) => (
            <article
              key={operation.id}
              className="rounded-2xl border border-line bg-surface p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--wc-accent-2)] text-accent">
                  <Icon name="truck" className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-sm font-semibold text-ink">
                      {operation.title}
                    </h2>
                    <Badge tone={statusTone[operation.status as keyof typeof statusTone]}>
                      {operation.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-micro text-muted">
                    {operation.reference}
                  </p>
                  <p className="mt-2 flex items-center gap-1 text-micro text-muted">
                    <Icon name="clock" className="h-3.5 w-3.5" />
                    {operation.date}
                  </p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                <span className="h-2 w-2 rounded-full bg-[var(--wc-brand)]" />
                <span className="h-px flex-1 bg-line" />
                <span className="h-2 w-2 rounded-full bg-[var(--wc-line)]" />
                <span className="h-px flex-1 bg-line" />
                <span className="h-2 w-2 rounded-full bg-[var(--wc-line)]" />
              </div>
              <div className="mt-2 flex justify-between text-2xs text-muted">
                <span>{a.steps[0]}</span>
                <span>{a.steps[1]}</span>
                <span>{a.steps[2]}</span>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-4 text-center text-micro leading-relaxed text-muted">
          {a.note}
        </p>
      </div>
    </>
  );
}
