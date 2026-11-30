import { describe, expect, it } from "vitest";
import {
  INITIAL_LOCKOUT_STATE,
  canAttempt,
  isLocked,
  registerFailure,
  registerSuccess,
} from "../src/lockout";

const now = new Date("2026-11-30T10:00:00.000Z");

describe("verrouillage après échecs", () => {
  it("verrouille après 5 échecs pendant 15 minutes", () => {
    let state = INITIAL_LOCKOUT_STATE;
    for (let i = 0; i < 5; i += 1) {
      state = registerFailure(state, now);
    }
    expect(state.failedAttempts).toBe(5);
    expect(isLocked(state, now)).toBe(true);
    expect(canAttempt(state, now)).toBe(false);
  });

  it("laisse passer avant le 5e échec", () => {
    let state = INITIAL_LOCKOUT_STATE;
    for (let i = 0; i < 4; i += 1) {
      state = registerFailure(state, now);
    }
    expect(canAttempt(state, now)).toBe(true);
  });

  it("autorise une nouvelle tentative après expiration du verrou", () => {
    let state = INITIAL_LOCKOUT_STATE;
    for (let i = 0; i < 5; i += 1) {
      state = registerFailure(state, now);
    }
    const later = new Date(now.getTime() + 16 * 60_000);
    expect(canAttempt(state, later)).toBe(true);
  });

  it("réinitialise après succès", () => {
    const state = registerSuccess();
    expect(state.failedAttempts).toBe(0);
    expect(state.lockedUntil).toBeNull();
  });
});
