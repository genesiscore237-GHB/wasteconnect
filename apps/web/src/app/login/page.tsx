import Link from "next/link";
import { env } from "@/env";
import { LoginForm } from "./login-form";

const REASON_MESSAGES: Record<string, string> = {
  session_revoked: "Votre session a été révoquée. Reconnectez-vous.",
  session_expired: "Votre session a expiré. Reconnectez-vous.",
  session_idle: "Votre session a expiré après inactivité. Reconnectez-vous.",
  session_token_invalid: "Session invalide. Reconnectez-vous.",
  user_inactive: "Compte désactivé. Contactez l'administrateur.",
  token_version_mismatch: "Session invalidée. Reconnectez-vous.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const reason = typeof params.reason === "string" ? params.reason : null;
  const message = reason ? REASON_MESSAGES[reason] : null;
  const requestedNext =
    typeof params.next === "string" && params.next.startsWith("/") && !params.next.startsWith("//")
      ? params.next
      : null;
  const callbackUrl = requestedNext ?? "/login/continue";

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-6 px-6 py-12">
      <header className="flex flex-col gap-2">
        <Link href="/" className="text-sm font-medium text-accent hover:underline">
          ← WasteConnect
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Connexion</h1>
        <p className="text-sm leading-relaxed text-muted">
          Accès réservé aux comptes autorisés. Une seule session active par compte.
        </p>
      </header>

      {message ? (
        <p className="rounded-md bg-[var(--wc-warn-bg)] px-3 py-2 text-sm text-[var(--wc-warn-text)]">
          {message}
        </p>
      ) : null}

      <section className="rounded-xl border border-line bg-surface p-6 shadow-sm">
        <LoginForm
          defaultTenantCode={env.GENESIS_TENANT_CODE}
          callbackUrl={callbackUrl}
        />
      </section>

      <p className="text-xs leading-relaxed text-muted">
        Les identifiants sont vérifiés côté serveur. Aucun mot de passe n'est stocké en
        clair ; le hachage utilisé est Argon2id.
      </p>
    </main>
  );
}
