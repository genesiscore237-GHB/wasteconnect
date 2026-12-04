import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import type { Session } from "next-auth";
import {
  clientUsers,
  collectorCategories,
  collectors,
  collectorZones,
  createDatabase,
  missionAssignments,
  missions,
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
  const collectorEmail = `pwa-collector-${suffix}@wasteconnect.local`;
  let tenantId: string | null = null;
  let collectorId: string | null = null;
  let missionId: string | null = null;
  let collectorUserId: string | null = null;
  let clientUserId: string | null = null;
  let clientPortalEmail: string | null = null;

  try {
    const adminAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: adminEmail,
      password: adminPassword,
    });
    assert.equal(adminAuth.ok, true);
    tenantId = adminAuth.tenant.id;
    const admin = appRouter.createCaller({ session: toSession(adminAuth) });

    const category = await admin.referentials.categories.create({
      code: `pwa-cat-${suffix}`,
      name: "Catégorie PWA test",
      hazardous: false,
    });
    const zone = await admin.referentials.zones.create({
      code: `pwa-zone-${suffix}`,
      name: "Zone PWA test",
    });
    const clientRow = await admin.clients.create({
      type: "individual",
      name: `Client PWA ${suffix}`,
      phone: "+237600000200",
      notificationPreference: "email",
    });
    clientPortalEmail = `pwa-client-${suffix}@wasteconnect.local`;
    const clientPasswordHash = await hashSecret("TestClient2026!");
    const [clientUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: clientPortalEmail!,
          name: "Client PWA notifications",
          passwordHash: clientPasswordHash,
          role: "client",
          active: true,
        })
        .returning({ id: users.id }),
    );
    assert.ok(clientUser, "Utilisateur client portail non créé");
    clientUserId = clientUser.id;
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx.insert(clientUsers).values({
        userId: clientUser.id,
        clientId: clientRow.id,
      }),
    );
    const request = await admin.requests.create({
      clientId: clientRow.id,
      categories: [category.id],
      estimatedQuantity: { value: 5, unit: "kg" },
      address: {
        zoneId: zone.id,
        city: "Yaoundé",
        district: "Bastos",
        description: "Adresse PWA test",
      },
      slotDate: futureDate(2),
      slotWindow: "08:00-10:00",
    });
    await admin.requests.transition({ id: request.id, to: "qualification" });
    await admin.requests.transition({ id: request.id, to: "waiting_quote" });
    const quote = await admin.requests.createQuote({
      requestId: request.id,
      amountXaf: 5000,
      validUntil: futureDate(10),
    });
    await admin.requests.sendQuote(quote.id);
    await admin.requests.respondQuote({ quoteId: quote.id, decision: "accepted" });

    const [collectorRole] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .select({ id: roles.id })
        .from(roles)
        .where(eq(roles.code, "collector"))
        .limit(1),
    );
    assert.ok(collectorRole);
    const hash = await hashSecret("TestCollector2026!");
    const [user] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: collectorEmail,
          name: "Collecteur PWA",
          passwordHash: hash,
          role: "collector",
          active: true,
        })
        .returning({ id: users.id }),
    );
    assert.ok(user);
    collectorUserId = user.id;
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(userRoles)
        .values({ userId: user.id, roleId: collectorRole.id })
        .onConflictDoNothing(),
    );
    const collector = await admin.collectors.create({
      email: collectorEmail,
      capacityKg: 50,
      availability: "available",
      documentsValid: true,
      categoryIds: [category.id],
      zoneIds: [zone.id],
    });
    collectorId = collector.id;
    const mission = await admin.missions.assign({
      requestId: request.id,
      collectorId: collector.id,
      scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
    });
    missionId = mission.id;

    const collectorAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: collectorEmail,
      password: "TestCollector2026!",
    });
    assert.equal(collectorAuth.ok, true);
    const caller = appRouter.createCaller({ session: toSession(collectorAuth) });

    const me = await caller.collectorApp.me();
    assert.equal(me.collector.id, collector.id);
    const list = await caller.collectorApp.missions.listMine();
    assert.ok(list.some((row) => row.mission.id === mission.id));
    const detail = await caller.collectorApp.missions.byId(mission.id);
    assert.equal(detail.collectorId, collector.id);

    let otherMissionRefused = false;
    try {
      await caller.collectorApp.missions.byId(
        "00000000-0000-4000-8000-000000000000",
      );
    } catch (error) {
      otherMissionRefused =
        error instanceof TRPCError && error.code === "NOT_FOUND";
    }
    assert.equal(otherMissionRefused, true);

    const accepted = await caller.collectorApp.missions.respond({
      missionId: mission.id,
      decision: "accepted",
    });
    assert.equal(accepted.status, "accepted");
    const afterAccept = await caller.collectorApp.missions.byId(mission.id);
    assert.equal(afterAccept.status, "accepted");
    assert.equal(afterAccept.assignment?.status, "accepted");

    const started = await caller.collectorApp.missions.transition({
      missionId: mission.id,
      to: "en_route",
    });
    assert.equal(started.status, "en_route");

    const clientAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: clientPortalEmail!,
      password: "TestClient2026!",
    });
    assert.equal(clientAuth.ok, true);
    const clientCaller = appRouter.createCaller({
      session: toSession(clientAuth),
    });
    const alerts = await clientCaller.clientApp.alerts();
    assert.ok(
      alerts.some((alert) => alert.type === "mission_accepted"),
      "Notification de mission acceptée absente",
    );

    console.log(
      "PWA collecteur OK — liste, ownership, acceptation, notification et transition.",
    );
  } finally {
    if (tenantId) {
      await withTenant(db, tenantId, async (tx) => {
        if (missionId) {
          await tx
            .delete(missionAssignments)
            .where(eq(missionAssignments.missionId, missionId));
          await tx.delete(missions).where(eq(missions.id, missionId));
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
        if (collectorUserId) {
          await tx
            .delete(userRoles)
            .where(eq(userRoles.userId, collectorUserId));
          await tx.delete(sessions).where(eq(sessions.userId, collectorUserId));
          // L'utilisateur reste : audit_logs.actor_id est protégé en append-only.
        }
        if (clientUserId) {
          await tx
            .delete(clientUsers)
            .where(eq(clientUsers.userId, clientUserId));
          await tx.delete(sessions).where(eq(sessions.userId, clientUserId));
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
