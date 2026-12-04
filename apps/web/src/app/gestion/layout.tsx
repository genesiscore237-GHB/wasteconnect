import Link from "next/link";
import { redirect } from "next/navigation";
import { canAccessAnyBackoffice, ROLE_LABELS } from "@wasteconnect/rbac";
import { requireSession } from "@/server/auth/guard";
import { TRPCProvider } from "@/trpc/client";
import { Toaster } from "@/components/toaster";
import { logoutAction } from "./actions";

export const dynamic = "force-dynamic";

const MODULES: Array<{ label: string; status: string; href?: string }> = [
  { label: "Tableau de bord", status: "Actif", href: "/gestion" },
  { label: "Référentiels", status: "Actif", href: "/gestion/referentiels" },
  { label: "Demandes & devis", status: "Actif", href: "/gestion/demandes" },
  { label: "Clients & organisations", status: "Actif", href: "/gestion/clients" },
  {
    label: "Missions & affectations",
    status: "Actif",
    href: "/gestion/missions",
  },
  {
    label: "Collecteurs & prestataires",
    status: "Actif",
    href: "/gestion/collecteurs",
  },
  {
    label: "Paiements & rapprochement",
    status: "Actif",
    href: "/gestion/paiements",
  },
  {
    label: "Réceptions",
    status: "Actif",
    href: "/gestion/receptions",
  },
  {
    label: "Réclamations",
    status: "Actif",
    href: "/gestion/reclamations",
  },
  {
    label: "Rapports",
    status: "Actif",
    href: "/gestion/rapports",
  },
  { label: "Paramètres & audit", status: "Phase 1 — à livrer" },
];

export default async function GestionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, tenant, roles } = await requireSession();

  if (!canAccessAnyBackoffice(roles)) {
    redirect("/");
  }

  const roleLabel = roles.map((role) => ROLE_LABELS[role]).join(" · ");

  return (
    <TRPCProvider>
      <Toaster />
      <div className="flex min-h-screen flex-col bg-bg lg:flex-row">
        <aside className="flex w-full flex-col border-b border-line bg-[var(--wc-navy)] text-[var(--wc-navy-ink)] lg:w-72 lg:border-b-0 lg:border-r">
          <div className="border-b border-white/10 px-5 py-5">
            <Link href="/gestion" className="text-lg font-bold text-white">
              WasteConnect
            </Link>
            <p className="mt-1 text-xs text-[var(--wc-navy-dim)]">GENESIS CORE</p>
          </div>

          <div className="border-b border-white/10 px-5 py-4">
            <p className="text-sm font-semibold text-white">{tenant.name}</p>
            <p className="text-xs text-[var(--wc-navy-dim)]">{tenant.code}</p>
          </div>

          <nav className="flex flex-1 flex-col gap-1 px-3 py-4" aria-label="Navigation principale">
            {MODULES.map((module) =>
              module.href ? (
                <Link
                  key={module.label}
                  href={module.href}
                  className="rounded-md bg-white/10 px-3 py-2 text-sm font-medium text-white hover:bg-white/15"
                >
                  {module.label}
                </Link>
              ) : (
                <span
                  key={module.label}
                  className="flex items-center justify-between gap-2 rounded-md px-3 py-2 text-sm text-[var(--wc-navy-dim)]"
                >
                  <span>{module.label}</span>
                  <span className="text-[10px] uppercase tracking-wide">{module.status}</span>
                </span>
              ),
            )}
          </nav>

          <div className="border-t border-white/10 px-5 py-4">
            <p className="text-sm font-semibold text-white">{user.name}</p>
            <p className="text-xs text-[var(--wc-navy-dim)]">{roleLabel}</p>
            <form action={logoutAction} className="mt-3">
              <button
                type="submit"
                className="rounded-md border border-white/20 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10"
              >
                Se déconnecter
              </button>
            </form>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-5 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Back-office
              </p>
              <h1 className="text-xl font-bold text-ink">{tenant.name}</h1>
            </div>
            <div className="text-right text-xs text-muted">
              <p>Tenant : {tenant.code}</p>
              <p>Rôle : {roleLabel}</p>
            </div>
          </header>
          <main className="flex-1 px-5 py-6">{children}</main>
        </div>
      </div>
    </TRPCProvider>
  );
}
