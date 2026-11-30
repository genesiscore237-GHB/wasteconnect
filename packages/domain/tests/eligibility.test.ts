import { describe, expect, it } from "vitest";
import { evaluateCollectorEligibility } from "../src/eligibility";
import type { CollectorProfile } from "../src/types";

const collector: CollectorProfile = {
  id: "c1",
  active: true,
  categories: ["menager", "recyclable"],
  zones: ["biyem-assi"],
  documentsValid: true,
  availability: "available",
  capacityKg: 500,
};

const request = {
  category: "menager",
  zone: "biyem-assi",
  estimatedWeightKg: 120,
};

describe("éligibilité d'un collecteur", () => {
  it("autorise un collecteur actif, compatible et disponible", () => {
    const result = evaluateCollectorEligibility(collector, request);
    expect(result.allowed).toBe(true);
    expect(result.reasons).toHaveLength(0);
  });

  it("bloque un compte inactif", () => {
    const result = evaluateCollectorEligibility({ ...collector, active: false }, request);
    expect(result.allowed).toBe(false);
    expect(result.reasons).toContain("Compte collecteur inactif");
  });

  it("bloque une catégorie non compatible", () => {
    const result = evaluateCollectorEligibility(collector, {
      ...request,
      category: "biomedical",
    });
    expect(result.allowed).toBe(false);
    expect(result.reasons).toContain("Catégorie de déchets non compatible");
  });

  it("bloque une zone non couverte", () => {
    const result = evaluateCollectorEligibility(collector, {
      ...request,
      zone: "mvan",
    });
    expect(result.allowed).toBe(false);
    expect(result.reasons).toContain("Zone de service non compatible");
  });

  it("bloque une capacité insuffisante", () => {
    const result = evaluateCollectorEligibility(collector, {
      ...request,
      estimatedWeightKg: 900,
    });
    expect(result.allowed).toBe(false);
    expect(result.reasons).toContain("Capacité insuffisante pour la quantité estimée");
  });

  it("avertit sans bloquer si le collecteur est chargé", () => {
    const result = evaluateCollectorEligibility(
      { ...collector, availability: "busy" },
      request,
    );
    expect(result.allowed).toBe(true);
    expect(result.warnings).toContain("Collecteur chargé : vérifier la disponibilité réelle");
  });
});
