import assert from "node:assert/strict";
import { and, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import type { Session } from "next-auth";
import {
  auditLogs,
  clientUsers,
  collectorCategories,
  collectors,
  collectorZones,
  createDatabase,
  destinationCategories,
  destinations,
  missionAssignments,
  missions,
  receptions,
  roles,
  sessions,
  userRoles,
  users,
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

function futureDate(days: number) {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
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
  const collectorEmail = `mission-collector-${suffix}@wasteconnect.local`;
  const incompatibleEmail = `mission-incompatible-${suffix}@wasteconnect.local`;
  const clientUserEmail = `mission-client-user-${suffix}@wasteconnect.local`;
  let tenantId: string | null = null;
  let collectorId: string | null = null;
  let incompatibleId: string | null = null;
  let missionId: string | null = null;
  let receptionId: string | null = null;
  let destinationId: string | null = null;
  const userIds: string[] = [];
  const clientPortalEmail = `mission-client-portal-${suffix}@wasteconnect.local`;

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
      code: `mis-cat-${suffix}`,
      name: "Catégorie mission test",
      hazardous: false,
    });
    const zone = await admin.referentials.zones.create({
      code: `mis-zone-${suffix}`,
      name: "Zone mission test",
    });
    const clientRow = await admin.clients.create({
      type: "organization",
      name: `Client mission ${suffix}`,
      email: `mission-client-${suffix}@wasteconnect.local`,
      phone: "+237600000100",
      notificationPreference: "email",
    });
    const clientPortalHash = await hashSecret("TestClient2026!");
    const [clientPortalUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: clientPortalEmail,
          name: "Client portail mission",
          passwordHash: clientPortalHash,
          role: "client",
          active: true,
        })
        .returning({ id: users.id }),
    );
    assert.ok(clientPortalUser, "Utilisateur portail client non créé");
    userIds.push(clientPortalUser.id);
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx.insert(clientUsers).values({
        userId: clientPortalUser.id,
        clientId: clientRow.id,
      }),
    );

    const request = await admin.requests.create({
      clientId: clientRow.id,
      categories: [category.id],
      estimatedQuantity: { value: 10, unit: "kg" },
      address: {
        zoneId: zone.id,
        city: "Yaoundé",
        district: "Bastos",
        description: "Adresse mission test",
      },
      slotDate: futureDate(3),
      slotWindow: "08:00-10:00",
    });

    await admin.requests.transition({ id: request.id, to: "qualification" });
    await admin.requests.transition({ id: request.id, to: "waiting_quote" });
    const quote = await admin.requests.createQuote({
      requestId: request.id,
      amountXaf: 10_000,
      validUntil: futureDate(15),
    });
    await admin.requests.sendQuote(quote.id);
    await admin.requests.respondQuote({
      quoteId: quote.id,
      decision: "accepted",
    });

    const [collectorRole] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .select({ id: roles.id })
        .from(roles)
        .where(and(eq(roles.tenantId, adminAuth.tenant.id), eq(roles.code, "collector")))
        .limit(1),
    );
    assert.ok(collectorRole, "Rôle collector absent");
    const hash = await hashSecret("TestCollector2026!");
    const [collectorUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: collectorEmail,
          name: "Collecteur Mission",
          passwordHash: hash,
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
        .values({ userId: collectorUser.id, roleId: collectorRole.id })
        .onConflictDoNothing(),
    );

    const collector = await admin.collectors.create({
      email: collectorEmail,
      capacityKg: 100,
      availability: "available",
      documentsValid: true,
      categoryIds: [category.id],
      zoneIds: [zone.id],
    });
    collectorId = collector.id;

    const eligible = await admin.missions.eligibleCollectors(request.id);
    const eligibleRow = eligible.find((row) => row.id === collector.id);
    assert.ok(eligibleRow);
    assert.equal(eligibleRow.allowed, true);

    const mission = await admin.missions.assign({
      requestId: request.id,
      collectorId: collector.id,
      scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
      notes: "Affectation test",
    });
    missionId = mission.id;
    assert.equal(mission.status, "assigned");
    const afterAssign = await admin.requests.byId(request.id);
    assert.equal(afterAssign.status, "to_plan");

    const missionDetail = await admin.missions.byId(mission.id);
    assert.equal(missionDetail.collectorEmail, collectorEmail);
    assert.equal(missionDetail.assignments.length, 1);

    let duplicateRefused = false;
    try {
      await admin.missions.assign({
        requestId: request.id,
        collectorId: collector.id,
        scheduledAt: new Date().toISOString(),
      });
    } catch (error) {
      duplicateRefused = error instanceof TRPCError && error.code === "BAD_REQUEST";
    }
    assert.equal(duplicateRefused, true, "Deuxième mission acceptée");

    const incompatibleHash = await hashSecret("TestCollector2026!");
    const [incompatibleUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: incompatibleEmail,
          name: "Collecteur Incompatible",
          passwordHash: incompatibleHash,
          role: "collector",
          active: true,
        })
        .returning({ id: users.id }),
    );
    assert.ok(incompatibleUser, "Utilisateur incompatible non créé");
    userIds.push(incompatibleUser.id);
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(userRoles)
        .values({ userId: incompatibleUser.id, roleId: collectorRole.id })
        .onConflictDoNothing(),
    );
    const incompatible = await admin.collectors.create({
      email: incompatibleEmail,
      availability: "available",
      documentsValid: true,
      categoryIds: [],
      zoneIds: [],
    });
    incompatibleId = incompatible.id;
    const eligibleAll = await admin.missions.eligibleCollectors(request.id);
    const incompatibleRow = eligibleAll.find((row) => row.id === incompatible.id);
    assert.ok(incompatibleRow);
    assert.equal(incompatibleRow.allowed, false);

    const clientHash = await hashSecret("TestClient2026!");
    const [clientUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: clientUserEmail,
          name: "Client mission refus",
          passwordHash: clientHash,
          role: "client",
          active: true,
        })
        .returning({ id: users.id }),
    );
    assert.ok(clientUser, "Utilisateur client mission non créé");
    userIds.push(clientUser.id);
    const clientAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: clientUserEmail,
      password: "TestClient2026!",
    });
    assert.equal(clientAuth.ok, true);
    const clientCaller = appRouter.createCaller({
      session: toSession(clientAuth),
    });
    let forbidden = false;
    try {
      await clientCaller.missions.list();
    } catch (error) {
      forbidden = error instanceof TRPCError && error.code === "FORBIDDEN";
    }
    assert.equal(forbidden, true, "Un client a pu lister les missions");

    const destination = await admin.referentials.destinations.create({
      name: `Destination mission ${suffix}`,
      type: "dropoff",
      address: "Zone industrielle test",
      capacityKg: 500,
      categoryIds: [category.id],
    });
    destinationId = destination.id;
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .update(missions)
        .set({ status: "to_verify", updatedAt: new Date() })
        .where(eq(missions.id, mission.id)),
    );

    let missingReasonRefused = false;
    try {
      await admin.receptions.create({
        missionId: mission.id,
        destinationId: destination.id,
        status: "refused",
      });
    } catch (error) {
      missingReasonRefused =
        error instanceof TRPCError && error.code === "BAD_REQUEST";
    }
    assert.equal(
      missingReasonRefused,
      true,
      "Réception refusée sans motif acceptée",
    );

    const rejectedCategory = await admin.referentials.categories.create({
      code: `mis-rejected-${suffix}`,
      name: "Catégorie non acceptée",
      hazardous: false,
    });
    await withTenant(db, adminAuth.tenant.id, async (tx) => {
      await tx
        .delete(destinationCategories)
        .where(eq(destinationCategories.destinationId, destination.id));
      await tx.insert(destinationCategories).values({
        destinationId: destination.id,
        categoryId: rejectedCategory.id,
      });
    });
    let destinationCategoryRefused = false;
    try {
      await admin.receptions.create({
        missionId: mission.id,
        destinationId: destination.id,
        status: "received",
        receivedQuantity: { value: 9, unit: "kg" },
      });
    } catch (error) {
      destinationCategoryRefused =
        error instanceof TRPCError &&
        error.code === "BAD_REQUEST" &&
        error.message.includes("destination");
    }
    assert.equal(
      destinationCategoryRefused,
      true,
      "Destination incompatible acceptée",
    );
    await withTenant(db, adminAuth.tenant.id, async (tx) => {
      await tx
        .delete(destinationCategories)
        .where(eq(destinationCategories.destinationId, destination.id));
      await tx.insert(destinationCategories).values({
        destinationId: destination.id,
        categoryId: category.id,
      });
    });

    const reception = await admin.receptions.create({
      missionId: mission.id,
      destinationId: destination.id,
      status: "received",
      receivedQuantity: { value: 9, unit: "kg" },
    });
    receptionId = reception.id;
    assert.equal(reception.status, "received");
    const validatedMission = await admin.missions.byId(mission.id);
    assert.equal(validatedMission.status, "validated");
    const receptionDetail = await admin.receptions.byId(reception.id);
    assert.equal(receptionDetail.destinationName, destination.name);
    const auditRows = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .select({ id: auditLogs.id })
        .from(auditLogs)
        .where(
          and(
            eq(auditLogs.entity, "reception"),
            eq(auditLogs.entityId, reception.id),
            eq(auditLogs.action, "RECEPTION_CREATED"),
          ),
        ),
    );
    assert.equal(auditRows.length, 1, "Audit de réception absent");

    const updatedReception = await admin.receptions.update({
      id: reception.id,
      destinationId: destination.id,
      status: "received_with_reserve",
      receivedQuantity: { value: 8, unit: "kg" },
      reserveReason: "Écart de quantité constaté",
    });
    assert.equal(updatedReception.status, "received_with_reserve");
    assert.equal(updatedReception.reserveReason, "Écart de quantité constaté");
    const updateAuditRows = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .select({ id: auditLogs.id })
        .from(auditLogs)
        .where(
          and(
            eq(auditLogs.entity, "reception"),
            eq(auditLogs.entityId, reception.id),
            eq(auditLogs.action, "RECEPTION_UPDATED"),
          ),
        ),
    );
    assert.equal(updateAuditRows.length, 1, "Audit de mise à jour absent");

    let cancellationRefused = false;
    try {
      await admin.receptions.update({
        id: reception.id,
        destinationId: destination.id,
        status: "refused",
        reserveReason: "Tentative d’annulation",
      });
    } catch (error) {
      cancellationRefused =
        error instanceof TRPCError && error.code === "BAD_REQUEST";
    }
    assert.equal(
      cancellationRefused,
      true,
      "Réception confirmée annulée par modification",
    );

    const portalAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: clientPortalEmail,
      password: "TestClient2026!",
    });
    assert.equal(portalAuth.ok, true);
    const portalCaller = appRouter.createCaller({
      session: toSession(portalAuth),
    });
    const alerts = await portalCaller.clientApp.alerts();
    assert.ok(
      alerts.some((alert) => alert.type === "reception_recorded"),
      "Notification de réception absente",
    );

    let duplicateReceptionRefused = false;
    try {
      await admin.receptions.create({
        missionId: mission.id,
        destinationId: destination.id,
        status: "received",
        receivedQuantity: { value: 9, unit: "kg" },
      });
    } catch (error) {
      duplicateReceptionRefused =
        error instanceof TRPCError && error.code === "BAD_REQUEST";
    }
    assert.equal(
      duplicateReceptionRefused,
      true,
      "Deuxième réception acceptée",
    );

    let receptionForbidden = false;
    try {
      await portalCaller.receptions.list();
    } catch (error) {
      receptionForbidden =
        error instanceof TRPCError && error.code === "FORBIDDEN";
    }
    assert.equal(receptionForbidden, true, "Un client a pu lister les réceptions");

    console.log(
      "Missions OK — éligibilité, affectation, historique, réception, refus doublon.",
    );
  } finally {
    if (tenantId) {
      await withTenant(db, tenantId, async (tx) => {
        if (receptionId) {
          await tx.delete(receptions).where(eq(receptions.id, receptionId));
        }
        if (missionId) {
          await tx
            .delete(missionAssignments)
            .where(eq(missionAssignments.missionId, missionId));
          await tx.delete(missions).where(eq(missions.id, missionId));
        }
        if (destinationId) {
          await tx.delete(destinations).where(eq(destinations.id, destinationId));
        }
        if (incompatibleId) {
          await tx
            .delete(collectorCategories)
            .where(eq(collectorCategories.collectorId, incompatibleId));
          await tx
            .delete(collectorZones)
            .where(eq(collectorZones.collectorId, incompatibleId));
          await tx.delete(collectors).where(eq(collectors.id, incompatibleId));
        }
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
      });
    }
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
