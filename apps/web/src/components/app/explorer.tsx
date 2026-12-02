"use client";

import { useRef, useState } from "react";
import { AppHeader } from "@/components/app/app-header";
import { Chip } from "@/components/app/chip";
import { ListingCard } from "@/components/app/listing-card";
import { Icon } from "@/components/icons";
import { currentUser, listings } from "@/lib/demo";

type Tab = "besoins" | "offres";
type TypeFilter = "Tout" | "Collecte" | "Vente" | "Achat";

export function Explorer({ initialTab = "besoins" }: { initialTab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("Tout");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = listings.filter((listing) => {
    const matchesTab = tab === "besoins" ? listing.kind === "need" : listing.kind === "offer";
    const matchesType = typeFilter === "Tout" || listing.type === typeFilter;
    const needle = query.trim().toLowerCase();
    const matchesQuery =
      needle.length === 0 ||
      `${listing.title} ${listing.location} ${listing.type}`
        .toLowerCase()
        .includes(needle);
    return matchesTab && matchesType && matchesQuery;
  });

  return (
    <>
      <AppHeader
        title="Autour de vous"
        action={
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Rechercher"
              onClick={() => inputRef.current?.focus()}
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-surface-2"
            >
              <Icon name="search" className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Filtres"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((value) => !value)}
              className={`flex h-11 w-11 items-center justify-center rounded-full hover:bg-surface-2 ${
                filtersOpen ? "text-accent" : "text-ink"
              }`}
            >
              <Icon name="filter" className="h-5 w-5" />
            </button>
          </div>
        }
      />

      <div className="px-4 pb-6 pt-4">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
          <Icon name="mapPin" className="h-3.5 w-3.5 text-[var(--wc-brand)]" />
          {currentUser.location}
        </div>

        <div className="mt-4 flex rounded-full bg-[var(--wc-surface-2)] p-1">
          {(
            [
              ["besoins", "Besoins"],
              ["offres", "Offres"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              className={`flex min-h-11 flex-1 items-center justify-center rounded-full py-2 text-xs font-semibold transition-colors ${
                tab === value
                  ? "bg-[var(--wc-navy)] text-[var(--wc-accent-ink)] shadow-sm"
                  : "text-muted"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative mt-4">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher une annonce…"
            aria-label="Rechercher une annonce"
            className="h-11 w-full rounded-full border border-line bg-surface pl-9 pr-4 text-base text-ink placeholder:text-[var(--wc-faint)] focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wc-focus)]"
          />
        </div>

        {filtersOpen ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {(["Tout", "Collecte", "Vente", "Achat"] as const).map((type) => (
              <Chip
                key={type}
                active={typeFilter === type}
                onClick={() => setTypeFilter(type)}
              >
                {type}
              </Chip>
            ))}
          </div>
        ) : null}

        <div className="mt-4 grid gap-3">
          {filtered.length > 0 ? (
            filtered.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-6 text-center">
              <Icon name="search" className="mx-auto h-6 w-6 text-muted" />
              <p className="mt-2 text-sm font-semibold text-ink">
                Aucune annonce ne correspond.
              </p>
              <p className="mt-1 text-xs text-muted">
                Modifiez la recherche ou le filtre.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
