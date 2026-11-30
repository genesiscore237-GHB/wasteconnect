import { describe, expect, it } from "vitest";
import {
  CLIENT_TYPES,
  CLIENT_TYPE_LABELS,
  NOTIFICATION_CHANNELS,
  clientCreateSchema,
  clientUpdateSchema,
  clientContactCreateSchema,
  clientAddressCreateSchema,
} from "../src/index";

/**
 * Garde-fous CDC — module Clients.
 * Ces tests empêchent de réduire à nouveau les types/champs validés par le CDC.
 */

const BASE_CLIENT = {
  type: "individual" as const,
  name: "Client Test",
  phone: "+237600000000",
  email: "",
  notificationPreference: "email" as const,
};

describe("CDC clients — types", () => {
  it("modélise les 6 types CDC + immeuble", () => {
    expect(CLIENT_TYPES).toEqual([
      "individual",
      "household",
      "business",
      "company",
      "organization",
      "institution",
      "building",
    ]);
  });

  it("fournit un libellé pour chaque type", () => {
    for (const type of CLIENT_TYPES) {
      expect(CLIENT_TYPE_LABELS[type]).toBeTruthy();
    }
    expect(CLIENT_TYPE_LABELS.individual).toBe("Particulier");
    expect(CLIENT_TYPE_LABELS.household).toBe("Ménage");
    expect(CLIENT_TYPE_LABELS.business).toBe("Commerce");
    expect(CLIENT_TYPE_LABELS.company).toBe("Entreprise");
    expect(CLIENT_TYPE_LABELS.organization).toBe("Organisation");
    expect(CLIENT_TYPE_LABELS.institution).toBe("Institution");
    expect(CLIENT_TYPE_LABELS.building).toBe("Immeuble");
  });

  it("accepte tous les types CDC à la création", () => {
    for (const type of CLIENT_TYPES) {
      expect(clientCreateSchema.safeParse({ ...BASE_CLIENT, type }).success).toBe(true);
    }
  });
});

describe("CDC clients — champs obligatoires", () => {
  it("exige le téléphone", () => {
    const { phone: _phone, ...withoutPhone } = BASE_CLIENT;
    expect(clientCreateSchema.safeParse(withoutPhone).success).toBe(false);
  });

  it("refuse un téléphone trop court", () => {
    expect(clientCreateSchema.safeParse({ ...BASE_CLIENT, phone: "123" }).success).toBe(false);
  });

  it("accepte un e-mail vide (facultatif)", () => {
    expect(clientCreateSchema.safeParse({ ...BASE_CLIENT, email: "" }).success).toBe(true);
  });

  it("refuse un e-mail invalide", () => {
    expect(clientCreateSchema.safeParse({ ...BASE_CLIENT, email: "pas-un-email" }).success).toBe(
      false,
    );
  });

  it("applique la préférence de notification par défaut", () => {
    const { notificationPreference: _pref, ...withoutPref } = BASE_CLIENT;
    const parsed = clientCreateSchema.safeParse(withoutPref);
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.notificationPreference).toBe("email");
  });

  it("modélise les 4 canaux de notification", () => {
    expect(NOTIFICATION_CHANNELS).toEqual(["email", "sms", "whatsapp", "none"]);
  });
});

describe("CDC clients — contacts et adresses", () => {
  it("exige un nom de contact", () => {
    expect(
      clientContactCreateSchema.safeParse({ clientId: crypto.randomUUID(), name: "" }).success,
    ).toBe(false);
  });

  it("accepte une adresse avec zone, accès et contact sur place", () => {
    const parsed = clientAddressCreateSchema.safeParse({
      clientId: crypto.randomUUID(),
      zoneId: crypto.randomUUID(),
      city: "Yaoundé",
      district: "Biyem-Assi",
      description: "Immeuble de test",
      accessInstructions: "Portail à gauche",
      siteContactName: "Gardien",
      siteContactPhone: "+237611111111",
    });
    expect(parsed.success).toBe(true);
  });

  it("refuse une mise à jour client sans téléphone", () => {
    expect(
      clientUpdateSchema.safeParse({
        id: crypto.randomUUID(),
        type: "household",
        name: "Client",
        email: "",
        notificationPreference: "sms",
        active: true,
      }).success,
    ).toBe(false);
  });
});
