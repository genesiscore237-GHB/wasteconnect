import assert from "node:assert/strict";
import type { Session } from "next-auth";
import { createDatabase } from "@wasteconnect/db";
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
  const tenantCode = process.env.SEED_TENANT_CODE ?? "ENT-WASTECONNECT";
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!url) throw new Error("DATABASE_URL requis");
  if (!adminEmail || !adminPassword) {
    throw new Error("SEED_ADMIN_EMAIL et SEED_ADMIN_PASSWORD requis");
  }

  const { db, client } = createDatabase(url);
  try {
    const adminAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: adminEmail,
      password: adminPassword,
    });
    assert.equal(adminAuth.ok, true, "Connexion admin impossible");
    const admin = appRouter.createCaller({ session: toSession(adminAuth) });

    const month = await admin.reports.overview({ days: 30 });
    const all = await admin.reports.overview({ days: 0 });

    for (const report of [month, all]) {
      for (const section of [
        report.requests,
        report.missions,
        report.payments,
        report.receptions,
      ]) {
        const sumStatuses = Object.values(section.byStatus).reduce(
          (total, value) => total + value,
          0,
        );
        assert.equal(section.total, sumStatuses, "Total incohérent");
      }
      assert.ok(report.payments.declaredAmountXaf >= 0);
      assert.ok(report.payments.confirmedAmountXaf >= 0);
      assert.ok(report.complaints.open <= report.complaints.total);
      assert.equal(
        new Set(report.receptions.quantities.map((row) => row.unit)).size,
        report.receptions.quantities.length,
        "Unités de réception dupliquées",
      );
    }
    assert.ok(all.requests.total >= month.requests.total);
    assert.ok(all.missions.total >= month.missions.total);
    assert.ok(all.payments.total >= month.payments.total);

    console.log(
      "Rapports OK — totaux cohérents, montants séparés, quantités par unité.",
    );
  } finally {
    await client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
