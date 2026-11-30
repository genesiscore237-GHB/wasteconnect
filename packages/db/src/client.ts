import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

/**
 * Client PostgreSQL unique par processus.
 * `prepare: false` est requis avec les poolers Supabase (pgbouncer).
 * Le tenant est injecté par transaction via `set_config('app.tenant_id', ...)`.
 */
export function createDatabase(url: string) {
  const client = postgres(url, {
    max: 8,
    prepare: false,
    idle_timeout: 20,
    connect_timeout: 10,
  });
  const db = drizzle(client, { schema });
  return { db, client };
}

export type Database = ReturnType<typeof createDatabase>["db"];
export type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

/**
 * Exécute une fonction dans une transaction avec le tenant courant.
 * Les policies RLS (sql/rls.sql) filtrent sur `app.tenant_id`.
 */
export async function withTenant<T>(
  db: Database,
  tenantId: string,
  fn: (tx: Transaction) => Promise<T>,
): Promise<T> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.tenant_id', ${tenantId}, true)`);
    return fn(tx);
  });
}
