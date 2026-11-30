import { initTRPC } from "@trpc/server";
import superjson from "superjson";

/**
 * Socle tRPC. Les procédures protégées (auth, RBAC, tenant) seront ajoutées
 * au P1. Toute nouvelle procédure devra passer par un guard serveur.
 */
const t = initTRPC.create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;
