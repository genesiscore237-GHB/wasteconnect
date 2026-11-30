import { describe, expect, it } from "vitest";
import {
  can,
  isRole,
  PermissionDeniedError,
  permissionsFor,
  requirePermission,
} from "../src/index";

describe("RBAC", () => {
  it("donne toutes les permissions à l'administrateur", () => {
    expect(can("admin", "settings.write")).toBe(true);
    expect(can("admin", "missions.assign")).toBe(true);
  });

  it("interdit au collecteur d'affecter une mission", () => {
    expect(can("collector", "missions.execute")).toBe(true);
    expect(can("collector", "missions.assign")).toBe(false);
  });

  it("interdit au client de rapprocher un paiement", () => {
    expect(can("client", "requests.create")).toBe(true);
    expect(can("client", "payments.reconcile")).toBe(false);
  });

  it("autorise le gestionnaire de dépôt à confirmer une réception", () => {
    expect(can("destination", "reception.write")).toBe(true);
    expect(can("destination", "missions.assign")).toBe(false);
  });

  it("refuse explicitement une permission absente", () => {
    expect(() => requirePermission("support", "users.write")).toThrow(PermissionDeniedError);
  });

  it("reconnaît les rôles valides et rejette les autres", () => {
    expect(isRole("operations")).toBe(true);
    expect(isRole("superuser")).toBe(false);
  });

  it("retourne une matrice stable pour chaque rôle", () => {
    expect(permissionsFor("admin").length).toBeGreaterThan(permissionsFor("client").length);
  });
});
