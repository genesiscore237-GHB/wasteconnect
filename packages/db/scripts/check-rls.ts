import "dotenv/config";
import { eq, sql } from "drizzle-orm";
import { createDatabase, withTenant } from "../src/client";
import {
  clients,
  permissions,
  rolePermissions,
  roles,
  tenants,
  userRoles,
  users,
} from "../src/schema";

/**
 * Vérifie l'isolation RLS : avec `app.tenant_id = A`, on ne voit que les
 * données de A ; avec B, seulement celles de B.
 *
 * Prérequis : migrations + seed. Le rôle DB ne doit PAS avoir BYPASSRLS
 * (un superutilisateur contourne RLS : le test serait invalide).
 */

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL est requis.");
  process.exit(1);
}

const { db, client } = createDatabase(url);
const suffix = Date.now().toString(36);
const tenantBCode = `ENT-WASTECONNECT-RLS-${suffix}`;
let tenantAId: string | null = null;
let tenantBId: string | null = null;
let clientAId: string | null = null;
let clientBId: string | null = null;
let roleBId: string | null = null;
let userBId: string | null = null;

try {
  const roleRows = await db.execute(
    sql`select current_user as role, rolbypassrls as bypass from pg_roles where rolname = current_user`,
  );
  const role = roleRows[0] as { role?: string; bypass?: boolean } | undefined;
  if (role?.bypass) {
    console.error(
      `RLS non testable : le rôle ${role.role ?? "?"} a BYPASSRLS. Utiliser un rôle applicatif non-propriétaire.`,
    );
    process.exitCode = 2;
  } else {
    const [tenantA] = await db
      .select({ id: tenants.id, code: tenants.code })
      .from(tenants)
      .where(sql`${tenants.code} = ${process.env.SEED_TENANT_CODE ?? "ENT-WASTECONNECT"}`)
      .limit(1);

    if (!tenantA) throw new Error("Tenant A absent : exécuter pnpm db:seed");
    tenantAId = tenantA.id;

    const [tenantB] = await db
      .insert(tenants)
      .values({ code: tenantBCode, name: "WasteConnect RLS Test", vertical: "dechets" })
      .returning({ id: tenants.id });
    if (!tenantB) throw new Error("Tenant B non créé");
    tenantBId = tenantB.id;

    const nameA = `RLS-A-${suffix}`;
    const nameB = `RLS-B-${suffix}`;

    const [createdA] = await withTenant(db, tenantA.id, (tx) =>
      tx
        .insert(clients)
        .values({ tenantId: tenantA.id, name: nameA, phone: "+237600000001" })
        .returning({ id: clients.id }),
    );
    const [createdB] = await withTenant(db, tenantB.id, (tx) =>
      tx
        .insert(clients)
        .values({ tenantId: tenantB.id, name: nameB, phone: "+237600000002" })
        .returning({ id: clients.id }),
    );

    clientAId = createdA?.id ?? null;
    clientBId = createdB?.id ?? null;

    const visibleA = await withTenant(db, tenantA.id, (tx) =>
      tx.select({ name: clients.name }).from(clients),
    );
    const visibleB = await withTenant(db, tenantB.id, (tx) =>
      tx.select({ name: clients.name }).from(clients),
    );

    const aSeesB = visibleA.some((row) => row.name === nameB);
    const bSeesA = visibleB.some((row) => row.name === nameA);
    const aSeesOwn = visibleA.some((row) => row.name === nameA);
    const bSeesOwn = visibleB.some((row) => row.name === nameB);

    if (aSeesB || bSeesA || !aSeesOwn || !bSeesOwn) {
      throw new Error(
        `RLS ÉCHEC — A voit B: ${aSeesB}, B voit A: ${bSeesA}, A voit A: ${aSeesOwn}, B voit B: ${bSeesOwn}`,
      );
    }

    // RBAC : les tables de liaison ne doivent pas fuiter entre tenants.
    const roleCodeB = `rls-role-${suffix}`;
    const [roleB] = await withTenant(db, tenantB.id, (tx) =>
      tx
        .insert(roles)
        .values({ tenantId: tenantB.id, code: roleCodeB, name: "RLS Role B" })
        .returning({ id: roles.id }),
    );
    if (!roleB) throw new Error("Rôle B non créé");
    roleBId = roleB.id;

    const [userB] = await withTenant(db, tenantB.id, (tx) =>
      tx
        .insert(users)
        .values({
          tenantId: tenantB.id,
          email: `rls-user-${suffix}@wasteconnect.local`,
          name: "RLS User B",
          passwordHash: "not-a-real-hash",
          role: "client",
        })
        .returning({ id: users.id }),
    );
    if (!userB) throw new Error("Utilisateur B non créé");
    userBId = userB.id;

    const [permission] = await db
      .select({ id: permissions.id })
      .from(permissions)
      .where(eq(permissions.code, "clients.read"))
      .limit(1);
    if (!permission) throw new Error("Permission clients.read absente");

    await withTenant(db, tenantB.id, async (tx) => {
      await tx.insert(userRoles).values({ userId: userB.id, roleId: roleB.id });
      await tx
        .insert(rolePermissions)
        .values({ roleId: roleB.id, permissionId: permission.id });
    });

    const aSeesRoleB = await withTenant(db, tenantA.id, (tx) =>
      tx.select({ id: roles.id }).from(roles).where(eq(roles.code, roleCodeB)),
    );
    const aSeesUserRoleB = await withTenant(db, tenantA.id, (tx) =>
      tx
        .select({ userId: userRoles.userId })
        .from(userRoles)
        .where(eq(userRoles.userId, userB.id)),
    );
    const aSeesRolePermissionB = await withTenant(db, tenantA.id, (tx) =>
      tx
        .select({ roleId: rolePermissions.roleId })
        .from(rolePermissions)
        .where(eq(rolePermissions.roleId, roleB.id)),
    );
    const bSeesUserRole = await withTenant(db, tenantB.id, (tx) =>
      tx
        .select({ userId: userRoles.userId })
        .from(userRoles)
        .where(eq(userRoles.userId, userB.id)),
    );
    const bSeesRolePermission = await withTenant(db, tenantB.id, (tx) =>
      tx
        .select({ roleId: rolePermissions.roleId })
        .from(rolePermissions)
        .where(eq(rolePermissions.roleId, roleB.id)),
    );

    if (
      aSeesRoleB.length > 0 ||
      aSeesUserRoleB.length > 0 ||
      aSeesRolePermissionB.length > 0 ||
      bSeesUserRole.length !== 1 ||
      bSeesRolePermission.length !== 1
    ) {
      throw new Error(
        `RLS RBAC ÉCHEC — roleB:${aSeesRoleB.length}, userRoleB:${aSeesUserRoleB.length}, rolePermB:${aSeesRolePermissionB.length}, B userRole:${bSeesUserRole.length}, B rolePerm:${bSeesRolePermission.length}`,
      );
    }

    const rollback = new Error("RLS_HISTORY_ROLLBACK");
    let historyA = 0;
    let historyB = 0;
    try {
      await db.transaction(async (tx) => {
        await tx.execute(
          sql`select set_config('app.tenant_id', ${tenantA.id}, true)`,
        );
        const clientARows = await tx.execute(
          sql`insert into clients (tenant_id, name, phone)
              values (${tenantA.id}, ${`RLS Hist A ${suffix}`}, '+237600000010')
              returning id`,
        );
        const clientAHistoryId = clientARows[0]?.id as string | undefined;
        if (!clientAHistoryId) throw new Error("Client historique A absent");
        const requestARows = await tx.execute(
          sql`insert into requests
                (tenant_id, client_id, reference, status, estimated_quantity,
                 quantity_unit, client_name_snapshot, client_phone_snapshot,
                 address_snapshot)
              values (${tenantA.id}, ${clientAHistoryId}, ${`HIST-A-${suffix}`},
                'submitted', 1, 'bag', 'RLS Hist A', '+237600000010', '{}'::jsonb)
              returning id`,
        );
        const requestAHistoryId = requestARows[0]?.id as string | undefined;
        if (!requestAHistoryId) throw new Error("Demande historique A absente");
        await tx.execute(
          sql`insert into request_status_history
                (tenant_id, request_id, from_status, to_status, visible_to_client)
              values (${tenantA.id}, ${requestAHistoryId}, null, 'submitted', true)`,
        );

        await tx.execute(
          sql`select set_config('app.tenant_id', ${tenantB.id}, true)`,
        );
        const clientBRows = await tx.execute(
          sql`insert into clients (tenant_id, name, phone)
              values (${tenantB.id}, ${`RLS Hist B ${suffix}`}, '+237600000011')
              returning id`,
        );
        const clientBHistoryId = clientBRows[0]?.id as string | undefined;
        if (!clientBHistoryId) throw new Error("Client historique B absent");
        const requestBRows = await tx.execute(
          sql`insert into requests
                (tenant_id, client_id, reference, status, estimated_quantity,
                 quantity_unit, client_name_snapshot, client_phone_snapshot,
                 address_snapshot)
              values (${tenantB.id}, ${clientBHistoryId}, ${`HIST-B-${suffix}`},
                'submitted', 1, 'bag', 'RLS Hist B', '+237600000011', '{}'::jsonb)
              returning id`,
        );
        const requestBHistoryId = requestBRows[0]?.id as string | undefined;
        if (!requestBHistoryId) throw new Error("Demande historique B absente");
        await tx.execute(
          sql`insert into request_status_history
                (tenant_id, request_id, from_status, to_status, visible_to_client)
              values (${tenantB.id}, ${requestBHistoryId}, null, 'submitted', true)`,
        );

        await tx.execute(
          sql`select set_config('app.tenant_id', ${tenantA.id}, true)`,
        );
        const visibleA = await tx.execute(
          sql`select request_id from request_status_history`,
        );
        historyA = visibleA.length;
        const aSeesAHistory = visibleA.some(
          (row) => row.request_id === requestAHistoryId,
        );
        const aSeesBHistory = visibleA.some(
          (row) => row.request_id === requestBHistoryId,
        );

        await tx.execute(
          sql`select set_config('app.tenant_id', ${tenantB.id}, true)`,
        );
        const visibleB = await tx.execute(
          sql`select request_id from request_status_history`,
        );
        historyB = visibleB.length;
        const bSeesBHistory = visibleB.some(
          (row) => row.request_id === requestBHistoryId,
        );
        const bSeesAHistory = visibleB.some(
          (row) => row.request_id === requestAHistoryId,
        );

        if (!aSeesAHistory || aSeesBHistory || !bSeesBHistory || bSeesAHistory) {
          throw new Error(
            `RLS HISTORY ÉCHEC — A:${historyA}, B:${historyB}, A voit A:${aSeesAHistory}, A voit B:${aSeesBHistory}, B voit A:${bSeesAHistory}, B voit B:${bSeesBHistory}`,
          );
        }
        throw rollback;
      });
    } catch (error) {
      if (error !== rollback) throw error;
    }

    console.log(
      "RLS OK — isolation tenant vérifiée (clients, user_roles, role_permissions, request_status_history).",
    );
  }
} finally {
  try {
    if (clientAId && tenantAId) {
      await withTenant(db, tenantAId, (tx) =>
        tx.execute(sql`delete from clients where id = ${clientAId}`),
      );
    }
    if (clientBId && tenantBId) {
      await withTenant(db, tenantBId, (tx) =>
        tx.execute(sql`delete from clients where id = ${clientBId}`),
      );
    }
    if (userBId && tenantBId) {
      await withTenant(db, tenantBId, (tx) =>
        tx.execute(sql`delete from user_roles where user_id = ${userBId}`),
      );
      await withTenant(db, tenantBId, (tx) =>
        tx.execute(sql`delete from users where id = ${userBId}`),
      );
    }
    if (roleBId && tenantBId) {
      await withTenant(db, tenantBId, (tx) =>
        tx.execute(sql`delete from role_permissions where role_id = ${roleBId}`),
      );
      await withTenant(db, tenantBId, (tx) =>
        tx.execute(sql`delete from roles where id = ${roleBId}`),
      );
    }
    if (tenantBId) {
      await db.execute(sql`delete from tenants where id = ${tenantBId}`);
    }
  } catch (cleanupError) {
    process.exitCode = 1;
    console.error(
      "Nettoyage RLS incomplet :",
      cleanupError instanceof Error ? cleanupError.message : cleanupError,
    );
  }
  await client.end();
}
