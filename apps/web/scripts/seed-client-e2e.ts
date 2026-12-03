import "dotenv/config";
import { and, eq } from "drizzle-orm";
import { hashSecret } from "@wasteconnect/auth";
import {
  clients,
  clientUsers,
  createDatabase,
  roles,
  serviceZones,
  sessions,
  tenants,
  userRoles,
  users,
  wasteCategories,
  withTenant,
} from "@wasteconnect/db";

/**
 * Fixture E2E navigateur : compte client déterministe + un lieu de service.
 * À exécuter uniquement sur une base de test, après migrations + seed.
 * Variables : DATABASE_URL, E2E_CLIENT_EMAIL, E2E_CLIENT_PASSWORD,
 * SEED_TENANT_CODE (optionnel).
 */
const url = process.env.DATABASE_URL;
const email = process.env.E2E_CLIENT_EMAIL;
const password = process.env.E2E_CLIENT_PASSWORD;
const tenantCode = process.env.SEED_TENANT_CODE ?? "ENT-WASTECONNECT";
if (!url) throw new Error("DATABASE_URL requis");
if (!email || !password) {
  throw new Error("E2E_CLIENT_EMAIL et E2E_CLIENT_PASSWORD requis");
}

async function main() {
const dbUrl = url!;
const clientEmail = email!;
const clientPassword = password!;
const { db, client } = createDatabase(dbUrl);
try {
  const [tenant] = await db
    .select({ id: tenants.id })
    .from(tenants)
    .where(eq(tenants.code, tenantCode))
    .limit(1);
  if (!tenant) throw new Error("Tenant absent : exécuter pnpm db:seed");

  const passwordHash = await hashSecret(clientPassword);
  const tenantId = tenant.id;

  const result = await withTenant(db, tenantId, async (tx) => {
    const [user] = await tx
      .insert(users)
      .values({
        tenantId,
        email: clientEmail.toLowerCase(),
        name: "Client E2E",
        passwordHash,
        role: "client",
        active: true,
      })
      .onConflictDoUpdate({
        target: [users.tenantId, users.email],
        set: {
          name: "Client E2E",
          passwordHash,
          role: "client",
          active: true,
        },
      })
      .returning({ id: users.id });
    if (!user) throw new Error("Utilisateur E2E non créé");

    const links = await tx
      .select({ clientId: clientUsers.clientId })
      .from(clientUsers)
      .where(eq(clientUsers.userId, user.id));
    if (links.length > 1) {
      throw new Error("Utilisateur E2E lié à plusieurs clients");
    }

    let clientId = links[0]?.clientId;
    if (!clientId) {
      const [createdClient] = await tx
        .insert(clients)
        .values({
          tenantId,
          type: "organization",
          name: "Client E2E",
          phone: "+237699999999",
          email: clientEmail.toLowerCase(),
          notificationPreference: "email",
        })
        .returning({ id: clients.id });
      if (!createdClient) throw new Error("Client E2E non créé");
      clientId = createdClient.id;
      await tx.insert(clientUsers).values({ userId: user.id, clientId });
    }

    const [clientRole] = await tx
      .select({ id: roles.id })
      .from(roles)
      .where(and(eq(roles.tenantId, tenantId), eq(roles.code, "client")))
      .limit(1);
    if (!clientRole) throw new Error("Rôle client absent : exécuter pnpm db:seed");
    await tx
      .insert(userRoles)
      .values({ userId: user.id, roleId: clientRole.id })
      .onConflictDoNothing();
    await tx.delete(sessions).where(eq(sessions.userId, user.id));

    await tx
      .insert(wasteCategories)
      .values({
        tenantId,
        code: "e2e-cat",
        name: "Catégorie E2E",
        hazardous: false,
        active: true,
      })
      .onConflictDoUpdate({
        target: [wasteCategories.tenantId, wasteCategories.code],
        set: { active: true, name: "Catégorie E2E" },
      });
    await tx
      .insert(serviceZones)
      .values({ tenantId, code: "e2e-zone", name: "Zone E2E", active: true })
      .onConflictDoUpdate({
        target: [serviceZones.tenantId, serviceZones.code],
        set: { active: true, name: "Zone E2E" },
      });

    return { userId: user.id, clientId };
  });

  console.log(
    `Fixture E2E OK - utilisateur ${clientEmail} / client ${result.clientId} / tenant ${tenantId}`,
  );
} finally {
  await client.end();
}
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
