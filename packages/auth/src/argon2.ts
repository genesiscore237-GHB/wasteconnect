import { hash, verify } from "@node-rs/argon2";

/**
 * Hachage Argon2id (mots de passe) — paramètres OWASP :
 * mémoire 19 MiB, 2 passes, parallélisme 1. Le sel est intégré au hash.
 */

const ARGON2_OPTIONS = {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

export async function hashSecret(plain: string): Promise<string> {
  return hash(plain, ARGON2_OPTIONS);
}

/** Vérification en temps constant ; toute erreur de format renvoie false. */
export async function verifySecret(hashed: string, plain: string): Promise<boolean> {
  try {
    return await verify(hashed, plain);
  } catch {
    return false;
  }
}
