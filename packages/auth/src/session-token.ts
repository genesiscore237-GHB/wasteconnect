import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Jeton de session opaque — jamais stocké en clair.
 * Le JWT NextAuth transporte le jeton brut ; la base ne stocke que son SHA-256.
 */

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function isValidSessionToken(token: string): boolean {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}

/** Comparaison en temps constant entre un jeton brut et un hash stocké. */
export function sessionTokenMatches(token: string, storedHash: string): boolean {
  const computed = Buffer.from(hashSessionToken(token), "hex");
  const expected = Buffer.from(storedHash, "hex");
  if (computed.length !== expected.length) return false;
  return timingSafeEqual(computed, expected);
}
