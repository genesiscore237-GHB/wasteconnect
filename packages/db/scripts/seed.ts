import "dotenv/config";
import { and, eq } from "drizzle-orm";
import { hashSecret } from "@wasteconnect/auth";
import {
  PERMISSIONS,
  PERMISSION_LABELS,
  ROLE_LABELS,
  ROLE_PERMISSIONS,
  ROLES,
} from "@wasteconnect/rbac";
import { createDatabase } from "../src/client";
import {
  permissions,
  rolePermissions,
  roles,
  tenants,
  userRoles,
  users,
} from "../src/schema";

/**
 * Seed idempotent du socle :
 * - tenant ENT-WASTECONNECT ;
 * - permissions globales ;
 * - rôles du tenant + matrice RBAC ;
 * - compte admin UNIQUEMENT si SEED_ADMIN_EMAIL + SEED_ADMIN_PASSWORD sont fournis.
 *
 * Aucune donnée métier de démonstration (catégories, clients, missions) n'est créée :
 * les décisions Q-005/Q-006 ne sont pas tranchées.
 */

const url = process.env.DATABASE_URL;
const tenantCode = process.env.SEED_TENANT_CODE ?? "ENT-WASTECONNECT";
const tenantName = process.env.SEED_TENANT_NAME ?? "WasteConnect Pilote";

if (!url) {
  console.error("DATABASE_URL est requis pour exécuter le seed.");
  process.exit(1);
}

const { db, client } = createDatabase(url);

try {
  const [tenant] = await db
    .insert(tenants)
    .values({ code: tenantCode, name: tenantName, vertical: "dechets", status: "trial" })
    .onConflictDoUpdate({ target: tenants.code, set: { name: tenantName } })
    .returning();

  if (!tenant) throw new Error("Tenant non créé");

  for (const code of PERMISSIONS) {
    await db
      .insert(permissions)
      .values({ code, label: PERMISSION_LABELS[code] })
      .onConflictDoUpdate({ target: permissions.code, set: { label: PERMISSION_LABELS[code] } });
  }

  const allPermissions = await db.select().from(permissions);
  const permissionByCode = new Map(allPermissions.map((p) => [p.code, p.id]));

  for (const roleCode of ROLES) {
    const [role] = await db
      .insert(roles)
      .values({
        tenantId: tenant.id,
        code: roleCode,
        name: ROLE_LABELS[roleCode],
        isSystem: true,
      })
      .onConflictDoUpdate({
        target: [roles.tenantId, roles.code],
        set: { name: ROLE_LABELS[roleCode], isSystem: true },
      })
      .returning();

    if (!role) throw new Error(`Rôle non créé : ${roleCode}`);

    await db.delete(rolePermissions).where(eq(rolePermissions.roleId, role.id));

    for (const permissionCode of ROLE_PERMISSIONS[roleCode]) {
      const permissionId = permissionByCode.get(permissionCode);
      if (!permissionId) throw new Error(`Permission absente : ${permissionCode}`);
      await db
        .insert(rolePermissions)
        .values({ roleId: role.id, permissionId })
        .onConflictDoNothing();
    }
  }

  const adminEmail = process.env.SEED_ADMIN_EMAIL;
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    const passwordHash = await hashSecret(adminPassword);
    const [admin] = await db
      .insert(users)
      .values({
        tenantId: tenant.id,
        email: adminEmail.toLowerCase(),
        name: process.env.SEED_ADMIN_NAME ?? "Administrateur",
        passwordHash,
        role: "admin",
        active: true,
      })
      .onConflictDoUpdate({
        target: [users.tenantId, users.email],
        set: { passwordHash, active: true, name: process.env.SEED_ADMIN_NAME ?? "Administrateur" },
      })
      .returning({ id: users.id });

    if (admin) {
      const [adminRole] = await db
        .select({ id: roles.id })
        .from(roles)
        .where(and(eq(roles.tenantId, tenant.id), eq(roles.code, "admin")))
        .limit(1);

      if (adminRole) {
        await db
          .insert(userRoles)
          .values({ userId: admin.id, roleId: adminRole.id })
          .onConflictDoNothing();
      }
    }

    console.log(`Compte admin créé/mis à jour : ${adminEmail}`);
  } else {
    console.log(
      "Aucun compte admin créé : définir SEED_ADMIN_EMAIL et SEED_ADMIN_PASSWORD (jamais de mot de passe par défaut).",
    );
  }

  console.log(`Seed OK — tenant ${tenant.code} (${tenant.id})`);
  console.log(`Permissions : ${PERMISSIONS.length} · Rôles : ${ROLES.length}`);
} finally {
  await client.end();
}
