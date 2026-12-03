import Link from "next/link";
import { fr } from "@wasteconnect/i18n";
import { Badge } from "@/components/ui/badge";
import { statusTone } from "@/lib/request-labels";

export function formatDate(value: Date | string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value: Date | string | null | undefined) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatAmount(value: number | null | undefined) {
  if (value == null) return "—";
  return `${new Intl.NumberFormat("fr-FR").format(value)} ${fr.clientApp.common.fcfa}`;
}

export function statusLabel(status: string) {
  return (
    (fr.clientApp.status as Record<string, string>)[status] ?? status
  );
}

export function unitLabel(unit: string) {
  return (fr.clientApp.unit as Record<string, string>)[unit] ?? unit;
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${statusTone(status)}`}
    >
      {statusLabel(status)}
    </span>
  );
}

export function QuoteStatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={status === "accepted" ? "success" : status === "sent" ? "warning" : "neutral"}>
      {(fr.clientApp.quoteStatus as Record<string, string>)[status] ?? status}
    </Badge>
  );
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const tone =
    status === "reconciled"
      ? "success"
      : ["failed", "disputed", "rejected"].includes(status)
        ? "danger"
        : status === "refunded"
          ? "neutral"
          : "warning";
  return (
    <Badge tone={tone}>
      {(fr.clientApp.paymentStatus as Record<string, string>)[status] ?? status}
    </Badge>
  );
}

export function LoadingState({ label = fr.clientApp.common.loading }: { label?: string }) {
  return (
    <div className="flex flex-col gap-3 py-8" aria-live="polite">
      <div className="h-5 w-2/3 animate-pulse rounded bg-[var(--wc-surface-2)]" />
      <div className="h-24 animate-pulse rounded-xl bg-[var(--wc-surface-2)]" />
      <div className="h-24 animate-pulse rounded-xl bg-[var(--wc-surface-2)]" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function ErrorState({
  message = fr.clientApp.common.error,
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-xl border border-[var(--wc-crit)] bg-[var(--wc-crit-bg)] p-4">
      <p className="text-sm font-medium text-[var(--wc-crit-text)]">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 min-h-11 text-sm font-semibold text-[var(--wc-crit-text)] underline"
        >
          {fr.clientApp.common.retry}
        </button>
      ) : null}
    </div>
  );
}

export function RequestRow({
  request,
}: {
  request: {
    id: string;
    reference: string;
    status: string;
    slotDate: string | null;
    slotWindow: string | null;
    estimatedQuantity: string;
    quantityUnit: string;
    createdAt: Date | string;
    addressSnapshot: unknown;
  };
}) {
  const snapshot = (request.addressSnapshot ?? {}) as {
    city?: string | null;
    district?: string | null;
  };
  return (
    <Link
      href={`/espace-client/demandes/${request.id}`}
      className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4 transition-colors hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--wc-focus)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">{request.reference}</p>
          <p className="mt-0.5 text-xs text-muted">
            {snapshot.district ?? "—"}
            {snapshot.city ? ` · ${snapshot.city}` : ""}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
        <span>
          {request.estimatedQuantity} {unitLabel(request.quantityUnit)}
        </span>
        <span>
          {formatDate(request.slotDate)} · {request.slotWindow ?? "—"}
        </span>
      </div>
    </Link>
  );
}
