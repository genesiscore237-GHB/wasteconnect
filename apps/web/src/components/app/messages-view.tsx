"use client";

import { useState } from "react";
import { AppHeader } from "@/components/app/app-header";
import { Icon } from "@/components/icons";
import { conversations } from "@/lib/demo";

const avatarTones = {
  green: "bg-[var(--wc-accent-2)] text-[var(--wc-accent)]",
  blue: "bg-[var(--wc-blue-2)] text-[var(--wc-blue)]",
  amber: "bg-[var(--wc-orange-2)] text-[var(--wc-orange-ink)]",
  violet: "bg-[var(--wc-purple-2)] text-[var(--wc-purple)]",
};

export function MessagesView() {
  const [query, setQuery] = useState("");

  const filtered = conversations.filter((conversation) =>
    `${conversation.name} ${conversation.message}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <AppHeader title="Messages" />

      <div className="px-4 pb-6 pt-4">
        <div className="relative">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher une conversation…"
            aria-label="Rechercher une conversation"
            className="h-11 w-full rounded-full border border-line bg-surface pl-9 pr-4 text-base text-ink placeholder:text-[var(--wc-faint)] focus-visible:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wc-focus)]"
          />
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
          {filtered.length > 0 ? (
            filtered.map((conversation) => (
              <div
                key={conversation.id}
                className="flex items-center gap-3 border-b border-line px-4 py-3 last:border-b-0"
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    avatarTones[conversation.tone as keyof typeof avatarTones]
                  }`}
                >
                  {conversation.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-ink">
                      {conversation.name}
                    </p>
                    <span className="shrink-0 text-[10px] text-muted">
                      {conversation.time}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {conversation.message}
                  </p>
                </div>
                {conversation.unread ? (
                  <span
                    aria-label="Non lu"
                    className="h-2 w-2 shrink-0 rounded-full bg-[var(--wc-brand)]"
                  />
                ) : null}
              </div>
            ))
          ) : (
            <div className="p-6 text-center">
              <Icon name="message" className="mx-auto h-6 w-6 text-muted" />
              <p className="mt-2 text-sm font-semibold text-ink">
                Aucune conversation.
              </p>
              <p className="mt-1 text-xs text-muted">
                Modifiez votre recherche.
              </p>
            </div>
          )}
        </div>

        <div className="mt-4 rounded-xl border border-line bg-surface-2 p-4 text-center">
          <Icon name="message" className="mx-auto h-5 w-5 text-muted" />
          <p className="mt-2 text-xs font-semibold text-ink">
            Messagerie non branchée.
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted">
            Prototype : l&apos;ouverture des conversations et l&apos;envoi de
            messages seront disponibles après intégration du backend.
          </p>
        </div>
      </div>
    </>
  );
}
