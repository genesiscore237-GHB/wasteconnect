import type { GenesisContext, GenesisSubscription } from "./schemas";

/**
 * Portes d'entitlement (pures) — pilotées par :
 *   GENESIS_ENFORCE_BILLING / GENESIS_ENFORCE_MODULES / GENESIS_ENFORCE_SEATS
 *   ("1" = application stricte, "0" ou absent = mode souple).
 */

export type EnforceFlag = boolean;

export function parseEnforceFlag(value: string | undefined | null): EnforceFlag {
  return value === "1" || value === "true";
}

/** Statuts d'abonnement bloquants (facturation). */
export const BLOCKING_SUBSCRIPTION_STATUSES = ["suspended", "cancelled"] as const;

export interface GateResult {
  allowed: boolean;
  /** Mode lecture seule imposé (pas un refus : l'app reste navigable). */
  readOnly: boolean;
  reason: string | null;
}

/** Porte facturation : abonnement actif/essai requis si enforcement. */
export function evalBillingGate(
  subscription: GenesisSubscription | null,
  enforce: EnforceFlag,
): GateResult {
  if (!enforce) return { allowed: true, readOnly: false, reason: null };
  if (subscription === null) {
    return { allowed: false, readOnly: false, reason: "Aucun abonnement actif" };
  }
  const blocked = (BLOCKING_SUBSCRIPTION_STATUSES as readonly string[]).includes(
    subscription.status,
  );
  return blocked
    ? { allowed: false, readOnly: false, reason: `Abonnement ${subscription.status}` }
    : { allowed: true, readOnly: false, reason: null };
}

/** Porte modules : le code module doit être activé chez Genesis si enforcement. */
export function evalModuleGate(
  moduleCode: string,
  context: GenesisContext | null,
  enforce: EnforceFlag,
): GateResult {
  if (!enforce || context === null) {
    return { allowed: true, readOnly: false, reason: null };
  }
  if (context.entitlements.modules.length === 0) {
    return { allowed: true, readOnly: false, reason: null };
  }
  if (!context.entitlements.modules.includes(moduleCode)) {
    return {
      allowed: false,
      readOnly: false,
      reason: `Module ${moduleCode} non inclus dans l'offre`,
    };
  }
  return { allowed: true, readOnly: false, reason: null };
}

/** Porte sièges : users actifs <= limite plan + sièges supplémentaires. */
export function evalSeatsGate(
  activeUserCount: number,
  context: GenesisContext | null,
  enforce: EnforceFlag,
): GateResult {
  if (!enforce || context === null) {
    return { allowed: true, readOnly: false, reason: null };
  }
  const limit = context.entitlements.limits.users;
  const extra = context.entitlements.limits.extraSeats;
  if (limit <= 0) return { allowed: true, readOnly: false, reason: null };
  if (activeUserCount > limit + extra) {
    return {
      allowed: false,
      readOnly: false,
      reason: `Limite d'utilisateurs atteinte (${limit}+${extra})`,
    };
  }
  return { allowed: true, readOnly: false, reason: null };
}

/** Mode lecture seule (compte suspendu/résilié côté Genesis) si enforcement. */
export function evalReadOnly(context: GenesisContext | null, enforce: EnforceFlag): boolean {
  return enforce && context !== null && context.entitlements.readOnly;
}
