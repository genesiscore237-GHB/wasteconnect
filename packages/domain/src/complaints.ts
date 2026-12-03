import type { ComplaintStatus } from "@wasteconnect/contracts";

/**
 * Transitions de réclamation (référentiel §11).
 * La résolution est obligatoire avant `resolved`/`closed` ; la réouverture
 * exige un motif côté serveur.
 */
export const COMPLAINT_TRANSITIONS: Record<
  ComplaintStatus,
  readonly ComplaintStatus[]
> = {
  open: ["qualification", "assigned", "in_progress"],
  qualification: ["assigned", "in_progress", "waiting_info"],
  assigned: ["in_progress", "waiting_info"],
  in_progress: ["waiting_info", "resolved"],
  waiting_info: ["in_progress", "resolved"],
  resolved: ["closed", "in_progress"],
  closed: ["open"],
};

export function canTransitionComplaint(
  from: ComplaintStatus,
  to: ComplaintStatus,
): boolean {
  return COMPLAINT_TRANSITIONS[from].includes(to);
}

export function complaintRequiresResolution(to: ComplaintStatus): boolean {
  return to === "resolved" || to === "closed";
}

export function complaintRequiresReopenReason(from: ComplaintStatus, to: ComplaintStatus): boolean {
  return from === "closed" && to === "open";
}
