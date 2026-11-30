import { describe, expect, it } from "vitest";
import {
  canTransitionMission,
  canTransitionPayment,
  canTransitionRequest,
} from "../src/statuses";

describe("cycle de vie de la demande", () => {
  it("accepte le parcours nominal soumise → à qualifier", () => {
    expect(canTransitionRequest("submitted", "qualification")).toBe(true);
  });

  it("accepte l'acceptation d'un devis envoyé", () => {
    expect(canTransitionRequest("quote_sent", "accepted")).toBe(true);
  });

  it("refuse de sauter de brouillon à réalisée", () => {
    expect(canTransitionRequest("draft", "done")).toBe(false);
  });

  it("refuse de transformer un refus en acceptation sans nouvelle action", () => {
    expect(canTransitionRequest("refused", "accepted")).toBe(false);
  });

  it("conserve la clôture comme état terminal", () => {
    expect(canTransitionRequest("closed", "in_progress")).toBe(false);
  });
});

describe("cycle de vie de la mission", () => {
  it("accepte l'affectation puis l'acceptation du collecteur", () => {
    expect(canTransitionMission("to_assign", "assigned")).toBe(true);
    expect(canTransitionMission("waiting_response", "accepted")).toBe(true);
  });

  it("permet la réaffectation après refus", () => {
    expect(canTransitionMission("refused", "to_assign")).toBe(true);
  });

  it("refuse une collecte après validation", () => {
    expect(canTransitionMission("validated", "collecting")).toBe(false);
  });

  it("refuse de valider directement une mission à affecter", () => {
    expect(canTransitionMission("to_assign", "validated")).toBe(false);
  });
});

describe("cycle de vie du paiement", () => {
  it("exige le rapprochement avant confirmation", () => {
    expect(canTransitionPayment("declared", "reconciled")).toBe(true);
    expect(canTransitionPayment("pending", "reconciled")).toBe(false);
  });

  it("refuse de rembourser un paiement simplement déclaré", () => {
    expect(canTransitionPayment("declared", "refunded")).toBe(false);
  });

  it("permet le remboursement après rapprochement", () => {
    expect(canTransitionPayment("reconciled", "refunded")).toBe(true);
  });
});
