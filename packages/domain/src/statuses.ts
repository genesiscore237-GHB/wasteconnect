import type { MissionStatus, PaymentStatus, RequestStatus } from "@wasteconnect/contracts";

/**
 * Machines à états — proposition issue du 02_REFERENTIEL_METIER.md §5→§10.
 * Toute transition non listée est refusée côté serveur.
 * Les statuts et transitions restent à valider en recette (QUESTIONS.md).
 */

export const REQUEST_TRANSITIONS: Record<RequestStatus, readonly RequestStatus[]> = {
  draft: ["submitted", "cancelled"],
  submitted: ["qualification", "waiting_info", "not_eligible", "cancelled"],
  qualification: ["waiting_quote", "waiting_info", "not_eligible", "to_plan", "cancelled"],
  waiting_info: ["qualification", "cancelled"],
  not_eligible: ["closed", "cancelled"],
  waiting_quote: ["quote_sent", "cancelled"],
  quote_sent: ["accepted", "refused", "waiting_quote", "cancelled"],
  accepted: ["to_plan", "cancelled"],
  refused: ["closed", "cancelled"],
  to_plan: ["in_progress", "cancelled"],
  in_progress: ["partially_done", "done", "cancelled"],
  partially_done: ["done", "closed", "cancelled"],
  done: ["closed"],
  cancelled: ["closed"],
  closed: [],
};

export const MISSION_TRANSITIONS: Record<MissionStatus, readonly MissionStatus[]> = {
  to_assign: ["assigned", "cancelled"],
  assigned: ["waiting_response", "cancelled"],
  waiting_response: ["accepted", "refused", "to_assign", "cancelled"],
  refused: ["to_assign", "cancelled"],
  accepted: ["en_route", "on_site", "collecting", "cancelled"],
  en_route: ["on_site", "collecting", "failed", "cancelled"],
  on_site: ["collecting", "failed", "cancelled"],
  collecting: ["partially_done", "collected", "failed", "cancelled"],
  partially_done: ["to_verify", "collected", "cancelled"],
  collected: ["to_verify", "validated", "cancelled"],
  failed: ["to_verify", "to_assign", "cancelled"],
  to_verify: ["validated", "to_assign", "cancelled"],
  validated: [],
  cancelled: [],
};

export const PAYMENT_TRANSITIONS: Record<PaymentStatus, readonly PaymentStatus[]> = {
  pending: ["declared", "failed", "disputed"],
  declared: ["reconciled", "partial", "failed", "disputed"],
  partial: ["reconciled", "failed", "disputed"],
  failed: ["declared", "disputed"],
  disputed: ["declared", "reconciled", "refunded"],
  reconciled: ["refunded"],
  refunded: [],
};

export function canTransition<T extends string>(
  transitions: Record<T, readonly T[]>,
  from: T,
  to: T,
): boolean {
  return transitions[from].includes(to);
}

export function assertTransition<T extends string>(
  transitions: Record<T, readonly T[]>,
  from: T,
  to: T,
  label: string,
): void {
  if (!canTransition(transitions, from, to)) {
    throw new Error(`Transition ${label} refusée : ${from} → ${to}`);
  }
}

export function canTransitionRequest(from: RequestStatus, to: RequestStatus): boolean {
  return canTransition(REQUEST_TRANSITIONS, from, to);
}

export function canTransitionMission(from: MissionStatus, to: MissionStatus): boolean {
  return canTransition(MISSION_TRANSITIONS, from, to);
}

export function canTransitionPayment(from: PaymentStatus, to: PaymentStatus): boolean {
  return canTransition(PAYMENT_TRANSITIONS, from, to);
}
