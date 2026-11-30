import { describe, expect, it } from "vitest";
import { evaluateSessionExpiry } from "../src/session-policy";

const createdAt = new Date("2026-11-30T08:00:00.000Z");

describe("politique de session", () => {
  it("accepte une session récente", () => {
    const result = evaluateSessionExpiry(
      { createdAt, lastSeenAt: new Date("2026-11-30T10:00:00.000Z") },
      new Date("2026-11-30T10:30:00.000Z"),
      { absoluteHours: 24, idleMinutes: 60 },
    );
    expect(result.expired).toBe(false);
  });

  it("expire après inactivité", () => {
    const result = evaluateSessionExpiry(
      { createdAt, lastSeenAt: new Date("2026-11-30T09:00:00.000Z") },
      new Date("2026-11-30T10:30:00.000Z"),
      { absoluteHours: 24, idleMinutes: 60 },
    );
    expect(result).toEqual({ expired: true, reason: "idle" });
  });

  it("expire en durée absolue", () => {
    const result = evaluateSessionExpiry(
      {
        createdAt: new Date("2026-11-29T08:00:00.000Z"),
        lastSeenAt: new Date("2026-11-30T09:59:00.000Z"),
      },
      new Date("2026-11-30T10:00:00.000Z"),
      { absoluteHours: 24, idleMinutes: 60 },
    );
    expect(result).toEqual({ expired: true, reason: "absolute" });
  });
});
