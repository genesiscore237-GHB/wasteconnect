import { describe, expect, it } from "vitest";
import {
  can,
  canAccessAnyBackoffice,
  canAccessBackoffice,
  isPermission,
  isRole,
  PermissionDeniedError,
  permissionsFor,
  permissionsForRoles,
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
    expect(can("client", "client.profile.update")).toBe(true);
    expect(can("client", "payments.reconcile")).toBe(false);
  });

  it("autorise le gestionnaire de dépôt et l'exploitation à confirmer une réception", () => {
    expect(can("destination", "reception.write")).toBe(true);
    expect(can("operations", "reception.write")).toBe(true);
    expect(can("destination", "missions.assign")).toBe(false);
  });

  it("autorise l'exploitation à rapprocher un paiement", () => {
    expect(can("operations", "payments.reconcile")).toBe(true);
    expect(can("client", "payments.reconcile")).toBe(false);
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

  it("réserve le back-office aux rôles staff", () => {
    expect(canAccessBackoffice("admin")).toBe(true);
    expect(canAccessBackoffice("operations")).toBe(true);
    expect(canAccessBackoffice("support")).toBe(true);
    expect(canAccessBackoffice("client")).toBe(false);
    expect(canAccessBackoffice("collector")).toBe(false);
  });

  it("réserve la lecture des référentiels au staff", () => {
    expect(can("operations", "referentials.read")).toBe(true);
    expect(can("client", "referentials.read")).toBe(false);
  });

  it("sépare les permissions back-office des permissions client", () => {
    expect(can("operations", "requests.read.all")).toBe(true);
    expect(can("client", "requests.read.all")).toBe(false);
    expect(can("operations", "requests.create.assisted")).toBe(true);
    expect(can("client", "requests.create.assisted")).toBe(false);
    expect(can("client", "requests.create")).toBe(true);
  });

  it("reconnaît les permissions valides et rejette les autres", () => {
    expect(isPermission("clients.read")).toBe(true);
    expect(isPermission("clients.delete")).toBe(false);
  });

  it("calcule l'union des permissions de plusieurs rôles", () => {
    const union = permissionsForRoles(["client", "support"]);
    expect(union).toContain("requests.create");
    expect(union).toContain("clients.read");
    expect(union).not.toContain("settings.write");
  });

  it("autorise le back-office si au moins un rôle est staff", () => {
    expect(canAccessAnyBackoffice(["client", "support"])).toBe(true);
    expect(canAccessAnyBackoffice(["client", "collector"])).toBe(false);
    expect(canAccessAnyBackoffice([])).toBe(false);
  });
});
