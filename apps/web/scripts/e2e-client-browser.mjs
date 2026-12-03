/* global document, getComputedStyle, URL, window */
import fs from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(
  require.resolve("axe-core/axe.min.js"),
  "utf8",
);

/**
 * E2E navigateur de l'espace client.
 * Prérequis : serveur Next lancé, fixture `seed:e2e-client`, Chrome installé.
 * Variables : BASE_URL, E2E_CLIENT_EMAIL, E2E_CLIENT_PASSWORD,
 * TENANT_CODE, CHROME_PATH (optionnel).
 */
const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const email = process.env.E2E_CLIENT_EMAIL;
const password = process.env.E2E_CLIENT_PASSWORD;
const tenantCode = process.env.TENANT_CODE ?? "ENT-WASTECONNECT";
if (!email || !password) {
  throw new Error("E2E_CLIENT_EMAIL et E2E_CLIENT_PASSWORD requis");
}

const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: "chrome" }),
});
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
  colorScheme: "light",
});
const consoleErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") consoleErrors.push(message.text());
});
page.on("pageerror", (error) =>
  consoleErrors.push(`PAGEERROR ${error.message}`),
);

async function checkA11y(label) {
  // Les toasts sont des overlays transitoires : les retirer rend l'audit de
  // la page déterministe. Leur contraste est couvert par le thème clair Sonner.
  await page.evaluate(() => {
    for (const toast of document.querySelectorAll("[data-sonner-toast]")) {
      toast.remove();
    }
  });
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(async () =>
    window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa"] }),
  );
  if (result.violations.length > 0) {
    throw new Error(
      `${label} : accessibilité ${JSON.stringify(
        result.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          nodes: violation.nodes.slice(0, 3).map((node) => ({
            target: node.target,
            summary: node.failureSummary,
          })),
        })),
      )}`,
    );
  }
}

async function checkLayout(label) {
  const result = await page.evaluate(() => {
    const overflow =
      document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const smallTargets = [];
    for (const element of document.querySelectorAll(
      "button, a[href], input, select, textarea",
    )) {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        rect.width === 0 ||
        rect.height === 0
      ) {
        continue;
      }
      if (rect.height < 44 || rect.width < 44) {
        smallTargets.push({
          tag: element.tagName,
          text: (element.textContent ?? "").trim().slice(0, 40),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
        });
      }
    }
    return { overflow, smallTargets };
  });

  if (result.overflow > 1) {
    throw new Error(`${label} : débordement horizontal ${result.overflow}px`);
  }
  if (result.smallTargets.length > 0) {
    throw new Error(
      `${label} : cibles < 44 px ${JSON.stringify(result.smallTargets)}`,
    );
  }
}

await page.goto(`${baseUrl}/login?next=/espace-client`, {
  waitUntil: "networkidle",
});
await page.fill('input[name="tenantCode"]', tenantCode);
await page.fill('input[name="email"]', email);
await page.fill('input[name="password"]', password);
await Promise.all([
  page.waitForURL((url) => new URL(url).pathname === "/espace-client", {
    timeout: 60_000,
    waitUntil: "commit",
  }),
  page.click('button[type="submit"]'),
]);
await page.waitForSelector("text=Demander une collecte", { timeout: 60_000 });
await checkLayout("accueil");
await checkA11y("accueil");

await page.goto(`${baseUrl}/espace-client/demandes`, {
  waitUntil: "networkidle",
});
await page.waitForSelector("text=Mes demandes", { timeout: 20_000 });
await page.waitForTimeout(500);
await checkLayout("liste demandes");
await checkA11y("liste demandes");

await page.goto(`${baseUrl}/espace-client/demandes/nouvelle`, {
  waitUntil: "networkidle",
});
await page.waitForSelector("text=Nouvelle demande", { timeout: 20_000 });
await page.waitForSelector("text=Lieu", { timeout: 20_000 });
await page.fill("#city", "Yaoundé");
await page.fill("#district", "Bastos");
await page.fill("#description", "Portail E2E, immeuble vert");
await page.getByRole("button", { name: "Continuer" }).click();
await page.waitForSelector("text=Quels déchets");
await page.locator('input[type="checkbox"]').first().check();
await page.fill("#quantity", "2");
await page.getByRole("button", { name: "Continuer" }).click();
await page.waitForSelector("text=Quand ?");
const slotDate = new Date(Date.now() + 7 * 86_400_000)
  .toISOString()
  .slice(0, 10);
await page.fill("#slot-date", slotDate);
await page.fill("#slot-window", "08:00-10:00");
await page.getByRole("button", { name: "Continuer" }).click();
await page.waitForSelector("text=Vérification");
await checkLayout("vérification");
await checkA11y("vérification");
await page.getByRole("button", { name: "Continuer" }).click();
await page.waitForSelector("text=Soumission");
await page.getByRole("button", { name: "Envoyer la demande" }).click();
await page.waitForSelector("text=Demande enregistrée", { timeout: 30_000 });
await checkLayout("succès demande");
const reference = await page
  .locator("text=/DEM-\\d{4}-\\d{4}/")
  .first()
  .textContent();
if (!reference || !/^DEM-\d{4}-\d{4}$/.test(reference.trim())) {
  throw new Error("Référence de demande absente ou invalide");
}

await Promise.all([
  page.waitForURL(
    (url) =>
      new URL(url).pathname.startsWith("/espace-client/demandes/") &&
      !new URL(url).pathname.endsWith("/nouvelle"),
    { timeout: 60_000, waitUntil: "commit" },
  ),
  page.getByRole("link", { name: "Suivre la demande" }).click(),
]);
await page.waitForSelector("text=Historique", { timeout: 20_000 });
await checkLayout("détail demande");
await checkA11y("détail demande");

await page.goto(`${baseUrl}/espace-client/aide`, { waitUntil: "networkidle" });
await page.waitForSelector("text=Signaler un problème", { timeout: 20_000 });
await page.fill("#complaint-subject", "Test E2E navigateur");
await page.fill(
  "#complaint-description",
  "Signalement créé par le test E2E navigateur.",
);
await page.getByRole("button", { name: "Envoyer le signalement" }).click();
await page.waitForSelector("text=Signalement enregistré.", { timeout: 20_000 });
await checkLayout("aide");
await checkA11y("aide");

await page.goto(`${baseUrl}/espace-client/profil`, {
  waitUntil: "networkidle",
});
await page.waitForSelector("text=Modifier mes coordonnées", {
  timeout: 20_000,
});
await page.getByRole("button", { name: "Modifier mes coordonnées" }).click();
await page.fill("#profile-phone", "+237688888888");
await page.getByRole("button", { name: "Enregistrer mes coordonnées" }).click();
await page.waitForSelector("text=Coordonnées enregistrées.", {
  timeout: 20_000,
});
await checkLayout("profil");
await checkA11y("profil");

if (consoleErrors.length > 0) {
  throw new Error(`Erreurs console : ${consoleErrors.join(" | ")}`);
}

console.log(
  `BROWSER E2E OK — référence ${reference.trim()}, 390×844, 0 overflow, 0 cible < 44 px.`,
);
await browser.close();
process.exit(0);
