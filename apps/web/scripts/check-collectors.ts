import assert from "node:assert/strict";
import { and, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import type { Session } from "next-auth";
import {
  collectorCategories,
  collectors,
  collectorZones,
  createDatabase,
  roles,
  serviceZones,
  sessions,
  userRoles,
  users,
  wasteCategories,
  withTenant,
} from "@wasteconnect/db";
import { hashSecret } from "@wasteconnect/auth";
import {
  authenticateCredentials,
  type AuthResult,
} from "../src/server/auth/service";
import { appRouter } from "../src/server/api/root";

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
  if (!url) throw new Error("DATABASE_URL est requis");
  const tenantCode = process.env.SEED_TENANT_CODE ?? "ENT-WASTECONNECT";
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) {
    throw new Error("SEED_ADMIN_EMAIL et SEED_ADMIN_PASSWORD requis");
  }

  const { db, client } = createDatabase(url);
  const suffix = Date.now().toString(36);
  const collectorEmail = `collector-${suffix}@wasteconnect.local`;
  const clientEmail = `collector-client-${suffix}@wasteconnect.local`;
  let tenantId: string | null = null;
  let collectorId: string | null = null;
  let categoryId: string | null = null;
  let zoneId: string | null = null;
  const userIds: string[] = [];

  try {
    const adminAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: adminEmail,
      password: adminPassword,
    });
    assert.equal(adminAuth.ok, true, "Connexion admin impossible");
    tenantId = adminAuth.tenant.id;
    const admin = appRouter.createCaller({ session: toSession(adminAuth) });

    const category = await admin.referentials.categories.create({
      code: `col-cat-${suffix}`,
      name: "Catégorie collecteur test",
      hazardous: false,
    });
    categoryId = category.id;
    const zone = await admin.referentials.zones.create({
      code: `col-zone-${suffix}`,
      name: "Zone collecteur test",
    });
    zoneId = zone.id;

    const [clientRole] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .select({ id: roles.id })
        .from(roles)
        .where(and(eq(roles.tenantId, adminAuth.tenant.id), eq(roles.code, "collector")))
        .limit(1),
    );
    assert.ok(clientRole, "Rôle collector absent");

    const passwordHash = await hashSecret("TestCollector2026!");
    const [collectorUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: collectorEmail,
          name: "Collecteur Test",
          passwordHash,
          role: "collector",
          active: true,
        })
        .returning({ id: users.id }),
    );
    assert.ok(collectorUser, "Utilisateur collecteur non créé");
    userIds.push(collectorUser.id);
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(userRoles)
        .values({ userId: collectorUser.id, roleId: clientRole.id })
        .onConflictDoNothing(),
    );

    const created = await admin.collectors.create({
      email: collectorEmail,
      capacityKg: 120,
      availability: "available",
      documentsValid: true,
      categoryIds: [category.id],
      zoneIds: [zone.id],
    });
    collectorId = created.id;

    const list = await admin.collectors.list();
    assert.ok(list.some((row) => row.id === created.id));
    const detail = await admin.collectors.byId(created.id);
    assert.equal(detail.email, collectorEmail);
    assert.equal(detail.categories.length, 1);
    assert.equal(detail.zones.length, 1);
    assert.equal(detail.active, true);

    let duplicateRefused = false;
    try {
      await admin.collectors.create({
        email: collectorEmail,
        availability: "available",
        documentsValid: false,
        categoryIds: [],
        zoneIds: [],
      });
    } catch (error) {
      duplicateRefused = error instanceof TRPCError && error.code === "BAD_REQUEST";
    }
    assert.equal(duplicateRefused, true, "Doublon collecteur accepté");

    let invalidCategoryRefused = false;
    try {
      await admin.collectors.update({
        id: created.id,
        capacityKg: 80,
        availability: "busy",
        documentsValid: false,
        active: true,
        categoryIds: ["00000000-0000-4000-8000-000000000000"],
        zoneIds: [zone.id],
      });
    } catch (error) {
      invalidCategoryRefused =
        error instanceof TRPCError && error.code === "BAD_REQUEST";
    }
    assert.equal(
      invalidCategoryRefused,
      true,
      "Catégorie invalide acceptée",
    );

    const updated = await admin.collectors.update({
      id: created.id,
      capacityKg: 80,
      availability: "busy",
      documentsValid: false,
      active: false,
      categoryIds: [],
      zoneIds: [zone.id],
    });
    assert.equal(updated.active, false);
    assert.equal(updated.availability, "busy");

    const clientHash = await hashSecret("TestClient2026!");
    const [clientUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: clientEmail,
          name: "Client test refus",
          passwordHash: clientHash,
          role: "client",
          active: true,
        })
        .returning({ id: users.id }),
    );
    assert.ok(clientUser, "Utilisateur client non créé");
    userIds.push(clientUser.id);
    const clientAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: clientEmail,
      password: "TestClient2026!",
    });
    assert.equal(clientAuth.ok, true);
    const clientCaller = appRouter.createCaller({ session: toSession(clientAuth) });
    let forbidden = false;
    try {
      await clientCaller.collectors.list();
    } catch (error) {
      forbidden = error instanceof TRPCError && error.code === "FORBIDDEN";
    }
    assert.equal(forbidden, true, "Un client a pu lister les collecteurs");

    console.log(
      "Collecteurs OK — création, liste, fiche, catégories/zones, refus doublon et refus client.",
    );
  } finally {
    if (tenantId) {
      await withTenant(db, tenantId, async (tx) => {
        if (collectorId) {
          await tx
            .delete(collectorCategories)
            .where(eq(collectorCategories.collectorId, collectorId));
          await tx
            .delete(collectorZones)
            .where(eq(collectorZones.collectorId, collectorId));
          await tx.delete(collectors).where(eq(collectors.id, collectorId));
        }
        if (userIds.length > 0) {
          await tx.delete(userRoles).where(inArray(userRoles.userId, userIds));
          await tx.delete(sessions).where(inArray(sessions.userId, userIds));
          await tx.delete(users).where(inArray(users.id, userIds));
        }
        if (zoneId) await tx.delete(serviceZones).where(eq(serviceZones.id, zoneId));
        if (categoryId) {
          await tx
            .delete(wasteCategories)
            .where(eq(wasteCategories.id, categoryId));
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
