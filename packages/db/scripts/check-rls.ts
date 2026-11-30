import "dotenv/config";
import { sql } from "drizzle-orm";
import { createDatabase, withTenant } from "../src/client";
import { clients, tenants } from "../src/schema";

/**
 * Vérifie l'isolation RLS : avec `app.tenant_id = A`, on ne voit que les
 * données de A ; avec B, seulement celles de B.
 *
 * Prérequis : migrations + seed. Le rôle DB ne doit PAS avoir BYPASSRLS
 * (un superutilisateur contourne RLS : le test serait invalide).
 */

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL est requis.");
  process.exit(1);
}

const { db, client } = createDatabase(url);
const suffix = Date.now().toString(36);
const tenantBCode = `ENT-WASTECONNECT-RLS-${suffix}`;
let tenantAId: string | null = null;
let tenantBId: string | null = null;
let clientAId: string | null = null;
let clientBId: string | null = null;

try {
  const roleRows = await db.execute(
    sql`select current_user as role, rolbypassrls as bypass from pg_roles where rolname = current_user`,
  );
  const role = roleRows[0] as { role?: string; bypass?: boolean } | undefined;
  if (role?.bypass) {
    console.error(
      `RLS non testable : le rôle ${role.role ?? "?"} a BYPASSRLS. Utiliser un rôle applicatif non-propriétaire.`,
    );
    process.exitCode = 2;
  } else {
    const [tenantA] = await db
      .select({ id: tenants.id, code: tenants.code })
      .from(tenants)
      .where(sql`${tenants.code} = ${process.env.SEED_TENANT_CODE ?? "ENT-WASTECONNECT"}`)
      .limit(1);

    if (!tenantA) throw new Error("Tenant A absent : exécuter pnpm db:seed");
    tenantAId = tenantA.id;

    const [tenantB] = await db
      .insert(tenants)
      .values({ code: tenantBCode, name: "WasteConnect RLS Test", vertical: "dechets" })
      .returning({ id: tenants.id });
    if (!tenantB) throw new Error("Tenant B non créé");
    tenantBId = tenantB.id;

    const nameA = `RLS-A-${suffix}`;
    const nameB = `RLS-B-${suffix}`;

    const [createdA] = await withTenant(db, tenantA.id, (tx) =>
      tx
        .insert(clients)
        .values({ tenantId: tenantA.id, name: nameA, phone: "+237600000001" })
        .returning({ id: clients.id }),
    );
    const [createdB] = await withTenant(db, tenantB.id, (tx) =>
      tx
        .insert(clients)
        .values({ tenantId: tenantB.id, name: nameB, phone: "+237600000002" })
        .returning({ id: clients.id }),
    );

    clientAId = createdA?.id ?? null;
    clientBId = createdB?.id ?? null;

    const visibleA = await withTenant(db, tenantA.id, (tx) =>
      tx.select({ name: clients.name }).from(clients),
    );
    const visibleB = await withTenant(db, tenantB.id, (tx) =>
      tx.select({ name: clients.name }).from(clients),
    );

    const aSeesB = visibleA.some((row) => row.name === nameB);
    const bSeesA = visibleB.some((row) => row.name === nameA);
    const aSeesOwn = visibleA.some((row) => row.name === nameA);
    const bSeesOwn = visibleB.some((row) => row.name === nameB);

    if (aSeesB || bSeesA || !aSeesOwn || !bSeesOwn) {
      throw new Error(
        `RLS ÉCHEC — A voit B: ${aSeesB}, B voit A: ${bSeesA}, A voit A: ${aSeesOwn}, B voit B: ${bSeesOwn}`,
      );
    }

    console.log("RLS OK — isolation tenant vérifiée dans les deux sens.");
  }
} finally {
  try {
    if (clientAId && tenantAId) {
      await withTenant(db, tenantAId, (tx) =>
        tx.execute(sql`delete from clients where id = ${clientAId}`),
      );
    }
    if (clientBId && tenantBId) {
      await withTenant(db, tenantBId, (tx) =>
        tx.execute(sql`delete from clients where id = ${clientBId}`),
      );
    }
    if (tenantBId) {
      await db.execute(sql`delete from tenants where id = ${tenantBId}`);
    }
  } catch (cleanupError) {
    process.exitCode = 1;
    console.error(
      "Nettoyage RLS incomplet :",
      cleanupError instanceof Error ? cleanupError.message : cleanupError,
    );
  }
  await client.end();
}
