import { ROLE_LABELS } from "@wasteconnect/rbac";
import { requireSession } from "@/server/auth/guard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { user, tenant, session, roles } = await requireSession();
  const roleLabel = roles.map((role) => ROLE_LABELS[role]).join(" · ");

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h2 className="text-2xl font-bold text-ink">Bonjour, {user.name}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Vous êtes connecté au back-office de <strong>{tenant.name}</strong> ({tenant.code}).
          Cette page est le socle réel du back-office : elle vérifie la session en base,
          le tenant, le rôle et la version de jeton à chaque chargement.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Tenant</p>
          <p className="mt-2 text-lg font-semibold text-ink">{tenant.name}</p>
          <p className="text-sm text-muted">{tenant.code}</p>
        </article>
        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Rôle</p>
          <p className="mt-2 text-lg font-semibold text-ink">{roleLabel}</p>
          <p className="text-sm text-muted">Permissions vérifiées côté serveur</p>
        </article>
        <article className="rounded-xl border border-line bg-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Session</p>
          <p className="mt-2 text-lg font-semibold text-ink">
            {session.revokedAt ? "Révoquée" : "Active"}
          </p>
          <p className="text-sm text-muted">
            Expire le {session.expiresAt.toLocaleString("fr-FR")}
          </p>
        </article>
      </section>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h3 className="text-lg font-semibold text-ink">Socle P1b livré</h3>
        <ul className="mt-3 grid gap-2 text-sm text-muted sm:grid-cols-2">
          <li>• NextAuth v5 + credentials serveur</li>
          <li>• Session PostgreSQL, 1 seule active</li>
          <li>• Verrouillage 5 échecs / 15 min</li>
          <li>• Argon2id + jeton de session haché</li>
          <li>• `tokenVersion` + révocation</li>
          <li>• Guards RBAC serveur</li>
          <li>• Contexte tenant injecté</li>
          <li>• Déconnexion avec révocation</li>
        </ul>
      </section>

      <section className="rounded-xl border border-line bg-surface p-6">
        <h3 className="text-lg font-semibold text-ink">Prochaines étapes</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Les modules métier du back-office arrivent dans l'ordre du plan : référentiels
          (catégories, zones, destinations), clients, demandes, devis, missions, paiements,
          réclamations, rapports. Aucune donnée métier n'est simulée sur cette page.
        </p>
      </section>
    </div>
  );
}
