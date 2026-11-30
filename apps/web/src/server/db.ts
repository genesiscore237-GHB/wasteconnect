import { createDatabase } from "@wasteconnect/db";
import { env } from "../env";

let cached: ReturnType<typeof createDatabase> | null = null;

/**
 * Connexion PostgreSQL unique côté serveur.
 * Aucun accès base n'est fait au build : l'erreur est levée à l'exécution.
 */
export function getDb() {
  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL manquant : voir docs/DB-SETUP.md");
  }
  if (!cached) {
    cached = createDatabase(env.DATABASE_URL);
  }
  return cached.db;
}
