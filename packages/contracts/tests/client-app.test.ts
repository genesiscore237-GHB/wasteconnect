import { describe, expect, it } from "vitest";
import {
  clientComplaintCreateSchema,
  clientRequestCreateSchema,
} from "../src/index";

const CLIENT_ID = "00000000-0000-4000-8000-000000000001";
const CATEGORY_ID = "00000000-0000-4000-8000-000000000002";
const ZONE_ID = "00000000-0000-4000-8000-000000000003";

const BASE = {
  categories: [CATEGORY_ID],
  estimatedQuantity: { value: 100, unit: "kg" as const },
  address: {
    zoneId: ZONE_ID,
    city: "Yaoundé",
    district: "Biyem-Assi",
    description: "Portail vert après la pharmacie",
  },
  slotDate: "2026-12-10",
  slotWindow: "08:00–10:00",
};

describe("application client — création de demande", () => {
  it("accepte une demande valide sans clientId fourni", () => {
    expect(clientRequestCreateSchema.safeParse(BASE).success).toBe(true);
  });

  it("ne conserve pas un clientId fourni par le client", () => {
    const parsed = clientRequestCreateSchema.parse({ ...BASE, clientId: CLIENT_ID });
    expect("clientId" in parsed).toBe(false);
  });

  it("refuse une demande sans catégorie", () => {
    expect(
      clientRequestCreateSchema.safeParse({ ...BASE, categories: [] }).success,
    ).toBe(false);
  });

  it("refuse une adresse sans quartier", () => {
    expect(
      clientRequestCreateSchema.safeParse({
        ...BASE,
        address: { ...BASE.address, district: "" },
      }).success,
    ).toBe(false);
  });

  it("refuse un créneau vide", () => {
    expect(
      clientRequestCreateSchema.safeParse({ ...BASE, slotWindow: "" }).success,
    ).toBe(false);
  });
});

describe("application client — réclamation", () => {
  it("accepte une réclamation minimale", () => {
    expect(
      clientComplaintCreateSchema.safeParse({
        subject: "Collecte non réalisée",
        description: "Le collecteur n’est pas venu au créneau prévu.",
      }).success,
    ).toBe(true);
  });

  it("refuse une description trop courte", () => {
    expect(
      clientComplaintCreateSchema.safeParse({
        subject: "Problème",
        description: "court",
      }).success,
    ).toBe(false);
  });
});
