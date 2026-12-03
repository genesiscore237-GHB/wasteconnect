import "dotenv/config";
import { createDatabase, payments, withTenant } from "@wasteconnect/db";
import { authenticateCredentials } from "../src/server/auth/service";
import { appRouter } from "../src/server/api/root";

/**
 * Fixture E2E paiement : demande acceptée + paiement déclaré.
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
      code: `e2e-pay-cat-${suffix}`,
      name: "Catégorie E2E paiement",
      hazardous: false,
    });
    const zone = await admin.referentials.zones.create({
      code: `e2e-pay-zone-${suffix}`,
      name: "Zone E2E paiement",
    });
    const clientRow = await admin.clients.create({
      type: "individual",
      name: `Client Paiement E2E ${suffix}`,
      email: `e2e-pay-client-${suffix}@wasteconnect.local`,
      phone: "+237600000400",
      notificationPreference: "email",
    });
    const request = await admin.requests.create({
      clientId: clientRow.id,
      categories: [category.id],
      estimatedQuantity: { value: 4, unit: "kg" },
      address: {
        zoneId: zone.id,
        city: "Yaoundé",
        district: "Nlongkak",
        description: "Adresse E2E paiement",
      },
      slotDate: new Date().toISOString().slice(0, 10),
      slotWindow: "10:00-12:00",
    });
    await admin.requests.transition({ id: request.id, to: "qualification" });
    await admin.requests.transition({ id: request.id, to: "waiting_quote" });
    const quote = await admin.requests.createQuote({
      requestId: request.id,
      amountXaf: 9000,
      validUntil: new Date(Date.now() + 10 * 86_400_000)
        .toISOString()
        .slice(0, 10),
    });
    await admin.requests.sendQuote(quote.id);
    await admin.requests.respondQuote({
      quoteId: quote.id,
      decision: "accepted",
    });

    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx.insert(payments).values({
        tenantId: adminAuth.tenant.id,
        requestId: request.id,
        amountXaf: 9000,
        method: "mobile_money",
        status: "declared",
        reference: `E2E-PAY-${suffix}`,
        declaredBy: adminAuth.user.id,
        declaredAt: new Date(),
      }),
    );

    console.log(
      JSON.stringify({
        reference: request.reference,
        clientName: clientRow.name,
      }),
    );
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
