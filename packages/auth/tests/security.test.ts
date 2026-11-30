import { describe, expect, it } from "vitest";
import { requiresTotp, totpSatisfied } from "../src/remote-policy";
import { hashSecret, verifySecret } from "../src/argon2";

describe("politique TOTP", () => {
  it("exige TOTP pour les rôles sensibles", () => {
    expect(requiresTotp("admin")).toBe(true);
    expect(requiresTotp("operations")).toBe(true);
    expect(requiresTotp("support")).toBe(true);
  });

  it("ne bloque pas les clients et collecteurs au MVP", () => {
    expect(requiresTotp("client")).toBe(false);
    expect(requiresTotp("collector")).toBe(false);
    expect(totpSatisfied({ totpEnabled: false }, "client")).toBe(true);
  });

  it("refuse un admin sans TOTP activé", () => {
    expect(totpSatisfied({ totpEnabled: false }, "admin")).toBe(false);
    expect(totpSatisfied({ totpEnabled: true }, "admin")).toBe(true);
  });
});

describe("Argon2id", () => {
  it("hache et vérifie un secret", async () => {
    const hash = await hashSecret("WasteConnect2026!");
    expect(hash.startsWith("$argon2")).toBe(true);
    expect(await verifySecret(hash, "WasteConnect2026!")).toBe(true);
    expect(await verifySecret(hash, "MauvaisMotDePasse!")).toBe(false);
  });

  it("refuse un hash malformé sans lever d'exception", async () => {
    expect(await verifySecret("pas-un-hash", "test")).toBe(false);
  });
});
