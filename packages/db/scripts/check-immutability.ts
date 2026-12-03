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

async function expectHistoryRefusal(
  label: string,
  operation: "update" | "delete",
  tenantId: string,
): Promise<void> {
  try {
    await withTenant(db, tenantId, async (tx) => {
      const clientRows = await tx.execute(
        sql`insert into clients (tenant_id, name, phone)
            values (${tenantId}, ${`Hist Test ${Date.now()}`}, '+237600000000')
            returning id`,
      );
      const clientId = clientRows[0]?.id as string | undefined;
      if (!clientId) throw new Error("Client de test non créé");

      const requestRows = await tx.execute(
        sql`insert into requests
              (tenant_id, client_id, reference, status, estimated_quantity,
               quantity_unit, client_name_snapshot, client_phone_snapshot,
               address_snapshot)
            values (${tenantId}, ${clientId}, ${`HIST-${Date.now()}-${Math.random()}`},
              'submitted', 1, 'bag', 'Hist Test', '+237600000000', '{}'::jsonb)
            returning id`,
      );
      const requestId = requestRows[0]?.id as string | undefined;
      if (!requestId) throw new Error("Demande de test non créée");

      const historyRows = await tx.execute(
        sql`insert into request_status_history
              (tenant_id, request_id, from_status, to_status, visible_to_client)
            values (${tenantId}, ${requestId}, null, 'submitted', true)
            returning id`,
      );
      const historyId = historyRows[0]?.id as string | undefined;
      if (!historyId) throw new Error("Historique de test non créé");

      if (operation === "update") {
        await tx.execute(
          sql`update request_status_history set to_status = 'cancelled' where id = ${historyId}`,
        );
      } else {
        await tx.execute(
          sql`delete from request_status_history where id = ${historyId}`,
        );
      }
    });
    throw new Error(`ÉCHEC : ${label} n'a pas été refusé`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.startsWith("ÉCHEC")) throw error;
    console.log(`OK — ${label} refusé : ${message.split("\n")[0]}`);
  }
}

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
  await expectHistoryRefusal(
    "UPDATE request_status_history",
    "update",
    tenantId,
  );
  await expectHistoryRefusal(
    "DELETE request_status_history",
    "delete",
    tenantId,
  );

  console.log(
    "Immutabilité OK — audit_logs et request_status_history refusent UPDATE et DELETE.",
  );
} finally {
  await client.end();
}
