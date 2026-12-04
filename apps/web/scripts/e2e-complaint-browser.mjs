/* global URL */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

/**
 * E2E navigateur du traitement des réclamations.
 * Prérequis : serveur Next lancé, fixture `seed:e2e-complaint`, Chrome.
 * Variables : BASE_URL, E2E_EMAIL, E2E_PASSWORD, TENANT_CODE.
 */
const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;
const tenantCode = process.env.TENANT_CODE ?? "ENT-WASTECONNECT";
if (!email || !password) {
  throw new Error("E2E_EMAIL et E2E_PASSWORD requis");
}
const fixturePath = path.resolve(process.cwd(), ".e2e-complaint.json");
if (!fs.existsSync(fixturePath)) {
  throw new Error("Fixture réclamation absente : seed:e2e-complaint");
}
const fixture = JSON.parse(fs.readFileSync(fixturePath, "utf8"));

const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: "chrome" }),
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  colorScheme: "light",
});

try {
  await page.goto(`${baseUrl}/login?next=/gestion/reclamations`, {
    waitUntil: "networkidle",
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1_000);
  await page.fill('input[name="tenantCode"]', tenantCode);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await Promise.all([
    page.waitForURL(
      (url) => new URL(url).pathname === "/gestion/reclamations",
      { timeout: 60_000, waitUntil: "commit" },
    ),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForSelector("text=Réclamations & incidents", {
    timeout: 60_000,
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1_000);

  await page
    .getByLabel("Rechercher un objet ou un client")
    .fill(fixture.subject);
  const card = page.locator("article").filter({ hasText: fixture.subject });
  await card.waitFor({ state: "visible", timeout: 30_000 });

  await card.getByRole("button", { name: "Prendre en charge" }).click();
  await page.waitForSelector("text=Réclamation prise en charge", {
    timeout: 30_000,
  });
  await card.locator("select").nth(0).selectOption("high");
  await page.waitForSelector("text=Priorité mise à jour", {
    timeout: 30_000,
  });
  await card.locator("select").nth(1).selectOption("security_damage");
  await page.waitForSelector("text=Catégorie mise à jour", {
    timeout: 30_000,
  });
  await card.getByRole("button", { name: "Démarrer le traitement" }).click();
  await page.waitForSelector("text=Statut mis à jour", {
    timeout: 30_000,
  });
  await card.getByRole("button", { name: "Résoudre" }).click();
  await card
    .locator("textarea")
    .fill("Problème traité et confirmé avec le client E2E.");
  await card
    .getByRole("button", { name: "Confirmer la résolution" })
    .click();
  const closeButton = card.getByRole("button", { name: "Clôturer" });
  await closeButton.waitFor({ state: "visible", timeout: 30_000 });
  await closeButton.click();
  await card
    .getByRole("button", { name: "Réouvrir" })
    .waitFor({ state: "visible", timeout: 30_000 });

  console.log(
    "Réclamations E2E OK — prise en charge, priorité, catégorie, résolution et clôture.",
  );
} finally {
  await browser.close();
}
