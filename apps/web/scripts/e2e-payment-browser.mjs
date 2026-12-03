/* global URL */
import { chromium } from "playwright-core";

/**
 * E2E navigateur du rapprochement des paiements.
 * Prérequis : serveur Next lancé, fixture `seed:e2e-payment`, Chrome.
 * Variables : BASE_URL, E2E_EMAIL, E2E_PASSWORD, TENANT_CODE.
 */
const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;
const tenantCode = process.env.TENANT_CODE ?? "ENT-WASTECONNECT";
if (!email || !password) {
  throw new Error("E2E_EMAIL et E2E_PASSWORD requis");
}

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
  await page.goto(`${baseUrl}/login?next=/gestion/paiements`, {
    waitUntil: "networkidle",
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1_000);
  await page.fill('input[name="tenantCode"]', tenantCode);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await Promise.all([
    page.waitForURL((url) => new URL(url).pathname === "/gestion/paiements", {
      timeout: 60_000,
      waitUntil: "commit",
    }),
    page.click('button[type="submit"]'),
  ]);
  await page.waitForSelector("text=Paiements & rapprochement", {
    timeout: 60_000,
  });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(1_000);

  await page
    .getByLabel("Rechercher une référence ou un client")
    .fill("Paiement E2E");
  await page.waitForSelector("text=Client Paiement E2E", {
    timeout: 30_000,
  });
  await page.getByRole("button", { name: "Rapprocher" }).first().click();
  await page.getByRole("button", {
    name: "Confirmer le rapprochement",
  }).click();
  await page.waitForSelector("text=Paiement rapproché", {
    timeout: 30_000,
  });
  await page
    .locator("article")
    .first()
    .getByText("Rapproché", { exact: true })
    .waitFor({ timeout: 30_000 });

  console.log("Paiements E2E OK — rapprochement manuel et statut confirmé.");
} finally {
  await browser.close();
}
