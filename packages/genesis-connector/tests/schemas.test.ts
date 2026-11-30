import { describe, expect, it } from "vitest";
import { genesisContextSchema } from "../src/schemas";

const validContext = {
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
  subscription: null,
  entitlements: {
    modules: [],
    limits: { users: 3, extraSeats: 0 },
    readOnly: false,
  },
  member: null,
  issuedAt: "2026-11-30T00:00:00.000Z",
  expiresAt: "2026-11-30T00:05:00.000Z",
  cacheTtlSeconds: 60,
};

describe("contrat Genesis", () => {
  it("accepte un contexte conforme", () => {
    expect(genesisContextSchema.safeParse(validContext).success).toBe(true);
  });

  it("refuse un contexte sans entitlements", () => {
    const { entitlements: _entitlements, ...invalid } = validContext;
    expect(genesisContextSchema.safeParse(invalid).success).toBe(false);
  });

  it("accepte un abonnement null (essai non provisionné)", () => {
    expect(genesisContextSchema.safeParse(validContext).success).toBe(true);
  });
});
