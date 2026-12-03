"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

export function LoginForm({
  defaultTenantCode,
  callbackUrl = "/login/continue",
}: {
  defaultTenantCode: string;
  callbackUrl?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    const form = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      email: String(form.get("email") ?? ""),
      password: String(form.get("password") ?? ""),
      tenantCode: String(form.get("tenantCode") ?? ""),
      redirect: false,
      callbackUrl,
    });

    if (!result || result.error) {
      setError(
        "Connexion refusée. Vérifiez vos identifiants ou l'état de votre compte.",
      );
      setPending(false);
      return;
    }

    window.location.href = result.url ?? callbackUrl;
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm font-medium text-ink">
        Code tenant
        <input
          name="tenantCode"
          defaultValue={defaultTenantCode}
          required
          autoComplete="organization"
          className="rounded-md border border-line bg-surface px-3 py-2 text-base font-normal text-ink"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-ink">
        E-mail
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="rounded-md border border-line bg-surface px-3 py-2 text-base font-normal text-ink"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium text-ink">
        Mot de passe
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          minLength={12}
          className="rounded-md border border-line bg-surface px-3 py-2 text-base font-normal text-ink"
        />
      </label>

      {error ? (
        <p role="alert" className="rounded-md bg-[var(--wc-crit-bg)] px-3 py-2 text-sm text-[var(--wc-crit-text)]">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
