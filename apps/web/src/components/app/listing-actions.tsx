"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";

export function ListingActions() {
  const [favorite, setFavorite] = useState(false);
  const [shared, setShared] = useState(false);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
      } catch {
        // Partage annulé par l'utilisateur.
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setShared(true);
    window.setTimeout(() => setShared(false), 2000);
  };

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label="Partager l'annonce"
        onClick={share}
        className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-surface-2"
      >
        <Icon name="share" className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label={
          favorite ? "Retirer des favoris" : "Ajouter aux favoris"
        }
        aria-pressed={favorite}
        onClick={() => setFavorite((value) => !value)}
        className="flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-surface-2"
      >
        <Icon
          name="heart"
          className={`h-5 w-5 ${favorite ? "fill-current text-accent" : ""}`}
        />
      </button>
      {shared ? (
        <span role="status" className="sr-only">
          Lien copié
        </span>
      ) : null}
    </div>
  );
}
