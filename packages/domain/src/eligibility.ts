import type { CollectorProfile, AssignmentRequest } from "./types";

/**
 * Éligibilité d'un collecteur — 02_REFERENTIEL_METIER.md §6.
 * Un collecteur n'est affectable que si les contrôles applicables sont satisfaits.
 * Aucune dérogation silencieuse : les blocages sont explicites et testés.
 */

export interface EligibilityResult {
  allowed: boolean;
  /** Blocages absolus. */
  reasons: string[];
  /** Points non bloquants à vérifier par l'exploitation. */
  warnings: string[];
}

export function evaluateCollectorEligibility(
  collector: CollectorProfile,
  request: AssignmentRequest,
): EligibilityResult {
  const reasons: string[] = [];
  const warnings: string[] = [];

  if (!collector.active) reasons.push("Compte collecteur inactif");
  if (!collector.documentsValid) reasons.push("Documents de vérification invalides");
  if (collector.availability === "unavailable") reasons.push("Collecteur indisponible");
  if (!collector.categories.includes(request.category)) {
    reasons.push("Catégorie de déchets non compatible");
  }
  if (!collector.zones.includes(request.zone)) {
    reasons.push("Zone de service non compatible");
  }

  if (
    typeof collector.capacityKg === "number" &&
    typeof request.estimatedWeightKg === "number" &&
    request.estimatedWeightKg > collector.capacityKg
  ) {
    reasons.push("Capacité insuffisante pour la quantité estimée");
  }

  if (collector.availability === "busy") {
    warnings.push("Collecteur chargé : vérifier la disponibilité réelle");
  }

  return { allowed: reasons.length === 0, reasons, warnings };
}
