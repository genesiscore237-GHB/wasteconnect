import { and, eq, isNull } from "drizzle-orm";
import type { Database } from "@wasteconnect/db";
import { sessions, tenants, users } from "@wasteconnect/db";
import {
  DEFAULT_SESSION_POLICY,
  generateSessionToken,
  hashSessionToken,
  isLocked,
  registerFailure,
  verifySecret,
} from "@wasteconnect/auth";

/**
 * Authentification credentials — service serveur unique, testable sans NextAuth.
 * Règles : 1 session active par utilisateur, verrouillage 5 échecs, session en base,
 * jeton opaque haché, expiration absolue + inactivité.
 */

export interface AuthInput {
  db: Database;
  tenantCode: string;
  email: string;
  password: string;
  ip?: string | null;
  userAgent?: string | null;
  now?: Date;
}

export type AuthFailureReason =
  | "INVALID_CREDENTIALS"
  | "LOCKED"
  | "INACTIVE";

export type AuthResult =
  | {
      ok: true;
      tenant: typeof tenants.$inferSelect;
      user: typeof users.$inferSelect;
      session: typeof sessions.$inferSelect;
      sessionToken: string;
    }
  | {
      ok: false;
      reason: AuthFailureReason;
      lockedUntil?: Date | null;
    };

export async function authenticateCredentials(input: AuthInput): Promise<AuthResult> {
  const { db, tenantCode, password, ip, userAgent } = input;
  const now = input.now ?? new Date();
  const email = input.email.trim().toLowerCase();

  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.code, tenantCode))
    .limit(1);

  // Message générique : ne pas révéler l'existence du tenant ou du compte.
  if (!tenant) return { ok: false, reason: "INVALID_CREDENTIALS" };

  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.tenantId, tenant.id), eq(users.email, email)))
    .limit(1);

  if (!user) return { ok: false, reason: "INVALID_CREDENTIALS" };
  if (!user.active) return { ok: false, reason: "INACTIVE" };

  const lockState = {
    failedAttempts: user.failedAttempts,
    lockedUntil: user.lockedUntil,
  };

  if (isLocked(lockState, now)) {
    return { ok: false, reason: "LOCKED", lockedUntil: user.lockedUntil };
  }

  const valid = await verifySecret(user.passwordHash, password);
  if (!valid) {
    const next = registerFailure(lockState, now);
    await db
      .update(users)
      .set({ failedAttempts: next.failedAttempts, lockedUntil: next.lockedUntil })
      .where(eq(users.id, user.id));
    return {
      ok: false,
      reason: next.lockedUntil ? "LOCKED" : "INVALID_CREDENTIALS",
      lockedUntil: next.lockedUntil,
    };
  }

  const sessionToken = generateSessionToken();
  const tokenHash = hashSessionToken(sessionToken);
  const expiresAt = new Date(
    now.getTime() + DEFAULT_SESSION_POLICY.absoluteHours * 3_600_000,
  );

  const session = await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ failedAttempts: 0, lockedUntil: null })
      .where(eq(users.id, user.id));

    // Une seule session active : révoque les précédentes.
    await tx
      .update(sessions)
      .set({ revokedAt: now })
      .where(and(eq(sessions.userId, user.id), isNull(sessions.revokedAt)));

    const [created] = await tx
      .insert(sessions)
      .values({
        tenantId: tenant.id,
        userId: user.id,
        tokenHash,
        ip: ip ?? null,
        userAgent: userAgent ?? null,
        expiresAt,
      })
      .returning();

    if (!created) throw new Error("Session non créée");
    return created;
  });

  return { ok: true, tenant, user, session, sessionToken };
}
