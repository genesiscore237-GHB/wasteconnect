import { isRole, permissionsFor, ROLE_LABELS } from "@wasteconnect/rbac";
import { permissionProcedure, protectedProcedure, publicProcedure, router } from "./trpc";
import { referentialsRouter } from "./routers/referentials";

export const appRouter = router({
  referentials: referentialsRouter,
  health: router({
    ping: publicProcedure.query(() => ({
      ok: true,
      service: "wasteconnect",
      timestamp: new Date().toISOString(),
    })),
  }),
  auth: router({
    me: protectedProcedure.query(({ ctx }) => ({
      user: {
        id: ctx.user.id,
        email: ctx.user.email,
        name: ctx.user.name,
        role: ctx.user.role,
      },
      tenant: {
        id: ctx.tenant.id,
        code: ctx.tenant.code,
        name: ctx.tenant.name,
      },
      roleLabel: isRole(ctx.user.role) ? ROLE_LABELS[ctx.user.role] : ctx.user.role,
      permissions: isRole(ctx.user.role) ? permissionsFor(ctx.user.role) : [],
      session: {
        id: ctx.dbSession.id,
        expiresAt: ctx.dbSession.expiresAt.toISOString(),
      },
    })),
  }),
  admin: router({
    ping: permissionProcedure("settings.write").query(({ ctx }) => ({
      ok: true,
      role: ctx.user.role,
      tenantCode: ctx.tenant.code,
    })),
  }),
});

export type AppRouter = typeof appRouter;
