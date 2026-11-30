import assert from "node:assert/strict";
import { inArray, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import type { Session } from "next-auth";
import { createDatabase, sessions, users, withTenant } from "@wasteconnect/db";
import { hashSecret } from "@wasteconnect/auth";
import { authenticateCredentials, type AuthResult } from "../src/server/auth/service";
import { appRouter } from "../src/server/api/root";

/**
 * Test d'intégration RBAC : un admin passe `admin.ping`, un client est refusé
 * côté serveur (TRPCError FORBIDDEN).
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
  const clientEmail = `rbac-check-${Date.now()}@wasteconnect.local`;
  let tenantId: string | null = null;
  let clientUserId: string | null = null;
  let adminUserId: string | null = null;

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
    const adminResult = await adminCaller.admin.ping();
    assert.equal(adminResult.ok, true);
    assert.equal(adminResult.role, "admin");

    const passwordHash = await hashSecret("TestClient2026!");
    const [clientUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: clientEmail,
          name: "Client RBAC Check",
          passwordHash,
          role: "client",
          active: true,
        })
        .returning({ id: users.id }),
    );
    clientUserId = clientUser?.id ?? null;
    assert.ok(clientUserId, "Utilisateur client non créé");

    const clientAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: clientEmail,
      password: "TestClient2026!",
    });
    assert.equal(clientAuth.ok, true, "Connexion client impossible");

    const clientCaller = appRouter.createCaller({ session: toSession(clientAuth) });
    let forbidden = false;
    try {
      await clientCaller.admin.ping();
    } catch (error) {
      forbidden = error instanceof TRPCError && error.code === "FORBIDDEN";
    }
    assert.equal(forbidden, true, "Un client a pu exécuter une procédure admin");

    console.log("RBAC OK — admin autorisé, client refusé côté serveur (FORBIDDEN).");
  } finally {
    if (tenantId) {
      const ids = [clientUserId, adminUserId].filter((id): id is string => Boolean(id));
      await withTenant(db, tenantId, async (tx) => {
        if (ids.length > 0) {
          await tx.delete(sessions).where(inArray(sessions.userId, ids));
        }
        if (clientUserId) {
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
