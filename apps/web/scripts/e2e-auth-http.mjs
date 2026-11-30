/**
 * Test E2E HTTP de l'authentification NextAuth.
 * Prérequis : serveur `pnpm dev` lancé + base seedée.
 * Variables : E2E_EMAIL, E2E_PASSWORD, TENANT_CODE (optionnel), BASE_URL.
 */

const baseUrl = process.env.BASE_URL ?? "http://localhost:3000";
const tenantCode = process.env.TENANT_CODE ?? "ENT-WASTECONNECT";
const email = process.env.E2E_EMAIL;
const password = process.env.E2E_PASSWORD;

if (!email || !password) {
  console.error("E2E_EMAIL et E2E_PASSWORD sont requis.");
  process.exit(1);
}

const jar = new Map();

function storeCookies(response) {
  const setCookies = response.headers.getSetCookie?.() ?? [];
  for (const raw of setCookies) {
    const first = raw.split(";")[0];
    const index = first.indexOf("=");
    if (index > 0) {
      jar.set(first.slice(0, index), first.slice(index + 1));
    }
  }
}

function cookieHeader() {
  return [...jar.entries()].map(([name, value]) => `${name}=${value}`).join("; ");
}

async function request(path, init = {}) {
  const headers = { ...(init.headers ?? {}) };
  if (jar.size > 0) headers.cookie = cookieHeader();
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
    redirect: "manual",
  });
  storeCookies(response);
  return response;
}

async function main() {
  const health = await request("/api/health");
  console.log(`health: ${health.status}`);
  if (health.status !== 200) throw new Error("Health indisponible");

  const csrfResponse = await request("/api/auth/csrf");
  const csrfBody = await csrfResponse.json();
  console.log(`csrf: ${csrfResponse.status}`);
  if (!csrfBody.csrfToken) throw new Error("CSRF token absent");

  const body = new URLSearchParams({
    csrfToken: csrfBody.csrfToken,
    email,
    password,
    tenantCode,
    callbackUrl: `${baseUrl}/gestion`,
    json: "true",
  });

  const login = await request("/api/auth/callback/credentials", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  });
  console.log(`login: ${login.status} -> ${login.headers.get("location") ?? "(json)"}`);

  const sessionCookie = [...jar.keys()].find((name) => name.includes("session-token"));
  if (!sessionCookie) {
    console.error("Cookies reçus :", [...jar.keys()]);
    throw new Error("Cookie de session absent");
  }

  const gestion = await request("/gestion");
  const html = await gestion.text();
  console.log(
    `gestion avec session: ${gestion.status} -> ${gestion.headers.get("location") ?? ""}`,
  );
  if (gestion.status !== 200 || !html.includes("Bonjour")) {
    throw new Error("Back-office inaccessible avec une session valide");
  }

  const referentialsPage = await request("/gestion/referentiels");
  console.log(`référentiels avec session: ${referentialsPage.status}`);
  if (referentialsPage.status !== 200) {
    throw new Error("Page référentiels inaccessible avec une session valide");
  }

  const clientsPage = await request("/gestion/clients");
  console.log(`clients avec session: ${clientsPage.status}`);
  if (clientsPage.status !== 200) {
    throw new Error("Page clients inaccessible avec une session valide");
  }

  const requestsPage = await request("/gestion/demandes");
  console.log(`demandes avec session: ${requestsPage.status}`);
  if (requestsPage.status !== 200) {
    throw new Error("Page demandes inaccessible avec une session valide");
  }

  const { createTRPCProxyClient, httpBatchLink } = await import("@trpc/client");
  const superjson = (await import("superjson")).default;
  const trpc = createTRPCProxyClient({
    links: [
      httpBatchLink({
        url: `${baseUrl}/api/trpc`,
        transformer: superjson,
        fetch: (url, options) =>
          fetch(url, {
            ...options,
            headers: {
              ...(options?.headers ?? {}),
              cookie: cookieHeader(),
            },
          }),
      }),
    ],
  });

  const me = await trpc.auth.me.query();
  console.log(`trpc auth.me: ${me.user.email} (${me.roleLabel})`);
  if (me.user.email !== email) throw new Error("auth.me ne correspond pas au compte connecté");

  const categories = await trpc.referentials.categories.list.query();
  const zones = await trpc.referentials.zones.list.query();
  const destinations = await trpc.referentials.destinations.list.query();
  console.log(
    `trpc référentiels: ${categories.length} catégories, ${zones.length} zones, ${destinations.length} destinations`,
  );

  const anonymous = await fetch(`${baseUrl}/gestion`, { redirect: "manual" });
  const location = anonymous.headers.get("location");
  console.log(`gestion sans session: ${anonymous.status} -> ${location}`);
  if (![302, 303, 307, 308].includes(anonymous.status)) {
    throw new Error("Le back-office est accessible sans session");
  }

  console.log("E2E auth OK — login, cookie, back-office protégé.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
