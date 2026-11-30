import { genesisContextSchema, type GenesisContext } from "./schemas";

/**
 * Client Genesis Core — GET /api/genesis/v1/context?tenant_code=...
 * Authorization: Bearer gsc_<solution>_<secret>.
 * Cache mémoire TTL 60 s, timeout par défaut 8 s.
 */

export interface GenesisClientOptions {
  baseUrl: string;
  serviceToken: string;
  tenantCode: string;
  timeoutMs?: number;
}

export type GenesisClientResult =
  | { ok: true; context: GenesisContext; fromCache: boolean }
  | { ok: false; error: string; status?: number };

export interface GenesisHeartbeat {
  tenantCode: string;
  version?: string;
  users?: number;
  metrics?: Record<string, unknown>;
}

const DEFAULT_TIMEOUT_MS = 8_000;

interface CacheEntry {
  context: GenesisContext;
  expiresAtMs: number;
}

let cache: CacheEntry | null = null;

export function resetGenesisCache(): void {
  cache = null;
}

export async function fetchGenesisContext(
  options: GenesisClientOptions,
  { forceRefresh = false }: { forceRefresh?: boolean } = {},
): Promise<GenesisClientResult> {
  const now = Date.now();
  if (!forceRefresh && cache && cache.expiresAtMs > now) {
    return { ok: true, context: cache.context, fromCache: true };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  try {
    const url = new URL("/api/genesis/v1/context", options.baseUrl);
    url.searchParams.set("tenant_code", options.tenantCode);
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${options.serviceToken}`,
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
    });
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const message =
        body && typeof body === "object" && "error" in body && typeof body.error === "string"
          ? body.error
          : `HTTP ${response.status}`;
      return { ok: false, error: message, status: response.status };
    }
    const parsed = genesisContextSchema.safeParse(body);
    if (!parsed.success) {
      return { ok: false, error: "Contexte Genesis invalide (schéma)" };
    }
    const ttlMs = Math.max(1, parsed.data.cacheTtlSeconds) * 1000;
    cache = { context: parsed.data, expiresAtMs: now + ttlMs };
    return { ok: true, context: parsed.data, fromCache: false };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, error: `Genesis injoignable : ${message}` };
  } finally {
    clearTimeout(timer);
  }
}

/** Télémétrie solution → Genesis (version, utilisateurs, métriques). */
export async function sendGenesisHeartbeat(
  options: GenesisClientOptions,
  heartbeat: GenesisHeartbeat,
): Promise<{ ok: boolean; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  try {
    const url = new URL("/api/genesis/v1/heartbeat", options.baseUrl);
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${options.serviceToken}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        tenant_code: heartbeat.tenantCode,
        version: heartbeat.version,
        users: heartbeat.users,
        metrics: heartbeat.metrics,
      }),
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      return { ok: false, error: `HTTP ${response.status}` };
    }
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    clearTimeout(timer);
  }
}
