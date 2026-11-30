export const REQUEST_STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  submitted: "Soumise",
  qualification: "À qualifier",
  waiting_info: "En attente d'informations",
  not_eligible: "Non éligible",
  waiting_quote: "En attente de proposition",
  quote_sent: "Proposition envoyée",
  accepted: "Acceptée",
  refused: "Refusée",
  to_plan: "À planifier / affecter",
  in_progress: "En cours",
  partially_done: "Partiellement réalisée",
  done: "Réalisée",
  cancelled: "Annulée",
  closed: "Clôturée",
};

export const QUANTITY_UNIT_LABELS: Record<string, string> = {
  bag: "Sac",
  container: "Contenant",
  m3: "m³",
  kg: "kg",
  unit: "Unité",
};

export const CLIENT_TYPE_LABELS: Record<string, string> = {
  individual: "Particulier",
  organization: "Organisation",
};

export function statusTone(status: string): string {
  if (["accepted", "to_plan", "done", "closed"].includes(status)) {
    return "bg-[var(--wc-success-bg)] text-[var(--wc-success-text)]";
  }
  if (["refused", "not_eligible", "cancelled"].includes(status)) {
    return "bg-[var(--wc-crit-bg)] text-[var(--wc-crit-text)]";
  }
  if (["waiting_info", "waiting_quote", "quote_sent"].includes(status)) {
    return "bg-[var(--wc-warn-bg)] text-[var(--wc-warn-text)]";
  }
  return "bg-[var(--wc-surface-2)] text-muted";
}
