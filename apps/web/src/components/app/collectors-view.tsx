"use client";

import { useRef, useState } from "react";
import { AppHeader } from "@/components/app/app-header";
import { Chip } from "@/components/app/chip";
import { CollectorCard } from "@/components/app/collector-card";
import { MapPreview } from "@/components/app/map-preview";
import { Icon } from "@/components/icons";
import { collectors } from "@/lib/demo";

type Filter = "Toutes" | "Particuliers" | "Entreprises";

export function CollectorsView() {
  const [filter, setFilter] = useState<Filter>("Toutes");
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = collectors.filter((collector) => {
    const matchesFilter =
      filter === "Toutes" ||
      (filter === "Particuliers" && collector.segment === "Particulier") ||
      (filter === "Entreprises" && collector.segment === "Entreprise");
    const needle = query.trim().toLowerCase();
    const matchesQuery =
      needle.length === 0 ||
      `${collector.name} ${collector.specialty} ${collector.location}`
        .toLowerCase()
        .includes(needle);
    return matchesFilter && matchesQuery;
  });

  return (
    <>
      <AppHeader
        title="Trouver un collecteur"
        backHref="/app"
        action={
          <button
            type="button"
            aria-label="Rechercher un collecteur"
            onClick={() => inputRef.current?.focus()}
            className="flex h-11 w-11 items-center justify-center rounded-full text-muted hover:bg-surface-2"
          >
            <Icon name="search" className="h-5 w-5" />
          </button>
        }
      />

      <div className="px-4 pb-6 pt-4">
        <MapPreview className="h-44" />

        <div className="relative mt-4">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher un collecteur…"
            aria-label="Rechercher un collecteur"
            className="h-11 w-full rounded-full border border-line bg-surface pl-9 pr-4 text-base text-ink placeholder:text-[var(--wc-faint)] focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wc-focus)]"
          />
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {(["Toutes", "Particuliers", "Entreprises"] as const).map((item) => (
            <Chip
              key={item}
              active={filter === item}
              onClick={() => setFilter(item)}
            >
              {item}
            </Chip>
          ))}
        </div>

        <div className="mt-4 grid gap-3">
          {filtered.length > 0 ? (
            filtered.map((collector) => (
              <CollectorCard key={collector.id} collector={collector} />
            ))
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-6 text-center">
              <Icon name="users" className="mx-auto h-6 w-6 text-muted" />
              <p className="mt-2 text-sm font-semibold text-ink">
                Aucun collecteur ne correspond.
              </p>
              <p className="mt-1 text-xs text-muted">
                Modifiez la recherche ou le filtre.
              </p>
            </div>
          )}
        </div>

        <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
          Carte illustrative et fiches de démonstration. Les collecteurs ne sont
          pas réels.
        </p>
      </div>
    </>
  );
}
