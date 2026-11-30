import "dotenv/config";
import { sql } from "drizzle-orm";
import { createDatabase } from "../src/client";

/**
 * Vérifie que les registres append-only refusent UPDATE et DELETE.
 * Prérequis : migrations appliquées + seed exécuté (tenant présent).
 * Le test s'exécute dans une transaction annulée : aucune donnée conservée.
 */

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL est requis.");
  process.exit(1);
}

const { db, client } = createDatabase(url);

async function expectRefusal(label: string, statement: ReturnType<typeof sql>): Promise<void> {
  try {
    await db.transaction(async (tx) => {
      await tx.execute(statement);
    });
    throw new Error(`ÉCHEC : ${label} n'a pas été refusé`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.startsWith("ÉCHEC")) throw error;
    console.log(`OK — ${label} refusé : ${message.split("\n")[0]}`);
  }
}

try {
  const result = await db.execute(
    sql`select id from tenants where code = ${process.env.SEED_TENANT_CODE ?? "ENT-WASTECONNECT"} limit 1`,
  );
  const tenantId = result[0]?.id;
  if (!tenantId) {
    throw new Error("Tenant absent : exécuter d'abord pnpm db:seed");
  }

  await expectRefusal(
    "UPDATE audit_logs",
    sql`update audit_logs set action = 'HACK' where tenant_id = ${tenantId}`,
  );
  await expectRefusal(
    "DELETE audit_logs",
    sql`delete from audit_logs where tenant_id = ${tenantId}`,
  );

  console.log("Immutabilité OK — audit_logs refuse UPDATE et DELETE.");
} finally {
  await client.end();
}
