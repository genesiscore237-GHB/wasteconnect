import { and, eq, sql } from "drizzle-orm";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import { clients, clientUsers, collectors } from "@wasteconnect/db";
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

/**
 * Procédure de l’espace client : session + liaison client_users.
 * Décision Q-046 : mono-client au pilote. Un utilisateur lié à plusieurs
 * clients est refusé tant que le sélecteur multi-client n’est pas validé.
 */
export const clientProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  const rows = await ctx.db
    .select({ clientId: clientUsers.clientId })
    .from(clientUsers)
    .innerJoin(clients, eq(clientUsers.clientId, clients.id))
    .where(
      and(
        eq(clientUsers.userId, ctx.user.id),
        eq(clients.tenantId, ctx.tenant.id),
        eq(clients.active, true),
      ),
    );

  if (rows.length === 0) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Aucun compte client actif n’est rattaché à cet utilisateur",
    });
  }
  if (rows.length > 1) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Plusieurs comptes clients sont rattachés ; multi-client non activé",
    });
  }

  return next({
    ctx: {
      ...ctx,
      clientId: rows[0]!.clientId,
    },
  });
});

export const clientPermissionProcedure = (permission: Permission) =>
  clientProcedure.use(({ ctx, next }) => {
    if (!ctx.permissions.includes(permission)) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: `Permission client refusée : ${permission}`,
      });
    }
    return next();
  });

/**
 * Procédure PWA collecteur : session + profil `collectors` actif du tenant.
 * Aucune confiance à un collecteurId fourni par le client.
 */
export const collectorProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  const [collector] = await ctx.db
    .select({ id: collectors.id })
    .from(collectors)
    .where(
      and(
        eq(collectors.userId, ctx.user.id),
        eq(collectors.tenantId, ctx.tenant.id),
        eq(collectors.active, true),
      ),
    )
    .limit(1);
  if (!collector) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Aucun profil collecteur actif n’est rattaché à cet utilisateur",
    });
  }
  return next({ ctx: { ...ctx, collectorId: collector.id } });
});

export const collectorPermissionProcedure = (permission: Permission) =>
  collectorProcedure.use(({ ctx, next }) => {
    if (!ctx.permissions.includes(permission)) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: `Permission collecteur refusée : ${permission}`,
      });
    }
    return next();
  });
