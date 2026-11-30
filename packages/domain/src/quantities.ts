import type { QuantityUnit } from "@wasteconnect/contracts";

/**
 * Quantités — 02_REFERENTIEL_METIER.md §7.
 * Une quantité garde toujours son unité d'origine et sa méthode de mesure.
 * Aucune conversion inventée : additionner deux unités différentes est refusé.
 */

export interface QuantityValue {
  value: number;
  unit: QuantityUnit;
  method?: string;
}

export function assertValidQuantity(quantity: QuantityValue): void {
  if (!Number.isFinite(quantity.value) || quantity.value < 0) {
    throw new Error("Quantité invalide : valeur positive attendue");
  }
}

export function sumQuantities(a: QuantityValue, b: QuantityValue): QuantityValue {
  assertValidQuantity(a);
  assertValidQuantity(b);
  if (a.unit !== b.unit) {
    throw new Error(
      `Unités différentes (${a.unit} / ${b.unit}) : conversion interdite sans règle validée`,
    );
  }
  return { value: a.value + b.value, unit: a.unit, method: "somme" };
}

export function formatQuantity(quantity: QuantityValue): string {
  const value = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(
    quantity.value,
  );
  return `${value} ${quantity.unit}`;
}
