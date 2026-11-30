import assert from "node:assert/strict";
import { and, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import type { Session } from "next-auth";
import {
  addresses,
  auditLogs,
  clients,
  createDatabase,
  quotes,
  requestCategories,
  requests,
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
 * Test d'intégration clients + demandes + devis.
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

function futureDate(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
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
  const categoryCode = `req-cat-${suffix}`;
  const zoneCode = `req-zone-${suffix}`;
  const clientEmail = `req-client-${suffix}@wasteconnect.local`;
  const portalEmail = `req-portal-${suffix}@wasteconnect.local`;

  let tenantId: string | null = null;
  let categoryId: string | null = null;
  let zoneId: string | null = null;
  let clientId: string | null = null;
  let addressId: string | null = null;
  let requestId: string | null = null;
  let quoteId: string | null = null;
  let adminUserId: string | null = null;
  let portalUserId: string | null = null;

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
      name: "Catégorie demande test",
      hazardous: false,
    });
    categoryId = category.id;

    const zone = await adminCaller.referentials.zones.create({
      code: zoneCode,
      name: "Zone Demande Test",
    });
    zoneId = zone.id;

    const clientRow = await adminCaller.clients.create({
      type: "organization",
      name: `Client Demande ${suffix}`,
      email: clientEmail,
      phone: "+237600000000",
      notificationPreference: "email",
      contactName: "Contact Test",
      contactRole: "Responsable",
    });
    clientId = clientRow.id;

    const created = await adminCaller.requests.create({
      clientId: clientRow.id,
      categories: [category.id],
      estimatedQuantity: { value: 3, unit: "bag" },
      address: {
        zoneId: zone.id,
        city: "Yaoundé",
        district: "Biyem-Assi",
        description: "Immeuble de test, portail bleu",
        landmark: "Face à la pharmacie",
        accessInstructions: "Portail à gauche",
        siteContactName: "Gardien",
        siteContactPhone: "+237611111111",
      },
      slotDate: futureDate(2),
      slotWindow: "08:00-10:00",
      comment: "Demande créée par le test d'intégration",
    });
    requestId = created.id;
    assert.match(created.reference, /^DEM-\d{4}-\d{4}$/);

    const detail = await adminCaller.requests.byId(created.id);
    assert.equal(detail.status, "submitted");
    assert.equal(detail.client.id, clientRow.id);
    assert.equal(detail.clientNameSnapshot, clientRow.name);
    assert.equal(detail.clientPhoneSnapshot, clientRow.phone);
    const snapshot = detail.addressSnapshot as { zoneName?: string };
    assert.equal(snapshot.zoneName, "Zone Demande Test");
    assert.equal(detail.categories.length, 1);
    assert.ok(detail.address);
    addressId = detail.address.id;

    // Réf. §4.2 : une modification de la fiche client ne doit pas réécrire l'historique.
    await adminCaller.clients.update({
      id: clientRow.id,
      type: "company",
      name: `Client Modifié ${suffix}`,
      email: clientEmail,
      phone: "+237699999999",
      notificationPreference: "sms",
      active: true,
    });
    const afterUpdate = await adminCaller.requests.byId(created.id);
    assert.equal(afterUpdate.clientNameSnapshot, clientRow.name);
    assert.equal(afterUpdate.clientPhoneSnapshot, clientRow.phone);
    assert.equal(afterUpdate.client.name, `Client Modifié ${suffix}`);

    await adminCaller.requests.transition({ id: created.id, to: "qualification" });
    await adminCaller.requests.transition({ id: created.id, to: "waiting_quote" });

    const quote = await adminCaller.requests.createQuote({
      requestId: created.id,
      amountXaf: 25_000,
      validUntil: futureDate(15),
      conditions: "Paiement à la collecte",
    });
    quoteId = quote.id;

    const sent = await adminCaller.requests.sendQuote(quote.id);
    assert.equal(sent.quote.status, "sent");
    assert.equal(sent.request.status, "quote_sent");

    const accepted = await adminCaller.requests.respondQuote({
      quoteId: quote.id,
      decision: "accepted",
    });
    assert.equal(accepted.quote.status, "accepted");
    assert.equal(accepted.request.status, "accepted");

    const auditRows = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .select({ id: auditLogs.id })
        .from(auditLogs)
        .where(
          and(
            eq(auditLogs.tenantId, adminAuth.tenant.id),
            eq(auditLogs.entityId, created.id),
          ),
        ),
    );
    assert.ok(auditRows.length >= 4, "Audit incomplet pour la demande");

    const passwordHash = await hashSecret("TestPortal2026!");
    const [portalUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: portalEmail,
          name: "Client Portail Test",
          passwordHash,
          role: "client",
          active: true,
        })
        .returning({ id: users.id }),
    );
    portalUserId = portalUser?.id ?? null;
    assert.ok(portalUserId, "Utilisateur client non créé");

    const portalAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: portalEmail,
      password: "TestPortal2026!",
    });
    assert.equal(portalAuth.ok, true, "Connexion client portail impossible");

    const portalCaller = appRouter.createCaller({ session: toSession(portalAuth) });
    let listForbidden = false;
    try {
      await portalCaller.requests.list();
    } catch (error) {
      listForbidden = error instanceof TRPCError && error.code === "FORBIDDEN";
    }
    assert.equal(listForbidden, true, "Un client a pu lister toutes les demandes");

    let createForbidden = false;
    try {
      await portalCaller.requests.create({
        clientId: clientRow.id,
        categories: [category.id],
        estimatedQuantity: { value: 1, unit: "bag" },
        address: {
          city: "Yaoundé",
          district: "Biyem-Assi",
          description: "Tentative client",
        },
        slotDate: futureDate(2),
        slotWindow: "08:00-10:00",
      });
    } catch (error) {
      createForbidden = error instanceof TRPCError && error.code === "FORBIDDEN";
    }
    assert.equal(createForbidden, true, "Un client a pu créer une demande assistée");

    console.log("Demandes OK — création, transitions, devis, acceptation, audit, refus client.");
  } finally {
    if (tenantId) {
      const ids = [portalUserId, adminUserId].filter((id): id is string => Boolean(id));
      await withTenant(db, tenantId, async (tx) => {
        if (quoteId) await tx.delete(quotes).where(eq(quotes.id, quoteId));
        if (requestId) {
          await tx.delete(requestCategories).where(eq(requestCategories.requestId, requestId));
          await tx.delete(requests).where(eq(requests.id, requestId));
        }
        if (addressId) await tx.delete(addresses).where(eq(addresses.id, addressId));
        if (clientId) await tx.delete(clients).where(eq(clients.id, clientId));
        if (zoneId) await tx.delete(serviceZones).where(eq(serviceZones.id, zoneId));
        if (categoryId) await tx.delete(wasteCategories).where(eq(wasteCategories.id, categoryId));
        if (ids.length > 0) {
          await tx.delete(sessions).where(inArray(sessions.userId, ids));
        }
        if (portalUserId) {
          await tx.delete(users).where(eq(users.id, portalUserId));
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
