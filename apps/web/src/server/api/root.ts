import { ROLE_LABELS } from "@wasteconnect/rbac";
import { permissionProcedure, protectedProcedure, publicProcedure, router } from "./trpc";
import { clientsRouter } from "./routers/clients";
import { clientRouter } from "./routers/client";
import { collectorsRouter } from "./routers/collectors";
import { complaintsRouter } from "./routers/complaints";
import { collectorAppRouter } from "./routers/collector-app";
import { missionsRouter } from "./routers/missions";
import { paymentsRouter } from "./routers/payments";
import { receptionsRouter } from "./routers/receptions";
import { reportsRouter } from "./routers/reports";
import { referentialsRouter } from "./routers/referentials";
import { requestsRouter } from "./routers/requests";

export const appRouter = router({
  referentials: referentialsRouter,
  clients: clientsRouter,
  clientApp: clientRouter,
  collectors: collectorsRouter,
  collectorApp: collectorAppRouter,
  complaints: complaintsRouter,
  missions: missionsRouter,
  payments: paymentsRouter,
  receptions: receptionsRouter,
  reports: reportsRouter,
  requests: requestsRouter,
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
        roles: ctx.roles,
      },
      tenant: {
        id: ctx.tenant.id,
        code: ctx.tenant.code,
        name: ctx.tenant.name,
      },
      roleLabel: ctx.roles.map((role) => ROLE_LABELS[role]).join(" · "),
      permissions: ctx.permissions,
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
