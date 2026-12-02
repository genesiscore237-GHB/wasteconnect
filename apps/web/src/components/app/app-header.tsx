import Link from "next/link";
import type { ReactNode } from "react";
import { fr } from "@wasteconnect/i18n";
import { Icon } from "@/components/icons";

export function AppHeader({
  title,
  subtitle,
  backHref,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 px-4 py-2 backdrop-blur">
      <div className="flex items-center gap-3">
        {backHref ? (
          <Link
            href={backHref}
            aria-label={fr.app.common.back}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-surface-2"
          >
            <Icon name="arrowLeft" className="h-5 w-5" />
          </Link>
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-ink">{title}</p>
          {subtitle ? (
            <p className="truncate text-xs text-muted">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </header>
  );
}
