import { cache } from "react";
import { redirect } from "next/navigation";
import { withTenant } from "@wasteconnect/db";
import { auth } from "../../auth";
import { getDb } from "../db";
import { validateSession } from "./session";

/**
 * Guard serveur des pages protégées.
 * Valide le JWT NextAuth puis la session en base (révocation, inactivité, tokenVersion).
 */
export const requireSession = cache(async () => {
  const session = await auth();
  if (!session?.user?.sessionId || !session.user.id) {
    redirect("/login");
  }

  const result = await withTenant(getDb(), session.user.tenantId, (tx) =>
    validateSession(tx, {
      userId: session.user.id,
      sessionId: session.user.sessionId,
      sessionToken: session.user.sessionToken,
      tokenVersion: session.user.tokenVersion,
    }),
  );

  if (!result.ok) {
    redirect(`/login?reason=${encodeURIComponent(result.reason)}`);
  }

  return result;
});
