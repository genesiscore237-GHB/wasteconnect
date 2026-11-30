import "dotenv/config";
import assert from "node:assert/strict";
import { eq } from "drizzle-orm";
import { createDatabase, sessions, users, withTenant } from "@wasteconnect/db";
import { hashSecret } from "@wasteconnect/auth";
import { authenticateCredentials } from "../src/server/auth/service";
import { revokeSession, validateSession } from "../src/server/auth/session";

/**
 * Test d'intégration auth sur une base de test.
 * Prérequis : migrations + seed + SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD.
 * Ne jamais exécuter sur une base de production.
 */

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL est requis.");
  }

  const tenantCode = process.env.SEED_TENANT_CODE ?? "ENT-WASTECONNECT";
  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    throw new Error("SEED_ADMIN_EMAIL et SEED_ADMIN_PASSWORD sont requis.");
  }

  const { db, client } = createDatabase(url);
  let tenantId: string | null = null;
  let testUserId: string | null = null;
  let adminId: string | null = null;

  try {
    const bad = await authenticateCredentials({
      db,
      tenantCode,
      email: adminEmail,
      password: "MauvaisMotDePasse!2026",
    });
    assert.equal(bad.ok, false, "Un mauvais mot de passe a été accepté");

    const good = await authenticateCredentials({
      db,
      tenantCode,
      email: adminEmail,
      password: adminPassword,
    });
    assert.equal(good.ok, true, "Le bon mot de passe a été refusé");
    adminId = good.user.id;
    tenantId = good.tenant.id;

    const claims = {
      userId: good.user.id,
      sessionId: good.session.id,
      sessionToken: good.sessionToken,
      tokenVersion: good.user.tokenVersion,
    };

    const valid = await withTenant(db, good.tenant.id, (tx) =>
      validateSession(tx, claims),
    );
    assert.equal(valid.ok, true, "La session valide a été refusée");

    const badToken = await withTenant(db, good.tenant.id, (tx) =>
      validateSession(tx, {
        ...claims,
        sessionToken: "x".repeat(43),
      }),
    );
    assert.equal(badToken.ok, false);
    assert.equal(badToken.reason, "session_token_invalid");

    const second = await authenticateCredentials({
      db,
      tenantCode,
      email: adminEmail,
      password: adminPassword,
    });
    assert.equal(second.ok, true, "La seconde connexion a échoué");

    const firstAfter = await withTenant(db, good.tenant.id, (tx) =>
      validateSession(tx, claims),
    );
    assert.equal(firstAfter.ok, false);
    assert.equal(firstAfter.reason, "session_revoked");

    const secondClaims = {
      userId: second.user.id,
      sessionId: second.session.id,
      sessionToken: second.sessionToken,
      tokenVersion: second.user.tokenVersion,
    };
    const secondValid = await withTenant(db, good.tenant.id, (tx) =>
      validateSession(tx, secondClaims),
    );
    assert.equal(secondValid.ok, true, "La seconde session devrait être active");

    await withTenant(db, good.tenant.id, (tx) =>
      revokeSession(tx, second.session.id),
    );
    const secondAfter = await withTenant(db, good.tenant.id, (tx) =>
      validateSession(tx, secondClaims),
    );
    assert.equal(secondAfter.ok, false);
    assert.equal(secondAfter.reason, "session_revoked");

    const testEmail = `auth-check-${Date.now()}@wasteconnect.local`;
    const passwordHash = await hashSecret("TestAuth2026!");
    const [testUser] = await withTenant(db, good.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: good.tenant.id,
          email: testEmail,
          name: "Auth Check",
          passwordHash,
          role: "client",
          active: true,
        })
        .returning({ id: users.id }),
    );
    testUserId = testUser?.id ?? null;
    assert.ok(testUserId, "Utilisateur de test non créé");

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await authenticateCredentials({
        db,
        tenantCode,
        email: testEmail,
        password: "MauvaisMotDePasse!2026",
      });
    }

    const locked = await authenticateCredentials({
      db,
      tenantCode,
      email: testEmail,
      password: "TestAuth2026!",
    });
    assert.equal(locked.ok, false);
    assert.equal(locked.reason, "LOCKED");

    console.log(
      "Auth OK — mot de passe, session, révocation, 1 session active, verrouillage.",
    );
  } finally {
    if (tenantId) {
      await withTenant(db, tenantId, async (tx) => {
        if (adminId) {
          await tx.delete(sessions).where(eq(sessions.userId, adminId));
        }
        if (testUserId) {
          await tx.delete(users).where(eq(users.id, testUserId));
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
