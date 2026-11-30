import { describe, expect, it } from "vitest";
import { validatePassword } from "../src/password-policy";

describe("politique de mot de passe", () => {
  it("accepte un mot de passe conforme", () => {
    expect(validatePassword("WasteConnect2026!").ok).toBe(true);
  });

  it("refuse moins de 12 caractères", () => {
    const result = validatePassword("Abcdef1!");
    expect(result.ok).toBe(false);
    expect(result.errors.join(" ")).toMatch(/12/);
  });

  it("exige majuscule, minuscule, chiffre et caractère spécial", () => {
    expect(validatePassword("abcdefghijkl").ok).toBe(false);
    expect(validatePassword("ABCDEFGHIJKL").ok).toBe(false);
    expect(validatePassword("Abcdefghijkl").ok).toBe(false);
    expect(validatePassword("Abcdefghijk1").ok).toBe(false);
    expect(validatePassword("Abcdefghij1!").ok).toBe(true);
  });
});
