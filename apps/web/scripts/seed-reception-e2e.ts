import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import { hashSecret } from "@wasteconnect/auth";
import {
  createDatabase,
  missions,
  roles,
  userRoles,
  users,
  withTenant,
} from "@wasteconnect/db";
import { authenticateCredentials } from "../src/server/auth/service";
import { appRouter } from "../src/server/api/root";

/**
 * Fixture E2E réception : mission `to_verify` + destination catégorisée.
 * À exécuter sur une base de test, après migrations + seed.
 */
async function main() {
  const url = process.env.DATABASE_URL;
  const tenantCode = process.env.SEED_TENANT_CODE ?? "ENT-WASTECONNECT";
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!url) throw new Error("DATABASE_URL requis");
  if (!adminEmail || !adminPassword) {
    throw new Error("SEED_ADMIN_EMAIL et SEED_ADMIN_PASSWORD requis");
  }

  const { db, client } = createDatabase(url);
  const suffix = Date.now().toString(36);
  try {
    const adminAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: adminEmail,
      password: adminPassword,
    });
    if (!adminAuth.ok) throw new Error("Connexion admin impossible");
    const admin = appRouter.createCaller({
      session: {
        user: {
          id: adminAuth.user.id,
          email: adminAuth.user.email,
          name: adminAuth.user.name,
          tenantId: adminAuth.tenant.id,
          tenantCode: adminAuth.tenant.code,
          role: adminAuth.user.role,
          sessionId: adminAuth.session.id,
          sessionToken: adminAuth.sessionToken,
          tokenVersion: adminAuth.user.tokenVersion,
        },
        expires: adminAuth.session.expiresAt.toISOString(),
      },
    });

    const category = await admin.referentials.categories.create({
      code: `e2e-rec-cat-${suffix}`,
      name: "Catégorie E2E réception",
      hazardous: false,
    });
    const zone = await admin.referentials.zones.create({
      code: `e2e-rec-zone-${suffix}`,
      name: "Zone E2E réception",
    });
    const destination = await admin.referentials.destinations.create({
      name: `Destination E2E ${suffix}`,
      type: "dropoff",
      address: "Adresse destination E2E",
      capacityKg: 500,
      categoryIds: [category.id],
    });
    const clientRow = await admin.clients.create({
      type: "organization",
      name: `Client E2E réception ${suffix}`,
      email: `e2e-rec-client-${suffix}@wasteconnect.local`,
      phone: "+237600000300",
      notificationPreference: "email",
    });
    const request = await admin.requests.create({
      clientId: clientRow.id,
      categories: [category.id],
      estimatedQuantity: { value: 12, unit: "kg" },
      address: {
        zoneId: zone.id,
        city: "Yaoundé",
        district: "Mvan",
        description: "Adresse E2E réception",
      },
      slotDate: new Date().toISOString().slice(0, 10),
      slotWindow: "08:00-10:00",
    });
    await admin.requests.transition({ id: request.id, to: "qualification" });
    await admin.requests.transition({ id: request.id, to: "waiting_quote" });
    const quote = await admin.requests.createQuote({
      requestId: request.id,
      amountXaf: 7500,
      validUntil: new Date(Date.now() + 10 * 86_400_000)
        .toISOString()
        .slice(0, 10),
    });
    await admin.requests.sendQuote(quote.id);
    await admin.requests.respondQuote({
      quoteId: quote.id,
      decision: "accepted",
    });

    const [collectorRole] = await withTenant(
      db,
      adminAuth.tenant.id,
      (tx) =>
        tx
          .select({ id: roles.id })
          .from(roles)
          .where(
            and(
              eq(roles.tenantId, adminAuth.tenant.id),
              eq(roles.code, "collector"),
            ),
          )
          .limit(1),
    );
    if (!collectorRole) throw new Error("Rôle collector absent");

    const collectorEmail = `e2e-rec-collector-${suffix}@wasteconnect.local`;
    const passwordHash = await hashSecret("TestCollector2026!");
    const [collectorUser] = await withTenant(
      db,
      adminAuth.tenant.id,
      (tx) =>
        tx
          .insert(users)
          .values({
            tenantId: adminAuth.tenant.id,
            email: collectorEmail,
            name: "Collecteur E2E réception",
            passwordHash,
            role: "collector",
            active: true,
          })
          .returning({ id: users.id }),
    );
    if (!collectorUser) throw new Error("Utilisateur collecteur non créé");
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
    const mission = await admin.missions.assign({
      requestId: request.id,
      collectorId: collector.id,
      scheduledAt: new Date(Date.now() + 86_400_000).toISOString(),
    });
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .update(missions)
        .set({ status: "to_verify", updatedAt: new Date() })
        .where(eq(missions.id, mission.id)),
    );

    const fixture = {
      missionId: mission.id,
      reference: request.reference,
      destinationId: destination.id,
      destinationName: destination.name,
    };
    fs.writeFileSync(
      path.resolve(process.cwd(), ".e2e-reception.json"),
      `${JSON.stringify(fixture, null, 2)}\n`,
      "utf8",
    );
    console.log(JSON.stringify(fixture));
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
