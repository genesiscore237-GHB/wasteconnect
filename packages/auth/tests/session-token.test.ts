import { describe, expect, it } from "vitest";
import {
  generateSessionToken,
  hashSessionToken,
  isValidSessionToken,
  sessionTokenMatches,
} from "../src/session-token";

describe("jeton de session", () => {
  it("génère un jeton base64url de 43 caractères", () => {
    const token = generateSessionToken();
    expect(token).toHaveLength(43);
    expect(isValidSessionToken(token)).toBe(true);
  });

  it("ne stocke jamais le jeton en clair", () => {
    const token = generateSessionToken();
    const hash = hashSessionToken(token);
    expect(hash).toHaveLength(64);
    expect(hash).not.toContain(token);
  });

  it("vérifie le jeton en temps constant", () => {
    const token = generateSessionToken();
    expect(sessionTokenMatches(token, hashSessionToken(token))).toBe(true);
    expect(sessionTokenMatches(generateSessionToken(), hashSessionToken(token))).toBe(false);
  });

  it("rejette un hash malformé sans lever d'exception", () => {
    expect(sessionTokenMatches(generateSessionToken(), "pas-un-hash")).toBe(false);
  });
});
