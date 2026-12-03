import { and, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  destinationCreateSchema,
  destinationUpdateSchema,
  serviceZoneCreateSchema,
  serviceZoneUpdateSchema,
  wasteCategoryCreateSchema,
  wasteCategoryUpdateSchema,
} from "@wasteconnect/contracts";
import {
  destinationCategories,
  destinations,
  serviceZones,
  wasteCategories,
} from "@wasteconnect/db";
import { permissionProcedure, router } from "../trpc";
import { writeAudit } from "../../audit";

function conflict(message: string): never {
  throw new TRPCError({ code: "CONFLICT", message });
}

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

async function validateCategoryIds(
  db: Parameters<typeof writeAudit>[0],
  tenantId: string,
  categoryIds: string[] | undefined,
) {
  if (!categoryIds || categoryIds.length === 0) return [];
  const unique = [...new Set(categoryIds)];
  const rows = await db
    .select({ id: wasteCategories.id })
    .from(wasteCategories)
    .where(
      and(
        eq(wasteCategories.tenantId, tenantId),
        eq(wasteCategories.active, true),
        inArray(wasteCategories.id, unique),
      ),
    );
  if (rows.length !== unique.length) {
    badRequest("Une catégorie sélectionnée est inconnue ou inactive");
  }
  return unique;
}

async function destinationCategoryIds(
  db: Parameters<typeof writeAudit>[0],
  destinationId: string,
) {
  const rows = await db
    .select({ categoryId: destinationCategories.categoryId })
    .from(destinationCategories)
    .where(eq(destinationCategories.destinationId, destinationId));
  return rows.map((row) => row.categoryId);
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
      const rows = await ctx.db
        .select()
        .from(destinations)
        .where(eq(destinations.tenantId, ctx.tenant.id))
        .orderBy(destinations.name);
      const links = await ctx.db
        .select({
          destinationId: destinationCategories.destinationId,
          id: wasteCategories.id,
          name: wasteCategories.name,
          active: wasteCategories.active,
        })
        .from(destinationCategories)
        .innerJoin(
          wasteCategories,
          eq(destinationCategories.categoryId, wasteCategories.id),
        )
        .innerJoin(
          destinations,
          eq(destinationCategories.destinationId, destinations.id),
        )
        .where(eq(destinations.tenantId, ctx.tenant.id));
      return rows.map((row) => ({
        ...row,
        categories: links
          .filter((link) => link.destinationId === row.id)
          .map(({ id, name, active }) => ({ id, name, active })),
      }));
    }),

    create: permissionProcedure("settings.write")
      .input(destinationCreateSchema)
      .mutation(async ({ ctx, input }) => {
      const data = input;
      const categoryIds = await validateCategoryIds(
        ctx.db,
        ctx.tenant.id,
        data.categoryIds,
      );

      const row = await ctx.db.transaction(async (tx) => {
        const [created] = await tx
          .insert(destinations)
          .values({
            tenantId: ctx.tenant.id,
            name: data.name,
            type: data.type,
            address: data.address ?? null,
            capacityKg: data.capacityKg?.toString() ?? null,
          })
          .returning();
        if (!created) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        if (categoryIds.length > 0) {
          await tx.insert(destinationCategories).values(
            categoryIds.map((categoryId) => ({
              destinationId: created.id,
              categoryId,
            })),
          );
        }
        return created;
      });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "REFERENTIAL_DESTINATION_CREATED",
        entity: "destination",
        entityId: row.id,
        after: { ...row, categoryIds },
      });

      return { ...row, categoryIds };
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
      const beforeCategories = await destinationCategoryIds(ctx.db, before.id);
      const categoryIds =
        data.categoryIds === undefined
          ? undefined
          : await validateCategoryIds(ctx.db, ctx.tenant.id, data.categoryIds);

      const row = await ctx.db.transaction(async (tx) => {
        const [updated] = await tx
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
        if (!updated) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        if (categoryIds !== undefined) {
          await tx
            .delete(destinationCategories)
            .where(eq(destinationCategories.destinationId, updated.id));
          if (categoryIds.length > 0) {
            await tx.insert(destinationCategories).values(
              categoryIds.map((categoryId) => ({
                destinationId: updated.id,
                categoryId,
              })),
            );
          }
        }
        return updated;
      });

      const afterCategories =
        categoryIds === undefined
          ? beforeCategories
          : categoryIds;
      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "REFERENTIAL_DESTINATION_UPDATED",
        entity: "destination",
        entityId: row.id,
        before: { ...before, categoryIds: beforeCategories },
        after: { ...row, categoryIds: afterCategories },
      });

      return { ...row, categoryIds: afterCategories };
    }),
  }),
});
