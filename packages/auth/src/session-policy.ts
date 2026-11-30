/**
 * Politique de session — session en base, 1 seule active, expiration absolue
 * et inactivité. Le JWT ne porte que sessionId + tokenVersion.
 */

export interface SessionPolicy {
  absoluteHours: number;
  idleMinutes: number;
}

export const DEFAULT_SESSION_POLICY: SessionPolicy = {
  absoluteHours: 24,
  idleMinutes: 60,
};

export interface SessionTimestamps {
  createdAt: Date;
  lastSeenAt: Date;
}

export type SessionExpiryReason = "absolute" | "idle" | null;

export function evaluateSessionExpiry(
  timestamps: SessionTimestamps,
  now: Date,
  policy: SessionPolicy = DEFAULT_SESSION_POLICY,
): { expired: boolean; reason: SessionExpiryReason } {
  const absoluteLimit = timestamps.createdAt.getTime() + policy.absoluteHours * 3_600_000;
  if (now.getTime() >= absoluteLimit) {
    return { expired: true, reason: "absolute" };
  }
  const idleLimit = timestamps.lastSeenAt.getTime() + policy.idleMinutes * 60_000;
  if (now.getTime() >= idleLimit) {
    return { expired: true, reason: "idle" };
  }
  return { expired: false, reason: null };
}
