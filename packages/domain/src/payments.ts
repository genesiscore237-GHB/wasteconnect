import type { PaymentStatus, RequestStatus } from "@wasteconnect/contracts";

/**
 * Règles de paiement — 02_REFERENTIEL_METIER.md §10.
 * Un paiement déclaré n'est jamais confirmé avant rapprochement.
 */

export const PAYABLE_REQUEST_STATUSES: readonly RequestStatus[] = [
  "accepted",
  "to_plan",
  "in_progress",
  "partially_done",
  "done",
];

export function canDeclarePayment(requestStatus: RequestStatus): boolean {
  return PAYABLE_REQUEST_STATUSES.includes(requestStatus);
}

/** Seul un paiement rapproché est considéré comme confirmé. */
export function isPaymentConfirmed(status: PaymentStatus): boolean {
  return status === "reconciled";
}

export function assertPaymentReconciledBeforeConfirmation(status: PaymentStatus): void {
  if (!isPaymentConfirmed(status)) {
    throw new Error(
      `Paiement non confirmable : statut ${status}. Un rapprochement est obligatoire.`,
    );
  }
}

/** Un paiement contesté ou échoué ne doit jamais être présenté comme encaissé. */
export function mustStayUnconfirmed(status: PaymentStatus): boolean {
  return status === "declared" || status === "partial" || status === "failed" || status === "disputed";
}
