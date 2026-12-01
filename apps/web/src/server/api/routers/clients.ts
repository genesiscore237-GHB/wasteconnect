import { and, desc, eq, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  clientAddressCreateSchema,
  clientAddressUpdateSchema,
  clientContactCreateSchema,
  clientContactUpdateSchema,
  clientCreateSchema,
  clientUpdateSchema,
  idSchema,
} from "@wasteconnect/contracts";
import {
  addresses,
  clientContacts,
  clients,
  requests,
  serviceZones,
} from "@wasteconnect/db";
import { permissionProcedure, router } from "../trpc";
import { writeAudit } from "../../audit";

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

export const clientsRouter = router({
  list: permissionProcedure("clients.read").query(async ({ ctx }) => {
    // Drizzle omet la qualification de la table principale dans les sous-requêtes
    // corrélées ; on force `"clients"."id"` pour éviter l'ambiguïté avec r.id/a.id.
    const clientIdRef = sql.raw('"clients"."id"');
    const rows = await ctx.db
      .select({
        client: clients,
        requestCount: sql<number>`(
          select count(*)::int from requests r
          where r.client_id = ${clientIdRef} and r.tenant_id = ${ctx.tenant.id}
        )`,
        lastActivityAt: sql<Date | null>`(
          select max(r.created_at) from requests r
          where r.client_id = ${clientIdRef} and r.tenant_id = ${ctx.tenant.id}
        )`,
        zones: sql<string[]>`coalesce((
          select array_agg(distinct sz.name)
          from addresses a
          join service_zones sz on sz.id = a.zone_id
          where a.client_id = ${clientIdRef} and a.tenant_id = ${ctx.tenant.id}
        ), '{}')`,
      })
      .from(clients)
      .where(eq(clients.tenantId, ctx.tenant.id))
      .orderBy(clients.name);

    return rows.map(({ client, ...aggregates }) => ({ ...client, ...aggregates }));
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

      const addressRows = await ctx.db
        .select({ address: addresses, zoneName: serviceZones.name })
        .from(addresses)
        .leftJoin(serviceZones, eq(addresses.zoneId, serviceZones.id))
        .where(and(eq(addresses.clientId, client.id), eq(addresses.tenantId, ctx.tenant.id)))
        .orderBy(addresses.createdAt);

      const contacts = await ctx.db
        .select()
        .from(clientContacts)
        .where(
          and(
            eq(clientContacts.clientId, client.id),
            eq(clientContacts.tenantId, ctx.tenant.id),
          ),
        )
        .orderBy(desc(clientContacts.isPrimary), clientContacts.name);

      const requestHistory = await ctx.db
        .select({
          id: requests.id,
          reference: requests.reference,
          status: requests.status,
          slotDate: requests.slotDate,
          slotWindow: requests.slotWindow,
          createdAt: requests.createdAt,
        })
        .from(requests)
        .where(and(eq(requests.clientId, client.id), eq(requests.tenantId, ctx.tenant.id)))
        .orderBy(desc(requests.createdAt));

      return {
        ...client,
        addresses: addressRows.map((row) => ({ ...row.address, zoneName: row.zoneName })),
        contacts,
        requests: requestHistory,
      };
    }),

  create: permissionProcedure("clients.write")
    .input(clientCreateSchema)
    .mutation(async ({ ctx, input }) => {
      const created = await ctx.db.transaction(async (tx) => {
        const [row] = await tx
          .insert(clients)
          .values({
            tenantId: ctx.tenant.id,
            type: input.type,
            name: input.name,
            phone: input.phone,
            email: input.email ? input.email.toLowerCase() : null,
            notificationPreference: input.notificationPreference,
          })
          .returning();
        if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        if (input.contactName) {
          await tx.insert(clientContacts).values({
            tenantId: ctx.tenant.id,
            clientId: row.id,
            name: input.contactName,
            role: input.contactRole ?? null,
            phone: row.phone,
            email: row.email,
            isPrimary: true,
          });
        }

        return row;
      });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "CLIENT_CREATED",
        entity: "client",
        entityId: created.id,
        after: created,
      });

      return created;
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
          phone: input.phone,
          email: input.email ? input.email.toLowerCase() : null,
          notificationPreference: input.notificationPreference,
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

  addresses: router({
    create: permissionProcedure("clients.write")
      .input(clientAddressCreateSchema)
      .mutation(async ({ ctx, input }) => {
        const [client] = await ctx.db
          .select({ id: clients.id })
          .from(clients)
          .where(and(eq(clients.id, input.clientId), eq(clients.tenantId, ctx.tenant.id)))
          .limit(1);
        if (!client) badRequest("Client invalide pour ce tenant");

        if (input.zoneId) {
          const [zone] = await ctx.db
            .select({ id: serviceZones.id })
            .from(serviceZones)
            .where(
              and(eq(serviceZones.id, input.zoneId), eq(serviceZones.tenantId, ctx.tenant.id)),
            )
            .limit(1);
          if (!zone) badRequest("Zone de service invalide");
        }

        const [row] = await ctx.db
          .insert(addresses)
          .values({
            tenantId: ctx.tenant.id,
            clientId: client.id,
            zoneId: input.zoneId ?? null,
            city: input.city,
            district: input.district,
            description: input.description,
            landmark: input.landmark ?? null,
            accessInstructions: input.accessInstructions ?? null,
            siteContactName: input.siteContactName ?? null,
            siteContactPhone: input.siteContactPhone ?? null,
            latitude: input.latitude?.toString() ?? null,
            longitude: input.longitude?.toString() ?? null,
          })
          .returning();
        if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action: "CLIENT_ADDRESS_CREATED",
          entity: "address",
          entityId: row.id,
          after: row,
        });

        return row;
      }),

    update: permissionProcedure("clients.write")
      .input(clientAddressUpdateSchema)
      .mutation(async ({ ctx, input }) => {
        const [before] = await ctx.db
          .select()
          .from(addresses)
          .where(and(eq(addresses.id, input.id), eq(addresses.tenantId, ctx.tenant.id)))
          .limit(1);
        if (!before) notFound("Adresse introuvable");

        if (input.zoneId) {
          const [zone] = await ctx.db
            .select({ id: serviceZones.id })
            .from(serviceZones)
            .where(
              and(eq(serviceZones.id, input.zoneId), eq(serviceZones.tenantId, ctx.tenant.id)),
            )
            .limit(1);
          if (!zone) badRequest("Zone de service invalide");
        }

        const [row] = await ctx.db
          .update(addresses)
          .set({
            zoneId: input.zoneId ?? null,
            city: input.city,
            district: input.district,
            description: input.description,
            landmark: input.landmark ?? null,
            accessInstructions: input.accessInstructions ?? null,
            siteContactName: input.siteContactName ?? null,
            siteContactPhone: input.siteContactPhone ?? null,
            latitude: input.latitude?.toString() ?? null,
            longitude: input.longitude?.toString() ?? null,
          })
          .where(and(eq(addresses.id, input.id), eq(addresses.tenantId, ctx.tenant.id)))
          .returning();
        if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action: "CLIENT_ADDRESS_UPDATED",
          entity: "address",
          entityId: row.id,
          before,
          after: row,
        });

        return row;
      }),
  }),

  contacts: router({
    create: permissionProcedure("clients.write")
      .input(clientContactCreateSchema)
      .mutation(async ({ ctx, input }) => {
        const [client] = await ctx.db
          .select({ id: clients.id })
          .from(clients)
          .where(and(eq(clients.id, input.clientId), eq(clients.tenantId, ctx.tenant.id)))
          .limit(1);
        if (!client) badRequest("Client invalide pour ce tenant");

        const row = await ctx.db.transaction(async (tx) => {
          if (input.isPrimary) {
            await tx
              .update(clientContacts)
              .set({ isPrimary: false })
              .where(
                and(
                  eq(clientContacts.clientId, client.id),
                  eq(clientContacts.tenantId, ctx.tenant.id),
                ),
              );
          }
          const [created] = await tx
            .insert(clientContacts)
            .values({
              tenantId: ctx.tenant.id,
              clientId: client.id,
              name: input.name,
              role: input.role ?? null,
              phone: input.phone ?? null,
              email: input.email ? input.email.toLowerCase() : null,
              isPrimary: input.isPrimary,
            })
            .returning();
          if (!created) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
          return created;
        });

        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action: "CLIENT_CONTACT_CREATED",
          entity: "client_contact",
          entityId: row.id,
          after: row,
        });

        return row;
      }),

    update: permissionProcedure("clients.write")
      .input(clientContactUpdateSchema)
      .mutation(async ({ ctx, input }) => {
        const [before] = await ctx.db
          .select()
          .from(clientContacts)
          .where(
            and(eq(clientContacts.id, input.id), eq(clientContacts.tenantId, ctx.tenant.id)),
          )
          .limit(1);
        if (!before) notFound("Contact introuvable");

        const row = await ctx.db.transaction(async (tx) => {
          if (input.isPrimary) {
            await tx
              .update(clientContacts)
              .set({ isPrimary: false })
              .where(
                and(
                  eq(clientContacts.clientId, before.clientId),
                  eq(clientContacts.tenantId, ctx.tenant.id),
                ),
              );
          }
          const [updated] = await tx
            .update(clientContacts)
            .set({
              name: input.name,
              role: input.role ?? null,
              phone: input.phone ?? null,
              email: input.email ? input.email.toLowerCase() : null,
              isPrimary: input.isPrimary,
              active: input.active,
            })
            .where(eq(clientContacts.id, input.id))
            .returning();
          if (!updated) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
          return updated;
        });

        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action: "CLIENT_CONTACT_UPDATED",
          entity: "client_contact",
          entityId: row.id,
          before,
          after: row,
        });

        return row;
      }),
  }),
});
