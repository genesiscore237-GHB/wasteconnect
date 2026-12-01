import assert from "node:assert/strict";
import { and, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import type { Session } from "next-auth";
import {
  createDatabase,
  permissions,
  rolePermissions,
  roles,
  sessions,
  userRoles,
  users,
  withTenant,
} from "@wasteconnect/db";
import { hashSecret } from "@wasteconnect/auth";
import { authenticateCredentials, type AuthResult } from "../src/server/auth/service";
import { appRouter } from "../src/server/api/root";

/**
 * Test d'intégration RBAC :
 * - un admin passe `admin.ping`, un client est refusé côté serveur ;
 * - le cumul de rôles (client + support) donne l'union des permissions ;
 * - l'ajout/retrait d'un rôle ou d'une permission s'applique sans reconnexion ;
 * - les permissions sont lues en base, pas dans la matrice statique.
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

async function expectForbidden(
  action: () => Promise<unknown>,
  message: string,
): Promise<void> {
  let forbidden = false;
  try {
    await action();
  } catch (error) {
    forbidden = error instanceof TRPCError && error.code === "FORBIDDEN";
  }
  assert.equal(forbidden, true, message);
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
  const clientEmail = `rbac-check-${suffix}@wasteconnect.local`;
  let tenantId: string | null = null;
  let clientUserId: string | null = null;
  let noRoleUserId: string | null = null;
  let adminUserId: string | null = null;
  let supportRoleId: string | null = null;
  let clientsReadPermissionId: string | null = null;
  let permissionRemoved = false;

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
    const clientId = clientUserId;

    // Un compte sans rôle reconnu ne doit pas obtenir de session.
    const noRoleEmail = `rbac-norole-${suffix}@wasteconnect.local`;
    const [noRoleUser] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: adminAuth.tenant.id,
          email: noRoleEmail,
          name: "Sans rôle RBAC",
          passwordHash,
          role: "unknown-role",
          active: true,
        })
        .returning({ id: users.id }),
    );
    noRoleUserId = noRoleUser?.id ?? null;
    assert.ok(noRoleUserId, "Utilisateur sans rôle non créé");

    const noRoleAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: noRoleEmail,
      password: "TestClient2026!",
    });
    assert.equal(noRoleAuth.ok, false, "Un compte sans rôle a obtenu une session");
    if (!noRoleAuth.ok) {
      assert.equal(noRoleAuth.reason, "NO_ROLE");
    }

    const clientAuth = await authenticateCredentials({
      db,
      tenantCode,
      email: clientEmail,
      password: "TestClient2026!",
    });
    assert.equal(clientAuth.ok, true, "Connexion client impossible");

    const clientCaller = appRouter.createCaller({ session: toSession(clientAuth) });

    // 1. Client seul : aucun accès back-office.
    await expectForbidden(
      () => clientCaller.admin.ping(),
      "Un client a pu exécuter une procédure admin",
    );
    await expectForbidden(
      () => clientCaller.clients.list(),
      "Un client sans clients.read a pu lister les clients",
    );

    const [supportRole] = await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .select({ id: roles.id })
        .from(roles)
        .where(and(eq(roles.tenantId, adminAuth.tenant.id), eq(roles.code, "support")))
        .limit(1),
    );
    assert.ok(supportRole, "Rôle support absent du seed");
    supportRoleId = supportRole.id;
    const supportId = supportRole.id;

    const [clientsRead] = await db
      .select({ id: permissions.id })
      .from(permissions)
      .where(eq(permissions.code, "clients.read"))
      .limit(1);
    assert.ok(clientsRead, "Permission clients.read absente du seed");
    clientsReadPermissionId = clientsRead.id;
    const permissionId = clientsRead.id;

    // 2. Ajout du rôle support : la permission est visible sans reconnexion.
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(userRoles)
        .values({ userId: clientId, roleId: supportId })
        .onConflictDoNothing(),
    );

    const listAfterRoleAdd = await clientCaller.clients.list();
    assert.ok(Array.isArray(listAfterRoleAdd), "clients.list n'a pas retourné une liste");

    const me = await clientCaller.auth.me();
    assert.ok(me.user.roles.includes("client"), "Rôle principal client absent");
    assert.ok(me.user.roles.includes("support"), "Rôle support ajouté absent");
    assert.ok(me.permissions.includes("clients.read"), "clients.read absent après ajout du rôle");
    assert.ok(me.permissions.includes("requests.create"), "requests.create absent du rôle client");

    // 3. Retrait du rôle : le refus est immédiat, sans reconnexion.
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .delete(userRoles)
        .where(
          and(eq(userRoles.userId, clientId), eq(userRoles.roleId, supportId)),
        ),
    );
    await expectForbidden(
      () => clientCaller.clients.list(),
      "Un client sans support a conservé clients.read",
    );

    // 4. Ré-ajout du rôle puis retrait de la permission en base : refus immédiat.
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(userRoles)
        .values({ userId: clientId, roleId: supportId })
        .onConflictDoNothing(),
    );
    permissionRemoved = true;
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .delete(rolePermissions)
        .where(
          and(
            eq(rolePermissions.roleId, supportId),
            eq(rolePermissions.permissionId, permissionId),
          ),
        ),
    );
    await expectForbidden(
      () => clientCaller.clients.list(),
      "clients.read a survécu à son retrait de role_permissions",
    );

    // 5. Restauration de la permission : l'accès revient sans reconnexion.
    await withTenant(db, adminAuth.tenant.id, (tx) =>
      tx
        .insert(rolePermissions)
        .values({ roleId: supportId, permissionId })
        .onConflictDoNothing(),
    );
    permissionRemoved = false;
    const listAfterRestore = await clientCaller.clients.list();
    assert.ok(Array.isArray(listAfterRestore), "clients.list n'a pas retrouvé son accès");

    console.log(
      "RBAC OK — admin autorisé, client refusé, union de rôles et permissions DB appliquées sans reconnexion.",
    );
  } finally {
    if (tenantId) {
      const ids = [clientUserId, noRoleUserId, adminUserId].filter(
        (id): id is string => Boolean(id),
      );
      await withTenant(db, tenantId, async (tx) => {
        if (clientUserId) {
          await tx.delete(userRoles).where(eq(userRoles.userId, clientUserId));
        }
        if (permissionRemoved && supportRoleId && clientsReadPermissionId) {
          await tx
            .insert(rolePermissions)
            .values({ roleId: supportRoleId, permissionId: clientsReadPermissionId })
            .onConflictDoNothing();
        }
        if (ids.length > 0) {
          await tx.delete(sessions).where(inArray(sessions.userId, ids));
        }
        if (clientUserId) {
          await tx.delete(users).where(eq(users.id, clientUserId));
        }
        if (noRoleUserId) {
          await tx.delete(users).where(eq(users.id, noRoleUserId));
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
