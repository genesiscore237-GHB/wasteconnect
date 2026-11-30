import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { can, isRole, type Permission } from "@wasteconnect/rbac";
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
  const result = await validateSession(db, {
    userId: ctx.session.user.id,
    sessionId: ctx.session.user.sessionId,
    sessionToken: ctx.session.user.sessionToken,
    tokenVersion: ctx.session.user.tokenVersion,
  });

  if (!result.ok) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: result.reason });
  }

  return next({
    ctx: {
      ...ctx,
      db,
      user: result.user,
      tenant: result.tenant,
      dbSession: result.session,
    },
  });
});

/**
 * Procédure avec permission explicite. Le refus est serveur, jamais uniquement UI.
 */
export const permissionProcedure = (permission: Permission) =>
  protectedProcedure.use(({ ctx, next }) => {
    if (!isRole(ctx.user.role) || !can(ctx.user.role, permission)) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: `Permission refusée : ${permission}`,
      });
    }
    return next();
  });
