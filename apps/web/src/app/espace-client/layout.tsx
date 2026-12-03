import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { fr } from "@wasteconnect/i18n";
import { clientUsers, clients, withTenant } from "@wasteconnect/db";
import { auth } from "@/auth";
import { requireSession } from "@/server/auth/guard";
import { getDb } from "@/server/db";
import { TRPCProvider } from "@/trpc/client";
import { Toaster } from "@/components/toaster";
import { ClientBottomNav } from "@/components/client-app/client-bottom-nav";
import { ClientLogout } from "@/components/client-app/client-logout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: fr.clientApp.meta.title,
  description: fr.clientApp.meta.description,
  robots: { index: false, follow: false },
};

export default async function EspaceClientLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.sessionId) {
    redirect("/login?next=/espace-client");
  }

  const current = await requireSession();
  const links = await withTenant(getDb(), current.tenant.id, (tx) =>
    tx
      .select({ clientId: clientUsers.clientId, name: clients.name })
      .from(clientUsers)
      .innerJoin(clients, eq(clientUsers.clientId, clients.id))
      .where(
        and(
          eq(clientUsers.userId, current.user.id),
          eq(clients.tenantId, current.tenant.id),
          eq(clients.active, true),
        ),
      ),
  );

  if (links.length !== 1) {
    const title =
      links.length === 0
        ? fr.clientApp.common.notLinkedTitle
        : fr.clientApp.common.multipleClientsTitle;
    const text =
      links.length === 0
        ? fr.clientApp.common.notLinkedText
        : fr.clientApp.common.multipleClientsText;

    return (
      <div className="min-h-dvh bg-[var(--wc-bg)] px-4 py-10">
        <div className="mx-auto max-w-md rounded-2xl border border-line bg-surface p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">
            {fr.clientApp.header.kicker}
          </p>
          <h1 className="mt-2 text-2xl font-bold text-ink">{title}</h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">{text}</p>
          <div className="mt-6">
            <ClientLogout />
          </div>
        </div>
      </div>
    );
  }

  return (
    <TRPCProvider>
      <div className="min-h-dvh bg-[var(--wc-bg)]">
        <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-surface shadow-sm sm:my-4 sm:min-h-[calc(100dvh-2rem)] sm:rounded-[2rem] sm:border sm:border-line sm:shadow-xl">
          <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <div className="min-w-0">
              <p className="text-micro font-semibold uppercase tracking-wide text-accent">
                {fr.clientApp.header.kicker}
              </p>
              <p className="truncate text-sm font-semibold text-ink">
                {links[0]!.name}
              </p>
              <p className="truncate text-xs text-muted">{current.tenant.name}</p>
            </div>
            <ClientLogout compact />
          </header>
          <div className="flex-1 pb-[calc(5rem+env(safe-area-inset-bottom))]">
            {children}
          </div>
          <Toaster closeButton={false} richColors={false} />
          <ClientBottomNav />
        </div>
      </div>
    </TRPCProvider>
  );
}
