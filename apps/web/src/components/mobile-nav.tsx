"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fr } from "@wasteconnect/i18n";

export function MobileNav({
  items,
}: {
  items: Array<{ label: string; href: string }>;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const onDocumentClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("click", onDocumentClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div ref={containerRef} className="relative md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        onClick={() => setOpen((value) => !value)}
        className="flex h-11 items-center rounded-full border border-line bg-surface px-3 text-sm font-medium text-ink"
      >
        {fr.common.menu}
      </button>

      {open ? (
        <div
          id="mobile-nav-panel"
          className="absolute right-0 z-50 mt-2 flex w-56 flex-col gap-1 rounded-2xl border border-line bg-surface p-2 shadow-lg"
        >
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={close}
              className="flex min-h-11 items-center rounded-xl px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-ink"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#faq"
            onClick={close}
            className="flex min-h-11 items-center rounded-xl px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-ink"
          >
            {fr.common.faq}
          </a>
          <Link
            href="/app"
            onClick={close}
            className="flex min-h-11 items-center rounded-xl px-3 py-2 text-sm font-semibold text-accent hover:bg-surface-2"
          >
            {fr.common.demoMobile}
          </Link>
          <Link
            href="/login"
            onClick={close}
            className="mt-1 flex min-h-11 items-center rounded-xl border-t border-line px-3 py-2 text-sm font-semibold text-accent hover:bg-surface-2"
          >
            {fr.common.login}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
