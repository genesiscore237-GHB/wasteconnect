import { describe, expect, it } from "vitest";
import {
  assertPaymentReconciledBeforeConfirmation,
  canDeclarePayment,
  isPaymentConfirmed,
  mustStayUnconfirmed,
} from "../src/payments";
import { sumQuantities } from "../src/quantities";

describe("règles de paiement", () => {
  it("autorise la déclaration sur une demande acceptée ou en cours", () => {
    expect(canDeclarePayment("accepted")).toBe(true);
    expect(canDeclarePayment("in_progress")).toBe(true);
  });

  it("refuse la déclaration sur un brouillon", () => {
    expect(canDeclarePayment("draft")).toBe(false);
  });

  it("ne confirme que le statut rapproché", () => {
    expect(isPaymentConfirmed("reconciled")).toBe(true);
    expect(isPaymentConfirmed("declared")).toBe(false);
  });

  it("exige un rapprochement avant confirmation", () => {
    expect(() => assertPaymentReconciledBeforeConfirmation("declared")).toThrow();
    expect(() => assertPaymentReconciledBeforeConfirmation("reconciled")).not.toThrow();
  });

  it("maintient non confirmés les statuts déclaré, partiel, échoué et contesté", () => {
    expect(mustStayUnconfirmed("declared")).toBe(true);
    expect(mustStayUnconfirmed("partial")).toBe(true);
    expect(mustStayUnconfirmed("failed")).toBe(true);
    expect(mustStayUnconfirmed("disputed")).toBe(true);
    expect(mustStayUnconfirmed("reconciled")).toBe(false);
  });
});

describe("quantités", () => {
  it("additionne des quantités de même unité", () => {
    expect(sumQuantities({ value: 2, unit: "bag" }, { value: 3, unit: "bag" })).toEqual({
      value: 5,
      unit: "bag",
      method: "somme",
    });
  });

  it("refuse d'inventer une conversion entre unités", () => {
    expect(() => sumQuantities({ value: 2, unit: "bag" }, { value: 30, unit: "kg" })).toThrow(
      /conversion interdite/i,
    );
  });
});
