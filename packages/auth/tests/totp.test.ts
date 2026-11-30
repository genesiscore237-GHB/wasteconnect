import { describe, expect, it } from "vitest";
import {
  generateTotp,
  generateTotpSecret,
  totpUri,
  verifyTotp,
} from "../src/totp";

const NOW = 1_700_000_000_000;

describe("TOTP (RFC 6238)", () => {
  it("génère un secret base32 utilisable", () => {
    const secret = generateTotpSecret();
    expect(secret).toMatch(/^[A-Z2-7]+$/);
    expect(secret.length).toBeGreaterThanOrEqual(32);
  });

  it("accepte le code courant et la fenêtre voisine", () => {
    const secret = generateTotpSecret();
    const code = generateTotp(secret, NOW);
    expect(verifyTotp(secret, code, 1, NOW)).toBe(true);
    expect(verifyTotp(secret, generateTotp(secret, NOW - 30_000), 1, NOW)).toBe(true);
    expect(verifyTotp(secret, generateTotp(secret, NOW + 30_000), 1, NOW)).toBe(true);
  });

  it("refuse un code faux, hors fenêtre ou mal formé", () => {
    const secret = generateTotpSecret();
    expect(verifyTotp(secret, "000000", 1, NOW)).toBe(false);
    expect(verifyTotp(secret, generateTotp(secret, NOW + 120_000), 1, NOW)).toBe(false);
    expect(verifyTotp(secret, "12345", 1, NOW)).toBe(false);
  });

  it("produit une URI otpauth complète", () => {
    const uri = totpUri("ABCDEF234567", "owner@wasteconnect.cm");
    expect(uri).toContain("otpauth://totp/WasteConnect%3Aowner%40wasteconnect.cm");
    expect(uri).toContain("issuer=WasteConnect");
    expect(uri).toContain("secret=ABCDEF234567");
  });
});
