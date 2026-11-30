import { NextResponse } from "next/server";
import { env } from "@/env";

export const dynamic = "force-dynamic";

/**
 * Endpoint de santé consommé par la console Genesis.
 * Ne renvoie aucune donnée métier sensible.
 */
export async function GET() {
  return NextResponse.json({
    service: "wasteconnect",
    tenantCode: env.GENESIS_TENANT_CODE,
    vertical: "dechets",
    genesisConfigured: Boolean(env.GENESIS_SERVICE_TOKEN),
    enforce: {
      billing: env.GENESIS_ENFORCE_BILLING === "1",
      modules: env.GENESIS_ENFORCE_MODULES === "1",
      seats: env.GENESIS_ENFORCE_SEATS === "1",
    },
    health: {
      app: "ok",
      database: env.DATABASE_URL ? "configured" : "not_configured",
      lastBackupAt: null,
      lastSyncAt: null,
    },
    timestamp: new Date().toISOString(),
  });
}
