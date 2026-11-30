import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * SSO portail Genesis — GET /api/genesis/v1/portal/sso
 * À implémenter au P1 après enregistrement du tenant et du jeton.
 */
export async function GET() {
  return NextResponse.json(
    { error: "SSO portail non initialisé : enregistrement Genesis à effectuer" },
    { status: 501 },
  );
}
