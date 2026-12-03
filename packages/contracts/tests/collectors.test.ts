import { describe, expect, it } from "vitest";
import {
  COLLECTOR_AVAILABILITY,
  collectorCreateSchema,
} from "../src/index";

const CLIENT_ID = "00000000-0000-4000-8000-000000000001";

describe("collecteurs — contrats", () => {
  it("expose les trois disponibilités", () => {
    expect(COLLECTOR_AVAILABILITY).toEqual([
      "available",
      "unavailable",
      "busy",
    ]);
  });

  it("accepte un collecteur valide", () => {
    expect(
      collectorCreateSchema.safeParse({
        email: "collector@example.com",
        capacityKg: 120,
        availability: "available",
        documentsValid: true,
        categoryIds: [CLIENT_ID],
        zoneIds: [],
      }).success,
    ).toBe(true);
  });

  it("refuse une capacité négative", () => {
    expect(
      collectorCreateSchema.safeParse({
        email: "collector@example.com",
        capacityKg: -1,
        availability: "available",
        documentsValid: false,
      }).success,
    ).toBe(false);
  });
});
