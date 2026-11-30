import { and, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  clientCreateSchema,
  clientUpdateSchema,
  idSchema,
} from "@wasteconnect/contracts";
import { addresses, clients } from "@wasteconnect/db";
import { permissionProcedure, router } from "../trpc";
import { writeAudit } from "../../audit";

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

export const clientsRouter = router({
  list: permissionProcedure("clients.read").query(async ({ ctx }) => {
    return ctx.db
      .select()
      .from(clients)
      .where(eq(clients.tenantId, ctx.tenant.id))
      .orderBy(clients.name);
  }),

  byId: permissionProcedure("clients.read")
    .input(idSchema)
    .query(async ({ ctx, input }) => {
      const [client] = await ctx.db
        .select()
        .from(clients)
        .where(and(eq(clients.id, input), eq(clients.tenantId, ctx.tenant.id)))
        .limit(1);
      if (!client) notFound("Client introuvable");

      const clientAddresses = await ctx.db
        .select()
        .from(addresses)
        .where(and(eq(addresses.clientId, client.id), eq(addresses.tenantId, ctx.tenant.id)));

      return { ...client, addresses: clientAddresses };
    }),

  create: permissionProcedure("clients.write")
    .input(clientCreateSchema)
    .mutation(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .insert(clients)
        .values({
          tenantId: ctx.tenant.id,
          type: input.type,
          name: input.name,
          email: input.email ? input.email.toLowerCase() : null,
          phone: input.phone ?? null,
        })
        .returning();
      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "CLIENT_CREATED",
        entity: "client",
        entityId: row.id,
        after: row,
      });

      return row;
    }),

  update: permissionProcedure("clients.write")
    .input(clientUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(clients)
        .where(and(eq(clients.id, input.id), eq(clients.tenantId, ctx.tenant.id)))
        .limit(1);
      if (!before) notFound("Client introuvable");

      const [row] = await ctx.db
        .update(clients)
        .set({
          type: input.type,
          name: input.name,
          email: input.email ? input.email.toLowerCase() : null,
          phone: input.phone ?? null,
          active: input.active,
          updatedAt: new Date(),
        })
        .where(and(eq(clients.id, input.id), eq(clients.tenantId, ctx.tenant.id)))
        .returning();
      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "CLIENT_UPDATED",
        entity: "client",
        entityId: row.id,
        before,
        after: row,
      });

      return row;
    }),
});
