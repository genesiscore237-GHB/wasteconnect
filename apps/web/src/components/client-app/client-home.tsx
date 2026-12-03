"use client";

import Link from "next/link";
import { toast } from "sonner";
import { fr } from "@wasteconnect/i18n";
import { api } from "@/trpc/client";
import { Icon } from "@/components/icons";
import {
  ErrorState,
  LoadingState,
  RequestRow,
  StatusBadge,
  formatDate,
} from "@/components/client-app/client-ui";

const c = fr.clientApp;

export function ClientHome() {
  const me = api.clientApp.me.useQuery();
  const current = api.clientApp.requests.current.useQuery();
  const recent = api.clientApp.requests.listMine.useQuery();
  const alerts = api.clientApp.alerts.useQuery();
  const utils = api.useUtils();
  const markRead = api.clientApp.markAlertRead.useMutation({
    onSuccess: () => {
      toast.success(c.home.markedRead);
      void utils.clientApp.alerts.invalidate();
    },
    onError: (error) => toast.error(error.message || c.home.markReadError),
  });

  if (me.isLoading) return <LoadingState />;
  if (me.error) {
    return (
      <div className="px-4 py-6">
        <ErrorState message={me.error.message} onRetry={() => void me.refetch()} />
      </div>
    );
  }

  const currentRequest = current.data ?? null;
  const rows = (recent.data ?? []).slice(0, 3);

  return (
    <div className="px-4 pb-6 pt-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">
          {c.home.greeting} {me.data?.user.name ?? ""}
        </h1>
        <p className="mt-1 text-sm text-muted">{c.home.subtitle}</p>
      </header>

      <Link
        href="/espace-client/demandes/nouvelle"
        className="mt-5 flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-[var(--wc-navy)] px-5 py-4 text-[var(--wc-accent-ink)] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wc-focus)] focus-visible:ring-offset-2"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--wc-surface)] text-[var(--wc-navy)]">
            <Icon name="plus" className="h-5 w-5" />
          </span>
          <span className="text-sm font-semibold">{c.common.newRequest}</span>
        </span>
        <Icon name="arrowRight" className="h-5 w-5" />
      </Link>

      <section className="mt-6" aria-labelledby="current-request">
        <h2 id="current-request" className="text-base font-bold text-ink">
          {c.home.currentTitle}
        </h2>
        {current.isLoading ? (
          <LoadingState />
        ) : current.error ? (
          <ErrorState
            message={current.error.message}
            onRetry={() => void current.refetch()}
          />
        ) : currentRequest ? (
          <div className="mt-3 rounded-2xl border border-line bg-surface-2 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  {c.home.currentKicker}
                </p>
                <p className="mt-1 text-lg font-bold text-ink">
                  {currentRequest.reference}
                </p>
              </div>
              <StatusBadge status={currentRequest.status} />
            </div>
            <dl className="mt-4 grid gap-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{c.home.slot}</dt>
                <dd className="text-right font-medium text-ink">
                  {formatDate(currentRequest.slotDate)} ·{" "}
                  {currentRequest.slotWindow ?? "—"}
                </dd>
              </div>
            </dl>
            <Link
              href={`/espace-client/demandes/${currentRequest.id}`}
              className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent"
            >
              {c.home.track}
              <Icon name="chevronRight" className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-3 rounded-2xl border border-dashed border-line bg-surface p-5">
            <p className="text-sm font-semibold text-ink">{c.home.noCurrentTitle}</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              {c.home.noCurrentText}
            </p>
            <Link
              href="/espace-client/demandes/nouvelle"
              className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-accent"
            >
              {c.home.create}
            </Link>
          </div>
        )}
      </section>

      <section className="mt-7" aria-labelledby="alerts">
        <h2 id="alerts" className="text-base font-bold text-ink">
          {c.home.alertsTitle}
        </h2>
        {alerts.isLoading ? (
          <LoadingState />
        ) : alerts.error ? (
          <ErrorState message={alerts.error.message} />
        ) : (alerts.data ?? []).length === 0 ? (
          <p className="mt-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm text-muted">
            {c.home.noAlerts}
          </p>
        ) : (
          <ul className="mt-2 grid gap-2">
            {(alerts.data ?? []).map((alert) => (
              <li
                key={alert.id}
                className="rounded-xl border border-line bg-surface p-3"
              >
                <p className="text-sm font-semibold text-ink">{alert.title}</p>
                {alert.body ? (
                  <p className="mt-1 text-xs leading-relaxed text-muted">{alert.body}</p>
                ) : null}
                <p className="mt-1 text-2xs text-muted">
                  {formatDate(alert.createdAt)}
                </p>
                <button
                  type="button"
                  className="mt-2 min-h-11 text-sm font-semibold text-accent disabled:opacity-60"
                  disabled={markRead.isPending}
                  onClick={() => markRead.mutate(alert.id)}
                >
                  {c.home.markRead}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-7" aria-labelledby="recent-requests">
        <div className="flex items-center justify-between gap-3">
          <h2 id="recent-requests" className="text-base font-bold text-ink">
            {c.home.recentTitle}
          </h2>
          <Link
            href="/espace-client/demandes"
            className="flex min-h-11 items-center gap-1 text-xs font-semibold text-accent"
          >
            {c.common.seeAll}
            <Icon name="chevronRight" className="h-3.5 w-3.5" />
          </Link>
        </div>
        {recent.isLoading ? (
          <LoadingState />
        ) : recent.error ? (
          <ErrorState message={recent.error.message} />
        ) : rows.length === 0 ? (
          <p className="mt-2 rounded-xl border border-dashed border-line bg-surface px-4 py-4 text-sm text-muted">
            {c.home.emptyHistory}
          </p>
        ) : (
          <div className="mt-3 grid gap-2">
            {rows.map((row) => (
              <RequestRow key={row.id} request={row} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
