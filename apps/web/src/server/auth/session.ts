import { and, eq, isNull } from "drizzle-orm";
import type { Database, Transaction } from "@wasteconnect/db";
import { sessions, tenants, users } from "@wasteconnect/db";
import { DEFAULT_SESSION_POLICY, sessionTokenMatches } from "@wasteconnect/auth";
import type { Permission, Role } from "@wasteconnect/rbac";
import { loadAuthorization } from "./authorization";

/**
 * Validation serveur d'une session à chaque accès protégé.
 * Ne jamais faire confiance au seul JWT : la base est la source de vérité.
 */

export interface SessionClaims {
  userId: string;
  sessionId: string;
  sessionToken: string;
  tokenVersion: number;
}

export type SessionValidation =
  | {
      ok: true;
      user: typeof users.$inferSelect;
      tenant: typeof tenants.$inferSelect;
      session: typeof sessions.$inferSelect;
      roles: Role[];
      permissions: Permission[];
      primaryRole: Role;
    }
  | { ok: false; reason: string };

export async function validateSession(
  db: Database | Transaction,
  claims: SessionClaims,
  now: Date = new Date(),
): Promise<SessionValidation> {
  const rows = await db
    .select({ session: sessions, user: users, tenant: tenants })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .innerJoin(tenants, eq(users.tenantId, tenants.id))
    .where(eq(sessions.id, claims.sessionId))
    .limit(1);

  const row = rows[0];
  if (!row) return { ok: false, reason: "session_not_found" };
  if (row.session.userId !== claims.userId) {
    return { ok: false, reason: "session_user_mismatch" };
  }
  if (row.session.revokedAt) return { ok: false, reason: "session_revoked" };

  if (row.session.expiresAt.getTime() <= now.getTime()) {
    return { ok: false, reason: "session_expired" };
  }

  const idleLimit =
    row.session.lastSeenAt.getTime() + DEFAULT_SESSION_POLICY.idleMinutes * 60_000;
  if (now.getTime() >= idleLimit) {
    return { ok: false, reason: "session_idle" };
  }

  if (!sessionTokenMatches(claims.sessionToken, row.session.tokenHash)) {
    return { ok: false, reason: "session_token_invalid" };
  }

  if (!row.user.active) return { ok: false, reason: "user_inactive" };
  if (row.user.tokenVersion !== claims.tokenVersion) {
    return { ok: false, reason: "token_version_mismatch" };
  }

  const authorization = await loadAuthorization(db, row.user);
  if (!authorization) {
    return { ok: false, reason: "role_missing" };
  }

  // Mise à jour throttlée : évite une écriture à chaque requête.
  if (now.getTime() - row.session.lastSeenAt.getTime() > 5 * 60_000) {
    await db
      .update(sessions)
      .set({ lastSeenAt: now })
      .where(eq(sessions.id, row.session.id));
  }

  return {
    ok: true,
    user: row.user,
    tenant: row.tenant,
    session: row.session,
    roles: authorization.roles,
    permissions: authorization.permissions,
    primaryRole: authorization.primaryRole,
  };
}

export async function revokeSession(
  db: Database | Transaction,
  sessionId: string,
  now: Date = new Date(),
): Promise<void> {
  await db.update(sessions).set({ revokedAt: now }).where(eq(sessions.id, sessionId));
}

export async function revokeAllSessionsForUser(
  db: Database | Transaction,
  userId: string,
  now: Date = new Date(),
): Promise<void> {
  await db
    .update(sessions)
    .set({ revokedAt: now })
    .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)));
}
