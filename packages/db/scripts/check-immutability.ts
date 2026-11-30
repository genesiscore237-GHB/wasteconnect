import "dotenv/config";
import { sql } from "drizzle-orm";
import { createDatabase, withTenant } from "../src/client";

/**
 * Vérifie que les registres append-only refusent UPDATE et DELETE.
 * Prérequis : migrations appliquées + seed exécuté (tenant présent).
 * Chaque test insère une ligne de test puis tente l'opération interdite dans
 * une transaction annulée : aucune donnée n'est conservée.
 */

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL est requis.");
  process.exit(1);
}

const { db, client } = createDatabase(url);

async function expectRefusal(
  label: string,
  operation: "update" | "delete",
  tenantId: string,
): Promise<void> {
  try {
    await withTenant(db, tenantId, async (tx) => {
      const rows = await tx.execute(
        sql`insert into audit_logs (tenant_id, action, entity)
            values (${tenantId}, 'TEST_IMMUTABILITY', 'test')
            returning id`,
      );
      const id = rows[0]?.id;
      if (!id) throw new Error("Ligne de test non créée");

      if (operation === "update") {
        await tx.execute(sql`update audit_logs set action = 'HACK' where id = ${id}`);
      } else {
        await tx.execute(sql`delete from audit_logs where id = ${id}`);
      }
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
  const tenantId = result[0]?.id as string | undefined;
  if (!tenantId) {
    throw new Error("Tenant absent : exécuter d'abord pnpm db:seed");
  }

  await expectRefusal("UPDATE audit_logs", "update", tenantId);
  await expectRefusal("DELETE audit_logs", "delete", tenantId);

  console.log("Immutabilité OK — audit_logs refuse UPDATE et DELETE.");
} finally {
  await client.end();
}
