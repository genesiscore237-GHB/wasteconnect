"use server";

import { auth, signOut } from "../../auth";
import { getDb } from "../../server/db";
import { revokeSession } from "../../server/auth/session";

export async function logoutAction() {
  const session = await auth();
  if (session?.user?.sessionId) {
    try {
      await revokeSession(getDb(), session.user.sessionId);
    } catch {
      // La déconnexion doit rester possible même si la base est indisponible.
    }
  }
  await signOut({ redirectTo: "/login" });
}
