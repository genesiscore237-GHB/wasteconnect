import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { fr } from "@wasteconnect/i18n";
import { collectors, users, withTenant } from "@wasteconnect/db";
import { auth } from "@/auth";
import { requireSession } from "@/server/auth/guard";
import { getDb } from "@/server/db";
import { TRPCProvider } from "@/trpc/client";
import { Toaster } from "@/components/toaster";
import { ClientLogout } from "@/components/client-app/client-logout";
import { CollectorBottomNav } from "@/components/collector-app/collector-bottom-nav";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: fr.collectorApp.meta.title,
  description: fr.collectorApp.meta.description,
  robots: { index: false, follow: false },
};

export default async function CollectorLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.sessionId) {
    redirect("/login?next=/espace-collecteur");
  }
  const current = await requireSession();
  const rows = await withTenant(getDb(), current.tenant.id, (tx) =>
    tx
      .select({ id: collectors.id, name: users.name })
      .from(collectors)
      .innerJoin(users, eq(collectors.userId, users.id))
      .where(
        and(
          eq(collectors.userId, current.user.id),
          eq(collectors.tenantId, current.tenant.id),
          eq(collectors.active, true),
        ),
      )
      .limit(1),
  );

  if (rows.length !== 1) {
    return (
      <div className="min-h-dvh bg-[var(--wc-bg)] px-4 py-10">
        <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">
            {fr.collectorApp.header.kicker}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-ink">
            {fr.collectorApp.common.notLinkedTitle}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {fr.collectorApp.common.notLinkedText}
          </p>
          <div className="mt-6">
            <ClientLogout />
          </div>
        </div>
      </div>
    );
  }

  const collector = rows[0]!;

  return (
    <TRPCProvider>
      <div className="min-h-dvh bg-[var(--wc-bg)]">
        <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-surface shadow-sm sm:my-4 sm:min-h-[calc(100dvh-2rem)] sm:rounded-[2rem] sm:border sm:border-line sm:shadow-xl">
          <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div className="min-w-0">
              <p className="text-micro font-semibold uppercase tracking-wide text-accent">
                {fr.collectorApp.header.kicker}
              </p>
              <p className="truncate text-sm font-semibold text-ink">
                {collector.name}
              </p>
              <p className="truncate text-xs text-muted">{current.tenant.name}</p>
            </div>
            <ClientLogout compact />
          </header>
          <div className="flex-1 pb-[calc(5rem+env(safe-area-inset-bottom))]">
            {children}
          </div>
          <Toaster closeButton={false} richColors={false} />
          <CollectorBottomNav />
        </div>
      </div>
    </TRPCProvider>
  );
}
