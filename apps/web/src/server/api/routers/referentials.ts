import { and, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  destinationCreateSchema,
  destinationUpdateSchema,
  serviceZoneCreateSchema,
  serviceZoneUpdateSchema,
  wasteCategoryCreateSchema,
  wasteCategoryUpdateSchema,
} from "@wasteconnect/contracts";
import { destinations, serviceZones, wasteCategories } from "@wasteconnect/db";
import { permissionProcedure, router } from "../trpc";
import { writeAudit } from "../../audit";

function conflict(message: string): never {
  throw new TRPCError({ code: "CONFLICT", message });
}

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

export const referentialsRouter = router({
  categories: router({
    list: permissionProcedure("referentials.read").query(async ({ ctx }) => {
      return ctx.db
        .select()
        .from(wasteCategories)
        .where(eq(wasteCategories.tenantId, ctx.tenant.id))
        .orderBy(wasteCategories.name);
    }),

    create: permissionProcedure("settings.write")
      .input(wasteCategoryCreateSchema)
      .mutation(async ({ ctx, input }) => {
      const data = input;

      const [existing] = await ctx.db
        .select({ id: wasteCategories.id })
        .from(wasteCategories)
        .where(
          and(
            eq(wasteCategories.tenantId, ctx.tenant.id),
            eq(wasteCategories.code, data.code),
          ),
        )
        .limit(1);
      if (existing) conflict(`Le code catégorie « ${data.code} » existe déjà`);

      const [row] = await ctx.db
        .insert(wasteCategories)
        .values({
          tenantId: ctx.tenant.id,
          code: data.code,
          name: data.name,
          description: data.description ?? null,
          prepInstructions: data.prepInstructions ?? null,
          hazardous: data.hazardous,
        })
        .returning();

      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "REFERENTIAL_CATEGORY_CREATED",
        entity: "waste_category",
        entityId: row.id,
        after: row,
      });

      return row;
    }),

    update: permissionProcedure("settings.write")
      .input(wasteCategoryUpdateSchema)
      .mutation(async ({ ctx, input }) => {
      const data = input;

      const [before] = await ctx.db
        .select()
        .from(wasteCategories)
        .where(
          and(eq(wasteCategories.id, data.id), eq(wasteCategories.tenantId, ctx.tenant.id)),
        )
        .limit(1);
      if (!before) notFound("Catégorie introuvable");

      const [row] = await ctx.db
        .update(wasteCategories)
        .set({
          name: data.name,
          description: data.description ?? null,
          prepInstructions: data.prepInstructions ?? null,
          hazardous: data.hazardous,
          active: data.active,
        })
        .where(
          and(eq(wasteCategories.id, data.id), eq(wasteCategories.tenantId, ctx.tenant.id)),
        )
        .returning();

      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "REFERENTIAL_CATEGORY_UPDATED",
        entity: "waste_category",
        entityId: row.id,
        before,
        after: row,
      });

      return row;
    }),
  }),

  zones: router({
    list: permissionProcedure("referentials.read").query(async ({ ctx }) => {
      return ctx.db
        .select()
        .from(serviceZones)
        .where(eq(serviceZones.tenantId, ctx.tenant.id))
        .orderBy(serviceZones.name);
    }),

    create: permissionProcedure("settings.write")
      .input(serviceZoneCreateSchema)
      .mutation(async ({ ctx, input }) => {
      const data = input;

      const [existing] = await ctx.db
        .select({ id: serviceZones.id })
        .from(serviceZones)
        .where(
          and(eq(serviceZones.tenantId, ctx.tenant.id), eq(serviceZones.code, data.code)),
        )
        .limit(1);
      if (existing) conflict(`Le code zone « ${data.code} » existe déjà`);

      const [row] = await ctx.db
        .insert(serviceZones)
        .values({
          tenantId: ctx.tenant.id,
          code: data.code,
          name: data.name,
        })
        .returning();
      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "REFERENTIAL_ZONE_CREATED",
        entity: "service_zone",
        entityId: row.id,
        after: row,
      });

      return row;
    }),

    update: permissionProcedure("settings.write")
      .input(serviceZoneUpdateSchema)
      .mutation(async ({ ctx, input }) => {
      const data = input;

      const [before] = await ctx.db
        .select()
        .from(serviceZones)
        .where(and(eq(serviceZones.id, data.id), eq(serviceZones.tenantId, ctx.tenant.id)))
        .limit(1);
      if (!before) notFound("Zone introuvable");

      const [row] = await ctx.db
        .update(serviceZones)
        .set({ name: data.name, active: data.active })
        .where(and(eq(serviceZones.id, data.id), eq(serviceZones.tenantId, ctx.tenant.id)))
        .returning();
      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "REFERENTIAL_ZONE_UPDATED",
        entity: "service_zone",
        entityId: row.id,
        before,
        after: row,
      });

      return row;
    }),
  }),

  destinations: router({
    list: permissionProcedure("referentials.read").query(async ({ ctx }) => {
      return ctx.db
        .select()
        .from(destinations)
        .where(eq(destinations.tenantId, ctx.tenant.id))
        .orderBy(destinations.name);
    }),

    create: permissionProcedure("settings.write")
      .input(destinationCreateSchema)
      .mutation(async ({ ctx, input }) => {
      const data = input;

      const [row] = await ctx.db
        .insert(destinations)
        .values({
          tenantId: ctx.tenant.id,
          name: data.name,
          type: data.type,
          address: data.address ?? null,
          capacityKg: data.capacityKg?.toString() ?? null,
        })
        .returning();
      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "REFERENTIAL_DESTINATION_CREATED",
        entity: "destination",
        entityId: row.id,
        after: row,
      });

      return row;
    }),

    update: permissionProcedure("settings.write")
      .input(destinationUpdateSchema)
      .mutation(async ({ ctx, input }) => {
      const data = input;

      const [before] = await ctx.db
        .select()
        .from(destinations)
        .where(and(eq(destinations.id, data.id), eq(destinations.tenantId, ctx.tenant.id)))
        .limit(1);
      if (!before) notFound("Destination introuvable");

      const [row] = await ctx.db
        .update(destinations)
        .set({
          name: data.name,
          type: data.type,
          address: data.address ?? null,
          capacityKg: data.capacityKg?.toString() ?? null,
          active: data.active,
        })
        .where(and(eq(destinations.id, data.id), eq(destinations.tenantId, ctx.tenant.id)))
        .returning();
      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "REFERENTIAL_DESTINATION_UPDATED",
        entity: "destination",
        entityId: row.id,
        before,
        after: row,
      });

      return row;
    }),
  }),
});
