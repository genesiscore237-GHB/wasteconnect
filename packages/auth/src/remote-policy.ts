import type { Role } from "@wasteconnect/rbac";

/**
 * Politique 2FA — la charte exige TOTP pour tout accès distant / rôle sensible.
 * En SaaS, tous les accès sont distants : TOTP obligatoire pour les rôles
 * d'administration et d'exploitation. Les clients et collecteurs peuvent
 * l'activer, mais ne sont pas bloqués au MVP (à valider en recette).
 */
export const TOTP_REQUIRED_ROLES: readonly Role[] = ["admin", "operations", "support"];

export function requiresTotp(role: Role): boolean {
  return TOTP_REQUIRED_ROLES.includes(role);
}

export function totpSatisfied(
  user: { totpEnabled: boolean },
  role: Role,
): boolean {
  return !requiresTotp(role) || user.totpEnabled;
}
