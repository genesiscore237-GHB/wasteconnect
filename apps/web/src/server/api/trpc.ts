import { sql } from "drizzle-orm";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { Permission } from "@wasteconnect/rbac";
import { getDb } from "../db";
import { validateSession } from "../auth/session";
import type { Context } from "./context";

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

/**
 * Procédure protégée : le JWT NextAuth est validé, puis la session est
 * revalidée en base (révocation, inactivité, tokenVersion).
 */
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.session?.user?.sessionId || !ctx.session.user.id) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Session absente" });
  }

  const db = getDb();
  const sessionUser = ctx.session.user;
  const tenantId = sessionUser.tenantId;
  if (!tenantId) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Tenant absent" });
  }

  // RLS deny-by-default : le tenant courant est injecté dans la transaction.
  // Toutes les requêtes du resolver s'exécutent dans ce contexte.
  return db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.tenant_id', ${tenantId}, true)`);

    const result = await validateSession(tx, {
      userId: sessionUser.id,
      sessionId: sessionUser.sessionId,
      sessionToken: sessionUser.sessionToken,
      tokenVersion: sessionUser.tokenVersion,
    });

    if (!result.ok) {
      throw new TRPCError({ code: "UNAUTHORIZED", message: result.reason });
    }

    return next({
      ctx: {
        ...ctx,
        db: tx,
        user: result.user,
        tenant: result.tenant,
        dbSession: result.session,
        roles: result.roles,
        permissions: result.permissions,
        primaryRole: result.primaryRole,
      },
    });
  });
});

/**
 * Procédure avec permission explicite. La permission est lue en base pour les
 * rôles effectifs (users.role + user_roles), jamais depuis le client.
 */
export const permissionProcedure = (permission: Permission) =>
  protectedProcedure.use(({ ctx, next }) => {
    if (!ctx.permissions.includes(permission)) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: `Permission refusée : ${permission}`,
      });
    }
    return next();
  });
