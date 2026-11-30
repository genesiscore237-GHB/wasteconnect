/**
 * Politique de mot de passe — SECURITE-ALIGNEMENT v1.1.
 * Distance minimale 12 pour les comptes distants. Les PIN courts restent
 * réservés à un usage local restreint (non implémenté ici).
 */

export interface PasswordPolicy {
  minLength: number;
  requireUpper: boolean;
  requireLower: boolean;
  requireDigit: boolean;
  requireSpecial: boolean;
}

export const DEFAULT_PASSWORD_POLICY: PasswordPolicy = {
  minLength: 12,
  requireUpper: true,
  requireLower: true,
  requireDigit: true,
  requireSpecial: true,
};

export interface PasswordValidation {
  ok: boolean;
  errors: string[];
}

export function validatePassword(
  password: string,
  policy: PasswordPolicy = DEFAULT_PASSWORD_POLICY,
): PasswordValidation {
  const errors: string[] = [];
  if (password.length < policy.minLength) {
    errors.push(`Longueur minimale : ${policy.minLength} caractères`);
  }
  if (policy.requireUpper && !/[A-Z]/.test(password)) {
    errors.push("Au moins une majuscule requise");
  }
  if (policy.requireLower && !/[a-z]/.test(password)) {
    errors.push("Au moins une minuscule requise");
  }
  if (policy.requireDigit && !/[0-9]/.test(password)) {
    errors.push("Au moins un chiffre requis");
  }
  if (policy.requireSpecial && !/[^A-Za-z0-9]/.test(password)) {
    errors.push("Au moins un caractère spécial requis");
  }
  return { ok: errors.length === 0, errors };
}
