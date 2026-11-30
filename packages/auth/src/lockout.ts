/**
 * Verrouillage après échecs — SECURITE-ALIGNEMENT v1.1 :
 * 5 échecs → verrouillage temporaire 15 min, tentatives journalisées.
 * Logique pure, testable, sans horloge implicite.
 */

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MINUTES = 15;

export interface LockoutState {
  failedAttempts: number;
  lockedUntil: Date | null;
}

export const INITIAL_LOCKOUT_STATE: LockoutState = {
  failedAttempts: 0,
  lockedUntil: null,
};

export function isLocked(state: LockoutState, now: Date): boolean {
  return state.lockedUntil !== null && state.lockedUntil.getTime() > now.getTime();
}

export function canAttempt(state: LockoutState, now: Date): boolean {
  return !isLocked(state, now);
}

export function registerFailure(state: LockoutState, now: Date): LockoutState {
  // Si le verrou est expiré, on repart d'un compteur propre.
  const base =
    state.lockedUntil !== null && state.lockedUntil.getTime() <= now.getTime()
      ? INITIAL_LOCKOUT_STATE
      : state;

  const failedAttempts = base.failedAttempts + 1;
  if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
    return {
      failedAttempts,
      lockedUntil: new Date(now.getTime() + LOCKOUT_MINUTES * 60_000),
    };
  }
  return { failedAttempts, lockedUntil: null };
}

export function registerSuccess(): LockoutState {
  return { ...INITIAL_LOCKOUT_STATE };
}
