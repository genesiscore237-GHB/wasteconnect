import { describe, expect, it } from "vitest";
import {
  evalBillingGate,
  evalModuleGate,
  evalReadOnly,
  evalSeatsGate,
  parseEnforceFlag,
} from "../src/gates";
import type { GenesisContext } from "../src/schemas";

const context: GenesisContext = {
  solution: { code: "wasteconnect", name: "WasteConnect", vertical: "dechets" },
  tenant: {
    id: "t1",
    code: "ENT-WASTECONNECT",
    name: "WasteConnect Pilote",
    vertical: "dechets",
    status: "trial",
    customer: { id: "c1", code: "CUS-WASTECONNECT", name: "WasteConnect" },
    instance: { environment: "preview", status: "active" },
  },
  subscription: {
    status: "trialing",
    planCode: "essentiel",
    planName: "Essentiel",
    currentPeriodEnd: null,
    trialEndsAt: "2026-12-30",
    extraSeats: 0,
    discountPercent: 0,
  },
  entitlements: {
    modules: ["socle", "utilisateurs", "collectes"],
    limits: { users: 3, extraSeats: 0 },
    readOnly: false,
  },
  member: null,
  issuedAt: "2026-11-30T00:00:00.000Z",
  expiresAt: "2026-11-30T00:05:00.000Z",
  cacheTtlSeconds: 60,
};

describe("gates Genesis", () => {
  it("parse les drapeaux d'enforcement", () => {
    expect(parseEnforceFlag("1")).toBe(true);
    expect(parseEnforceFlag("true")).toBe(true);
    expect(parseEnforceFlag("0")).toBe(false);
    expect(parseEnforceFlag(undefined)).toBe(false);
  });

  it("laisse passer quand l'enforcement est désactivé", () => {
    expect(evalBillingGate(null, false).allowed).toBe(true);
    expect(evalModuleGate("inconnu", null, false).allowed).toBe(true);
    expect(evalSeatsGate(999, null, false).allowed).toBe(true);
  });

  it("bloque un abonnement suspendu si l'enforcement est actif", () => {
    const suspended = {
      ...context,
      subscription: { ...context.subscription!, status: "suspended" },
    };
    const result = evalBillingGate(suspended.subscription, true);
    expect(result.allowed).toBe(false);
    expect(result.reason).toContain("suspended");
  });

  it("bloque un module absent de l'offre", () => {
    expect(evalModuleGate("collectes", context, true).allowed).toBe(true);
    expect(evalModuleGate("marketplace", context, true).allowed).toBe(false);
  });

  it("bloque le dépassement de sièges", () => {
    expect(evalSeatsGate(3, context, true).allowed).toBe(true);
    expect(evalSeatsGate(4, context, true).allowed).toBe(false);
  });

  it("signale le mode lecture seule", () => {
    const readOnly = {
      ...context,
      entitlements: { ...context.entitlements, readOnly: true },
    };
    expect(evalReadOnly(readOnly, true)).toBe(true);
    expect(evalReadOnly(readOnly, false)).toBe(false);
  });
});
