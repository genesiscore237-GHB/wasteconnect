import assert from "node:assert/strict";
import { and, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import type { Session } from "next-auth";
import {
  auditLogs,
  createDatabase,
  destinations,
  serviceZones,
  sessions,
  users,
  wasteCategories,
  withTenant,
} from "@wasteconnect/db";
import { hashSecret } from "@wasteconnect/auth";
import { authenticateCredentials, type AuthResult } from "../src/server/auth/service";
import { appRouter } from "../src/server/api/root";

/**
 * Test d'intégration des référentiels : create/list/update + refus client.
 * Prérequis : migrations + seed + SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD.
 */

type AuthSuccess = Extract<AuthResult, { ok: true }>;

function toSession(result: AuthSuccess): Session {
  return {
    user: {
      id: result.user.id,
      email: result.user.email,
      name: result.user.name,
      tenantId: result.tenant.id,
      tenantCode: result.tenant.code,
      role: result.user.role,
      sessionId: result.session.id,
      sessionToken: result.sessionToken,
      tokenVersion: result.user.tokenVersion,
    },
    expires: result.session.expiresAt.toISOString(),
  };
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL est requis.");

  const tenantCode = process.env.SEED_TENANT_CODE ?? "ENT-WASTECONNECT";
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    throw new Error("SEED_ADMIN_EMAIL et SEED_ADMIN_PASSWORD sont requis.");
  }

  const { db, client } = createDatabase(url);
  const suffix = Date.now().toString(36);
  const categoryCode = `check-cat-${suffix}`;
  const zoneCode = `check-zone-${suffix}`;
  const destinationName = `Check Destination ${suffix}`;
  const clientEmail = `referentials-check-${suffix}@wasteconnect.local`;

  let tenantId: string | null = null;
  let categoryId: string | null = null;
  let zoneId: string | null = null;
  let destinationId: string | null = null;
  let clientUserId: string | null = null;
  let adminUserId: string | null = null;

  try {
    const adminAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: adminEmail,
      password: adminPassword,
    });
    assert.equal(adminAuth.ok, true, "Connexion admin impossible");
    adminUserId = adminAuth.user.id;
    tenantId = adminAuth.tenant.id;

    const adminCaller = appRouter.createCaller({ session: toSession(adminAuth) });

    const category = await adminCaller.referentials.categories.create({
      code: categoryCode,
      name: "Catégorie de test",
      description: "Créée par check-referentials",
      hazardous: false,
    });
    categoryId = category.id;

    const zone = await adminCaller.referentials.zones.create({
      code: zoneCode,
      name: "Zone de test",
    });
    zoneId = zone.id;

    const destination = await adminCaller.referentials.destinations.create({
      name: destinationName,
      type: "dropoff",
      address: "Adresse de test",
      capacityKg: 500,
      categoryIds: [category.id],
    });
    destinationId = destination.id;

    const categories = await adminCaller.referentials.categories.list();
    assert.equal(
      categories.some((row) => row.id === categoryId),
      true,
      "Catégorie absente de la liste",
    );

    const updated = await adminCaller.referentials.categories.update({
      id: category.id,
      name: "Catégorie de test modifiée",
      description: "Mise à jour",
      prepInstructions: "Consignes",
      hazardous: false,
      active: true,
    });
    assert.equal(updated.name, "Catégorie de test modifiée");

    const auditRows = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .select({ id: auditLogs.id })
        .from(auditLogs)
        .where(
          and(
            eq(auditLogs.tenantId, adminAuth.tenant.id),
            eq(auditLogs.entityId, category.id),
          ),
        ),
    );
    assert.ok(auditRows.length >= 2, "Journal d'audit non écrit pour les référentiels");

    const zones = await adminCaller.referentials.zones.list();
    assert.equal(zones.some((row) => row.id === zoneId), true);

    const dests = await adminCaller.referentials.destinations.list();
    const destinationRow = dests.find((row) => row.id === destinationId);
    assert.ok(destinationRow, "Destination absente de la liste");
    assert.equal(destinationRow.categories.length, 1);
    assert.equal(destinationRow.categories[0]?.id, category.id);

    const updatedDestination =
      await adminCaller.referentials.destinations.update({
        id: destination.id,
        name: destinationName,
        type: "dropoff",
        address: "Adresse de test",
        capacityKg: 500,
        active: true,
        categoryIds: [],
      });
    assert.equal(updatedDestination.categoryIds.length, 0);

    const passwordHash = await hashSecret("TestClient2026!");
    const [clientUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: clientEmail,
          name: "Client Referentials Check",
          passwordHash,
          role: "client",
          active: true,
        })
        .returning({ id: users.id }),
    );
    clientUserId = clientUser?.id ?? null;
    assert.ok(clientUserId, "Utilisateur client non créé");

    const clientAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: clientEmail,
      password: "TestClient2026!",
    });
    assert.equal(clientAuth.ok, true, "Connexion client impossible");

    const clientCaller = appRouter.createCaller({ session: toSession(clientAuth) });
    let forbidden = false;
    try {
      await clientCaller.referentials.categories.list();
    } catch (error) {
      forbidden = error instanceof TRPCError && error.code === "FORBIDDEN";
    }
    assert.equal(forbidden, true, "Un client a pu lire les référentiels");

    console.log("Référentiels OK — CRUD admin, audit, refus client.");
  } finally {
    if (tenantId) {
      const ids = [clientUserId, adminUserId].filter((id): id is string => Boolean(id));
      await withTenant(db, tenantId, async (tx) => {
        if (categoryId) await tx.delete(wasteCategories).where(eq(wasteCategories.id, categoryId));
        if (zoneId) await tx.delete(serviceZones).where(eq(serviceZones.id, zoneId));
        if (destinationId) await tx.delete(destinations).where(eq(destinations.id, destinationId));
        if (ids.length > 0) {
          await tx.delete(sessions).where(inArray(sessions.userId, ids));
        }
        if (clientUserId) {
          await tx.delete(users).where(eq(users.id, clientUserId));
        }
      });
    }
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
