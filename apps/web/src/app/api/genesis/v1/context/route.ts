import { NextResponse } from "next/server";
import { env } from "@/env";

export const dynamic = "force-dynamic";

/**
 * Contrat Genesis — GET /api/genesis/v1/context?tenant_code=...
 *
 * Le endpoint est prévu mais reste volontairement non initialisé tant que
 * l'enregistrement Genesis (solution, tenant, jeton) n'est pas réalisé.
 * Retourner un faux contexte serait une conformité fictive : on renvoie 503.
 */
export async function GET(request: Request) {
  const tenantCode = new URL(request.url).searchParams.get("tenant_code");

  if (!tenantCode) {
    return NextResponse.json({ error: "tenant_code requis" }, { status: 400 });
  }

  if (!env.GENESIS_SERVICE_TOKEN) {
    return NextResponse.json(
      { error: "Contexte Genesis non initialisé : service token absent" },
      { status: 503 },
    );
  }

  return NextResponse.json(
    {
      error:
        "Contexte Genesis non initialisé : enregistrement solution/tenant à effectuer",
      tenantCode,
    },
    { status: 503 },
  );
}
