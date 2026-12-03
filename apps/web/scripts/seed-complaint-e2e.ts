import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { createDatabase, complaints, withTenant } from "@wasteconnect/db";
import { authenticateCredentials } from "../src/server/auth/service";
import { appRouter } from "../src/server/api/root";

/**
 * Fixture E2E réclamation : client + réclamation ouverte.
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
  const subject = `Réclamation E2E ${suffix}`;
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

    const clientRow = await admin.clients.create({
      type: "individual",
      name: `Client Réclamation E2E ${suffix}`,
      email: `e2e-complaint-${suffix}@wasteconnect.local`,
      phone: "+237600000500",
      notificationPreference: "email",
    });

    const [complaint] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(complaints)
        .values({
          tenantId: adminAuth.tenant.id,
          clientId: clientRow.id,
          subject,
          description:
            "Signalement E2E : le client demande un suivi de sa collecte.",
          status: "open",
          priority: "normal",
          createdBy: adminAuth.user.id,
        })
        .returning({ id: complaints.id }),
    );
    if (!complaint) throw new Error("Réclamation E2E non créée");

    const fixture = { complaintId: complaint.id, subject };
    fs.writeFileSync(
      path.resolve(process.cwd(), ".e2e-complaint.json"),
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
