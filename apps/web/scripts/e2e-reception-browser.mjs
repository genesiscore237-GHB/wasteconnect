/* global URL */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

/**
 * E2E navigateur de la réception back-office.
 * Prérequis : serveur Next lancé, fixtures `seed:e2e-reception`, Chrome.
 * Variables : BASE_URL, E2E_EMAIL, E2E_PASSWORD, TENANT_CODE.
 */
const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;
const tenantCode = process.env.TENANT_CODE ?? "ENT-WASTECONNECT";
if (!email || !password) {
  throw new Error("E2E_EMAIL et E2E_PASSWORD requis");
}
const fixturePath = path.resolve(process.cwd(), ".e2e-reception.json");
if (!fs.existsSync(fixturePath)) {
  throw new Error("Fixture réception absente : exécuter seed:e2e-reception");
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
  await page.goto(`${baseUrl}/login?next=/gestion/receptions`, {
    waitUntil: "networkidle",
  });
  await page.fill('input[name="tenantCode"]', tenantCode);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await Promise.all([
    page.waitForURL(
      (url) => new URL(url).pathname === "/gestion/receptions",
      { timeout: 60_000, waitUntil: "commit" },
    ),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForSelector("text=Réceptions à destination", {
    timeout: 60_000,
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1_000);

  const newReception = page.getByRole("button", {
    name: "Nouvelle réception",
  });
  await newReception.waitFor({ state: "visible", timeout: 30_000 });
  await newReception.click();
  await page.waitForSelector("form select", { timeout: 30_000 });
  const missionSelect = page.locator("form select").nth(0);
  const destinationSelect = page.locator("form select").nth(1);
  await missionSelect.selectOption(fixture.missionId);
  await destinationSelect.selectOption(fixture.destinationId);
  await page.fill('form input[inputmode="decimal"]', "9");
  await page.click("text=Enregistrer la réception");

  await page.waitForSelector("text=Réception enregistrée", {
    timeout: 30_000,
  });
  await page.waitForSelector(`text=${fixture.reference}`, {
    timeout: 30_000,
  });
  await page.click("text=Ouvrir la réception");
  await page.waitForSelector("text=Détail de la réception", {
    timeout: 30_000,
  });
  await page.waitForSelector("text=Reçue", { timeout: 30_000 });

  console.log("Réception E2E OK — création, toast, liste et fiche.");
} finally {
  await browser.close();
}
