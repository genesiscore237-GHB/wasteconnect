import assert from "node:assert/strict";
import { and, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import type { Session } from "next-auth";
import {
  auditLogs,
  clientUsers,
  createDatabase,
  notifications,
  payments,
  roles,
  userRoles,
  users,
  withTenant,
} from "@wasteconnect/db";
import { hashSecret } from "@wasteconnect/auth";
import { authenticateCredentials, type AuthResult } from "../src/server/auth/service";
import { appRouter } from "../src/server/api/root";
import { notifyClientPortal } from "../src/server/services/notifications";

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

  let portalUserId: string | null = null;
  let portalAddressId: string | null = null;

  try {
    const adminAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: adminEmail,
      password: adminPassword,
    });
    assert.equal(adminAuth.ok, true, "Connexion admin impossible");

    const adminCaller = appRouter.createCaller({ session: toSession(adminAuth) });

    const category = await adminCaller.referentials.categories.create({
      code: categoryCode,
      name: "Catégorie demande test",
      hazardous: false,
    });

    const zone = await adminCaller.referentials.zones.create({
      code: zoneCode,
      name: "Zone Demande Test",
    });

    const clientRow = await adminCaller.clients.create({
      type: "organization",
      name: `Client Demande ${suffix}`,
      email: clientEmail,
      phone: "+237600000000",
      notificationPreference: "email",
      contactName: "Contact Test",
      contactRole: "Responsable",
    });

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

    const [clientRole] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .select({ id: roles.id })
        .from(roles)
        .where(and(eq(roles.tenantId, adminAuth.tenant.id), eq(roles.code, "client")))
        .limit(1),
    );
    assert.ok(clientRole, "Rôle client absent");
    await withTenant(db, adminAuth.tenant.id, async (tx) => {
      await tx.insert(userRoles).values({
        userId: portalUserId!,
        roleId: clientRole.id,
      });
      await tx.insert(clientUsers).values({
        userId: portalUserId!,
        clientId: clientRow.id,
      });
    });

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

    const me = await portalCaller.clientApp.me();
    assert.equal(me.client.id, clientRow.id);

    const [alert] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(notifications)
        .values({
          tenantId: adminAuth.tenant.id,
          userId: portalUserId!,
          type: "test",
          title: "Alerte portail test",
          body: "Alerte créée par le test d’intégration.",
        })
        .returning({ id: notifications.id }),
    );
    assert.ok(alert, "Alerte non créée");
    const alerts = await portalCaller.clientApp.alerts();
    assert.ok(alerts.some((row) => row.id === alert.id));
    await portalCaller.clientApp.markAlertRead(alert.id);
    const alertsAfter = await portalCaller.clientApp.alerts();
    assert.ok(!alertsAfter.some((row) => row.id === alert.id));

    const mine = await portalCaller.clientApp.requests.listMine();
    assert.ok(
      mine.some((row) => row.id === created.id),
      "Le client ne voit pas sa demande",
    );
    const portalDetail = await portalCaller.clientApp.requests.byId(created.id);
    assert.equal(portalDetail.status, "accepted");
    assert.ok(portalDetail.history.length >= 1, "Historique client absent");
    assert.equal(portalDetail.history[0]?.toStatus, "submitted");

    const portalCreated = await portalCaller.clientApp.requests.create({
      categories: [category.id],
      estimatedQuantity: { value: 2, unit: "bag" },
      address: {
        zoneId: zone.id,
        city: "Yaoundé",
        district: "Biyem-Assi",
        description: "Création portail client",
      },
      slotDate: futureDate(3),
      slotWindow: "10:00-12:00",
    });
    assert.match(portalCreated.reference, /^DEM-\d{4}-\d{4}$/);
    const portalCreatedDetail = await portalCaller.clientApp.requests.byId(
      portalCreated.id,
    );
    assert.equal(portalCreatedDetail.status, "submitted");
    assert.equal(portalCreatedDetail.history[0]?.toStatus, "submitted");

    const address = await portalCaller.clientApp.addresses.upsert({
      city: "Douala",
      district: "Bonapriso",
      description: "Lieu portail client",
    });
    portalAddressId = address?.id ?? null;
    assert.ok(portalAddressId, "Adresse portail non créée");
    const addressesForClient = await portalCaller.clientApp.addresses.list();
    assert.ok(addressesForClient.some((row) => row.id === portalAddressId));

    const complaint = await portalCaller.clientApp.complaints.create({
      requestId: portalCreated.id,
      subject: "Test portail",
      description: "Signalement créé par le test d’intégration client.",
    });
    assert.equal(complaint.status, "open");
    const complaintsForClient = await portalCaller.clientApp.complaints.listMine();
    assert.ok(complaintsForClient.some((row) => row.id === complaint.id));

    const adminComplaints = await adminCaller.complaints.list();
    const adminComplaint = adminComplaints.find(
      (row) => row.id === complaint.id,
    );
    assert.ok(adminComplaint, "Réclamation absente de la liste back-office");
    const assignedComplaint = await adminCaller.complaints.assign({
      id: complaint.id,
      assignedTo: adminAuth.user.id,
    });
    assert.equal(assignedComplaint.status, "assigned");
    const prioritized = await adminCaller.complaints.setPriority({
      id: complaint.id,
      priority: "high",
    });
    assert.equal(prioritized.priority, "high");
    const categorized = await adminCaller.complaints.setCategory({
      id: complaint.id,
      category: "security_damage",
    });
    assert.equal(categorized.category, "security_damage");
    const note = await adminCaller.complaints.addNote({
      id: complaint.id,
      body: "Échange téléphonique avec le client.",
    });
    assert.equal(note.note.authorId, adminAuth.user.id);
    const complaintWithNote = await adminCaller.complaints.byId(complaint.id);
    assert.ok(
      complaintWithNote.notes.some(
        (entry) => entry.body === "Échange téléphonique avec le client.",
      ),
      "Note de réclamation absente",
    );
    await adminCaller.complaints.transition({
      id: complaint.id,
      to: "in_progress",
    });

    let missingResolutionRefused = false;
    try {
      await adminCaller.complaints.transition({
        id: complaint.id,
        to: "resolved",
      });
    } catch (error) {
      missingResolutionRefused =
        error instanceof TRPCError && error.code === "BAD_REQUEST";
    }
    assert.equal(
      missingResolutionRefused,
      true,
      "Réclamation résolue sans résolution",
    );

    const resolvedComplaint = await adminCaller.complaints.transition({
      id: complaint.id,
      to: "resolved",
      resolution: "Problème traité et confirmé avec le client.",
    });
    assert.equal(resolvedComplaint.status, "resolved");
    assert.ok(resolvedComplaint.resolution);
    const closedComplaint = await adminCaller.complaints.transition({
      id: complaint.id,
      to: "closed",
    });
    assert.equal(closedComplaint.status, "closed");

    let missingReopenReasonRefused = false;
    try {
      await adminCaller.complaints.transition({
        id: complaint.id,
        to: "open",
      });
    } catch (error) {
      missingReopenReasonRefused =
        error instanceof TRPCError && error.code === "BAD_REQUEST";
    }
    assert.equal(
      missingReopenReasonRefused,
      true,
      "Réclamation réouverte sans motif",
    );
    const reopenedComplaint = await adminCaller.complaints.transition({
      id: complaint.id,
      to: "open",
      reason: "Nouvelle information du client",
    });
    assert.equal(reopenedComplaint.status, "open");
    const alertsAfterComplaint = await portalCaller.clientApp.alerts();
    assert.ok(
      alertsAfterComplaint.some((alert) => alert.type === "complaint_status"),
      "Notification de réclamation absente",
    );

    let complaintsForbidden = false;
    try {
      await portalCaller.complaints.list();
    } catch (error) {
      complaintsForbidden =
        error instanceof TRPCError && error.code === "FORBIDDEN";
    }
    assert.equal(
      complaintsForbidden,
      true,
      "Un client a pu lister les réclamations back-office",
    );

    const complaintAuditRows = await withTenant(
      db,
      adminAuth.tenant.id,
      (tx) =>
        tx
          .select({ id: auditLogs.id })
          .from(auditLogs)
          .where(
            and(
              eq(auditLogs.entity, "complaint"),
              eq(auditLogs.entityId, complaint.id),
            ),
          ),
    );
    assert.ok(
      complaintAuditRows.length >= 5,
      "Audit de réclamation incomplet",
    );

    await adminCaller.requests.transition({
      id: portalCreated.id,
      to: "qualification",
    });
    await adminCaller.requests.transition({
      id: portalCreated.id,
      to: "waiting_quote",
    });
    const portalQuote = await adminCaller.requests.createQuote({
      requestId: portalCreated.id,
      amountXaf: 12_000,
      validUntil: futureDate(15),
      conditions: "Paiement à la collecte",
    });
    await adminCaller.requests.sendQuote(portalQuote.id);
    const portalAccepted = await portalCaller.clientApp.quotes.respond({
      quoteId: portalQuote.id,
      decision: "accepted",
    });
    assert.equal(portalAccepted.quote.status, "accepted");
    assert.equal(portalAccepted.request.status, "accepted");

    const updatedProfile = await portalCaller.clientApp.profile.update({
      phone: "+237677777777",
      email: `portail-maj-${suffix}@wasteconnect.local`,
      notificationPreference: "sms",
    });
    assert.equal(updatedProfile.notificationPreference, "sms");
    assert.equal(updatedProfile.phone, "+237677777777");

    const declaredPayment = await portalCaller.clientApp.payments.declare({
      requestId: portalCreated.id,
      amountXaf: 12_000,
      method: "mobile_money",
      reference: `PAY-${suffix}`,
    });
    assert.equal(declaredPayment.status, "declared");
    assert.ok(declaredPayment.declaredAt, "Date de déclaration absente");
    const detailWithPayment = await portalCaller.clientApp.requests.byId(
      portalCreated.id,
    );
    assert.equal(detailWithPayment.payment?.status, "declared");

    let duplicatePaymentRefused = false;
    try {
      await portalCaller.clientApp.payments.declare({
        requestId: portalCreated.id,
        amountXaf: 12_000,
        method: "cash",
      });
    } catch (error) {
      duplicatePaymentRefused =
        error instanceof TRPCError && error.code === "BAD_REQUEST";
    }
    assert.equal(
      duplicatePaymentRefused,
      true,
      "Un second paiement déclaré a été accepté",
    );

    const adminPayments = await adminCaller.payments.list();
    assert.ok(
      adminPayments.some((payment) => payment.id === declaredPayment.id),
      "Paiement absent de la liste back-office",
    );
    const reconciled = await adminCaller.payments.reconcile(
      declaredPayment.id,
    );
    assert.equal(reconciled.status, "reconciled");
    assert.ok(reconciled.reconciledAt, "Date de rapprochement absente");

    let duplicateReconcileRefused = false;
    try {
      await adminCaller.payments.reconcile(declaredPayment.id);
    } catch (error) {
      duplicateReconcileRefused =
        error instanceof TRPCError && error.code === "BAD_REQUEST";
    }
    assert.equal(
      duplicateReconcileRefused,
      true,
      "Un paiement déjà rapproché a été re-rapproché",
    );

    const detailAfterReconcile = await portalCaller.clientApp.requests.byId(
      portalCreated.id,
    );
    assert.equal(detailAfterReconcile.payment?.status, "reconciled");
    const alertsAfterReconcile = await portalCaller.clientApp.alerts();
    assert.ok(
      alertsAfterReconcile.some(
        (alert) => alert.type === "payment_reconciled",
      ),
      "Notification de paiement rapproché absente",
    );

    const notificationKey = `payment_reconciled:${declaredPayment.id}`;
    const countNotifications = () =>
      withTenant(db, adminAuth.tenant.id, (tx) =>
        tx
          .select({ id: notifications.id })
          .from(notifications)
          .where(
            and(
              eq(notifications.tenantId, adminAuth.tenant.id),
              eq(notifications.type, "payment_reconciled"),
              eq(notifications.eventKey, notificationKey),
            ),
          ),
      );
    const beforeDuplicate = await countNotifications();
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      notifyClientPortal(tx, {
        tenantId: adminAuth.tenant.id,
        clientId: clientRow.id,
        type: "payment_reconciled",
        title: "Doublon test",
        body: "Cette notification ne doit pas être dupliquée.",
        eventKey: notificationKey,
      }),
    );
    const afterDuplicate = await countNotifications();
    assert.equal(
      afterDuplicate.length,
      beforeDuplicate.length,
      "Notification dupliquée malgré l’eventKey",
    );

    const paymentAuditRows = await withTenant(
      db,
      adminAuth.tenant.id,
      (tx) =>
        tx
          .select({ id: auditLogs.id })
          .from(auditLogs)
          .where(
            and(
              eq(auditLogs.entity, "payment"),
              eq(auditLogs.entityId, declaredPayment.id),
              eq(auditLogs.action, "PAYMENT_RECONCILED"),
            ),
          ),
    );
    assert.equal(paymentAuditRows.length, 1, "Audit de rapprochement absent");

    const paymentDetail = await adminCaller.payments.byId(
      declaredPayment.id,
    );
    assert.equal(paymentDetail.status, "reconciled");
    assert.ok(paymentDetail.clientName, "Client absent du reçu");
    const exported = await adminCaller.payments.exportCsv();
    assert.match(exported.filename, /^paiements-\d{4}-\d{2}-\d{2}\.csv$/);
    assert.ok(exported.csv.includes("montant_declare_xaf"));
    assert.ok(exported.csv.includes(portalCreated.reference));
    const exportAuditRows = await withTenant(
      db,
      adminAuth.tenant.id,
      (tx) =>
        tx
          .select({ id: auditLogs.id })
          .from(auditLogs)
          .where(
            and(
              eq(auditLogs.entity, "payment"),
              eq(auditLogs.action, "PAYMENTS_EXPORTED"),
            ),
          ),
    );
    assert.ok(exportAuditRows.length >= 1, "Audit d’export absent");

    const partialRequest = await adminCaller.requests.create({
      clientId: clientRow.id,
      categories: [category.id],
      estimatedQuantity: { value: 1, unit: "bag" },
      address: {
        city: "Yaoundé",
        district: "Mvog-Mbi",
        description: "Demande paiement partiel",
      },
      slotDate: futureDate(2),
      slotWindow: "08:00-10:00",
    });
    const [partialPayment] = await withTenant(
      db,
      adminAuth.tenant.id,
      (tx) =>
        tx
          .insert(payments)
          .values({
            tenantId: adminAuth.tenant.id,
            requestId: partialRequest.id,
            amountXaf: 10_000,
            method: "cash",
            status: "declared",
            reference: `PARTIAL-${suffix}`,
            declaredBy: adminAuth.user.id,
            declaredAt: new Date(),
          })
          .returning({ id: payments.id }),
    );
    assert.ok(partialPayment, "Paiement partiel de test non créé");
    const partialResult = await adminCaller.payments.partial({
      id: partialPayment.id,
      confirmedAmountXaf: 6000,
      reason: "Versement partiel constaté",
    });
    assert.equal(partialResult.status, "partial");
    assert.equal(partialResult.confirmedAmountXaf, 6000);

    const rejectRequest = await adminCaller.requests.create({
      clientId: clientRow.id,
      categories: [category.id],
      estimatedQuantity: { value: 1, unit: "bag" },
      address: {
        city: "Yaoundé",
        district: "Mvog-Mbi",
        description: "Demande paiement rejeté",
      },
      slotDate: futureDate(2),
      slotWindow: "08:00-10:00",
    });
    const [rejectedPayment] = await withTenant(
      db,
      adminAuth.tenant.id,
      (tx) =>
        tx
          .insert(payments)
          .values({
            tenantId: adminAuth.tenant.id,
            requestId: rejectRequest.id,
            amountXaf: 5000,
            method: "mobile_money",
            status: "declared",
            reference: `REJECT-${suffix}`,
            declaredBy: adminAuth.user.id,
            declaredAt: new Date(),
          })
          .returning({ id: payments.id }),
    );
    assert.ok(rejectedPayment, "Paiement rejeté de test non créé");
    const rejectedResult = await adminCaller.payments.reject({
      id: rejectedPayment.id,
      reason: "Référence introuvable",
    });
    assert.equal(rejectedResult.status, "failed");
    assert.equal(rejectedResult.statusReason, "Référence introuvable");

    const secondClient = await adminCaller.clients.create({
      type: "individual",
      name: `Client B ${suffix}`,
      email: `client-b-${suffix}@wasteconnect.local`,
      phone: "+237600000003",
      notificationPreference: "email",
    });
    const secondRequest = await adminCaller.requests.create({
      clientId: secondClient.id,
      categories: [category.id],
      estimatedQuantity: { value: 1, unit: "bag" },
      address: {
        city: "Yaoundé",
        district: "Mvog-Ada",
        description: "Demande d’un autre client",
      },
      slotDate: futureDate(2),
      slotWindow: "08:00-10:00",
    });


    let crossClientRefused = false;
    try {
      await portalCaller.clientApp.requests.byId(secondRequest.id);
    } catch (error) {
      crossClientRefused =
        error instanceof TRPCError && error.code === "NOT_FOUND";
    }
    assert.equal(
      crossClientRefused,
      true,
      "Un client a pu lire la demande d’un autre client",
    );
    const mineAfter = await portalCaller.clientApp.requests.listMine();
    assert.ok(
      !mineAfter.some((row) => row.id === secondRequest.id),
      "Fuite d’une demande inter-client dans la liste",
    );

    const unlinkedEmail = `req-unlinked-${suffix}@wasteconnect.local`;
    const unlinkedHash = await hashSecret("TestPortal2026!");
    const [unlinkedUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: unlinkedEmail,
          name: "Client non lié",
          passwordHash: unlinkedHash,
          role: "client",
          active: true,
        })
        .returning({ id: users.id }),
    );
    assert.ok(unlinkedUser, "Utilisateur non lié non créé");
    const unlinkedAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: unlinkedEmail,
      password: "TestPortal2026!",
    });
    assert.equal(unlinkedAuth.ok, true, "Connexion non liée impossible");
    const unlinkedCaller = appRouter.createCaller({
      session: toSession(unlinkedAuth),
    });
    let unlinkedRefused = false;
    try {
      await unlinkedCaller.clientApp.me();
    } catch (error) {
      unlinkedRefused =
        error instanceof TRPCError && error.code === "FORBIDDEN";
    }
    assert.equal(
      unlinkedRefused,
      true,
      "Un utilisateur sans liaison client a accédé à l’espace client",
    );

    const linked = await adminCaller.clients.portalUsers.link({
      clientId: clientRow.id,
      email: unlinkedEmail,
    });
    assert.equal(linked.alreadyLinked, false);
    const meAfterLink = await unlinkedCaller.clientApp.me();
    assert.equal(meAfterLink.client.id, clientRow.id);
    await adminCaller.clients.portalUsers.unlink({
      clientId: clientRow.id,
      userId: unlinkedUser.id,
    });
    let relinkMissing = false;
    try {
      await unlinkedCaller.clientApp.me();
    } catch (error) {
      relinkMissing = error instanceof TRPCError && error.code === "FORBIDDEN";
    }
    assert.equal(relinkMissing, true, "La désactivation du portail a échoué");

    const multiEmail = `req-multi-${suffix}@wasteconnect.local`;
    const multiHash = await hashSecret("TestPortal2026!");
    const [multiUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: multiEmail,
          name: "Client multi",
          passwordHash: multiHash,
          role: "client",
          active: true,
        })
        .returning({ id: users.id }),
    );
    assert.ok(multiUser, "Utilisateur multi-client non créé");
    await withTenant(db, adminAuth.tenant.id, async (tx) => {
      await tx.insert(clientUsers).values([
        { userId: multiUser.id, clientId: clientRow.id },
        { userId: multiUser.id, clientId: secondClient.id },
      ]);
      await tx.insert(userRoles).values({
        userId: multiUser.id,
        roleId: clientRole.id,
      });
    });
    const multiAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: multiEmail,
      password: "TestPortal2026!",
    });
    assert.equal(multiAuth.ok, true, "Connexion multi-client impossible");
    const multiCaller = appRouter.createCaller({ session: toSession(multiAuth) });
    let multiRefused = false;
    try {
      await multiCaller.clientApp.me();
    } catch (error) {
      multiRefused = error instanceof TRPCError && error.code === "FORBIDDEN";
    }
    assert.equal(
      multiRefused,
      true,
      "Un utilisateur multi-client a accédé sans sélecteur",
    );

    console.log(
      "Demandes OK — création, transitions, devis, espace client, activation portail, profil, paiement déclaré/rapproché/partiel/rejeté, ownership, réclamations.",
    );
  } finally {
    // Les historiques de statut sont append-only : les fixtures de test ne
    // peuvent pas être supprimées physiquement. La base CI est éphémère.
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
