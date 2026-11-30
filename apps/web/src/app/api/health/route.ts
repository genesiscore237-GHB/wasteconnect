import { NextResponse } from "next/server";
import { env } from "@/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const checks = {
    app: "ok" as const,
    database: env.DATABASE_URL ? ("configured" as const) : ("not_configured" as const),
    genesis: env.GENESIS_SERVICE_TOKEN
      ? ("configured" as const)
      : ("not_configured" as const),
  };

  return NextResponse.json({
    status: "ok",
    service: "wasteconnect",
    version: "0.1.0",
    profile: "saas",
    timestamp: new Date().toISOString(),
    checks,
  });
}
