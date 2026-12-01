import { eq, inArray } from "drizzle-orm";
import type { Database, Transaction } from "@wasteconnect/db";
import {
  permissions,
  rolePermissions,
  roles,
  userRoles,
  users,
} from "@wasteconnect/db";
import { isPermission, isRole, type Permission, type Role } from "@wasteconnect/rbac";

/**
 * Autorisation effective d'un utilisateur.
 *
 * Source de vérité : la base (`users.role` + `user_roles`) et les permissions
 * du tenant (`role_permissions`). La matrice statique `ROLE_PERMISSIONS` ne sert
 * qu'au seed et aux tests purs.
 *
 * Doit être appelé dans une transaction où `app.tenant_id` est positionné :
 * les policies RLS de `roles`, `user_roles` et `role_permissions` filtrent le tenant.
 */
export interface Authorization {
  roles: Role[];
  permissions: Permission[];
  primaryRole: Role;
}

export async function loadAuthorization(
  db: Database | Transaction,
  user: typeof users.$inferSelect,
): Promise<Authorization | null> {
  const assignedRoles = await db
    .select({ code: roles.code })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, user.id));

  const roleCodes = new Set<Role>();

  // Le rôle principal reste `users.role` pour la compatibilité P1b.
  if (isRole(user.role)) {
    roleCodes.add(user.role);
  }

  for (const row of assignedRoles) {
    if (isRole(row.code)) {
      roleCodes.add(row.code);
    }
  }

  const roleList = [...roleCodes];
  const [firstRole] = roleList;
  if (!firstRole) {
    return null;
  }

  const permissionRows = await db
    .selectDistinct({ code: permissions.code })
    .from(rolePermissions)
    .innerJoin(roles, eq(rolePermissions.roleId, roles.id))
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(inArray(roles.code, roleList));

  const permissionList = [
    ...new Set(
      permissionRows.map((row) => row.code).filter(isPermission),
    ),
  ];

  const primaryRole =
    isRole(user.role) && roleList.includes(user.role) ? user.role : firstRole;

  return {
    roles: roleList,
    permissions: permissionList,
    primaryRole,
  };
}
