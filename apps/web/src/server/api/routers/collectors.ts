import { and, desc, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  collectorCreateSchema,
  collectorUpdateSchema,
  idSchema,
} from "@wasteconnect/contracts";
import {
  collectorCategories,
  collectors,
  collectorZones,
  missions,
  requests,
  roles,
  serviceZones,
  userRoles,
  users,
  wasteCategories,
} from "@wasteconnect/db";
import { permissionProcedure, router } from "../trpc";
import { writeAudit } from "../../audit";

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

type AssociationInput = {
  categoryIds: string[];
  zoneIds: string[];
  tenantId: string;
};

async function validateAssociations(
  db: Parameters<typeof writeAudit>[0],
  { categoryIds, zoneIds, tenantId }: AssociationInput,
) {
  if (categoryIds.length > 0) {
    const rows = await db
      .select({ id: wasteCategories.id })
      .from(wasteCategories)
      .where(
        and(
          eq(wasteCategories.tenantId, tenantId),
          eq(wasteCategories.active, true),
          inArray(wasteCategories.id, categoryIds),
        ),
      );
    if (rows.length !== new Set(categoryIds).size) {
      badRequest("Une catégorie est invalide ou inactive");
    }
  }
  if (zoneIds.length > 0) {
    const rows = await db
      .select({ id: serviceZones.id })
      .from(serviceZones)
      .where(
        and(
          eq(serviceZones.tenantId, tenantId),
          eq(serviceZones.active, true),
          inArray(serviceZones.id, zoneIds),
        ),
      );
    if (rows.length !== new Set(zoneIds).size) {
      badRequest("Une zone est invalide ou inactive");
    }
  }
}

async function loadAssociations(
  db: Parameters<typeof writeAudit>[0],
  collectorIds: string[],
) {
  if (collectorIds.length === 0) {
    return new Map<string, { categoryIds: string[]; zoneIds: string[] }>();
  }
  const [categories, zones] = await Promise.all([
    db
      .select({
        collectorId: collectorCategories.collectorId,
        categoryId: collectorCategories.categoryId,
      })
      .from(collectorCategories)
      .where(inArray(collectorCategories.collectorId, collectorIds)),
    db
      .select({
        collectorId: collectorZones.collectorId,
        zoneId: collectorZones.zoneId,
      })
      .from(collectorZones)
      .where(inArray(collectorZones.collectorId, collectorIds)),
  ]);

  const map = new Map<string, { categoryIds: string[]; zoneIds: string[] }>();
  for (const id of collectorIds) {
    map.set(id, { categoryIds: [], zoneIds: [] });
  }
  for (const row of categories) {
    map.get(row.collectorId)?.categoryIds.push(row.categoryId);
  }
  for (const row of zones) {
    map.get(row.collectorId)?.zoneIds.push(row.zoneId);
  }
  return map;
}

export const collectorsRouter = router({
  list: permissionProcedure("collectors.read").query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        collector: collectors,
        name: users.name,
        email: users.email,
      })
      .from(collectors)
      .innerJoin(users, eq(collectors.userId, users.id))
      .where(eq(collectors.tenantId, ctx.tenant.id))
      .orderBy(users.name);

    const associations = await loadAssociations(
      ctx.db,
      rows.map((row) => row.collector.id),
    );

    return rows.map((row) => ({
      ...row.collector,
      name: row.name,
      email: row.email,
      categoryIds: associations.get(row.collector.id)?.categoryIds ?? [],
      zoneIds: associations.get(row.collector.id)?.zoneIds ?? [],
    }));
  }),

  byId: permissionProcedure("collectors.read")
    .input(idSchema)
    .query(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .select({
          collector: collectors,
          name: users.name,
          email: users.email,
          activeUser: users.active,
        })
        .from(collectors)
        .innerJoin(users, eq(collectors.userId, users.id))
        .where(
          and(
            eq(collectors.id, input),
            eq(collectors.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!row) notFound("Collecteur introuvable");

      const [categories, zones, history] = await Promise.all([
        ctx.db
          .select({
            id: wasteCategories.id,
            name: wasteCategories.name,
            hazardous: wasteCategories.hazardous,
            active: wasteCategories.active,
          })
          .from(collectorCategories)
          .innerJoin(
            wasteCategories,
            eq(collectorCategories.categoryId, wasteCategories.id),
          )
          .where(eq(collectorCategories.collectorId, row.collector.id)),
        ctx.db
          .select({
            id: serviceZones.id,
            name: serviceZones.name,
            active: serviceZones.active,
          })
          .from(collectorZones)
          .innerJoin(serviceZones, eq(collectorZones.zoneId, serviceZones.id))
          .where(eq(collectorZones.collectorId, row.collector.id)),
        ctx.db
          .select({
            id: missions.id,
            reference: requests.reference,
            status: missions.status,
            scheduledAt: missions.scheduledAt,
          })
          .from(missions)
          .innerJoin(requests, eq(missions.requestId, requests.id))
          .where(
            and(
              eq(missions.tenantId, ctx.tenant.id),
              eq(missions.collectorId, row.collector.id),
            ),
          )
          .orderBy(desc(missions.createdAt))
          .limit(20),
      ]);

      return {
        ...row.collector,
        name: row.name,
        email: row.email,
        activeUser: row.activeUser,
        categories,
        zones,
        missions: history,
      };
    }),

  create: permissionProcedure("collectors.write")
    .input(collectorCreateSchema)
    .mutation(async ({ ctx, input }) => {
      const email = input.email.toLowerCase();
      const [user] = await ctx.db
        .select({ id: users.id, active: users.active })
        .from(users)
        .where(
          and(eq(users.tenantId, ctx.tenant.id), eq(users.email, email)),
        )
        .limit(1);
      if (!user) notFound("Utilisateur introuvable pour cet e-mail");
      if (!user.active) badRequest("Utilisateur inactif");

      const [existing] = await ctx.db
        .select({ id: collectors.id })
        .from(collectors)
        .where(
          and(
            eq(collectors.tenantId, ctx.tenant.id),
            eq(collectors.userId, user.id),
          ),
        )
        .limit(1);
      if (existing) badRequest("Cet utilisateur a déjà un profil collecteur");

      await validateAssociations(ctx.db, {
        categoryIds: input.categoryIds,
        zoneIds: input.zoneIds,
        tenantId: ctx.tenant.id,
      });

      const [collectorRole] = await ctx.db
        .select({ id: roles.id })
        .from(roles)
        .where(
          and(eq(roles.tenantId, ctx.tenant.id), eq(roles.code, "collector")),
        )
        .limit(1);
      if (!collectorRole) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Rôle collector absent du tenant",
        });
      }

      const created = await ctx.db.transaction(async (tx) => {
        const [row] = await tx
          .insert(collectors)
          .values({
            tenantId: ctx.tenant.id,
            userId: user.id,
            active: true,
            documentsValid: input.documentsValid,
            availability: input.availability,
            capacityKg: input.capacityKg?.toString() ?? null,
          })
          .returning();
        if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        if (input.categoryIds.length > 0) {
          await tx.insert(collectorCategories).values(
            input.categoryIds.map((categoryId) => ({
              collectorId: row.id,
              categoryId,
            })),
          );
        }
        if (input.zoneIds.length > 0) {
          await tx.insert(collectorZones).values(
            input.zoneIds.map((zoneId) => ({
              collectorId: row.id,
              zoneId,
            })),
          );
        }
        await tx
          .insert(userRoles)
          .values({ userId: user.id, roleId: collectorRole.id })
          .onConflictDoNothing();
        return row;
      });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "COLLECTOR_CREATED",
        entity: "collector",
        entityId: created.id,
        after: { collector: created, ...input },
      });

      return created;
    }),

  update: permissionProcedure("collectors.write")
    .input(collectorUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(collectors)
        .where(
          and(
            eq(collectors.id, input.id),
            eq(collectors.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!before) notFound("Collecteur introuvable");

      await validateAssociations(ctx.db, {
        categoryIds: input.categoryIds,
        zoneIds: input.zoneIds,
        tenantId: ctx.tenant.id,
      });

      const updated = await ctx.db.transaction(async (tx) => {
        const [row] = await tx
          .update(collectors)
          .set({
            active: input.active,
            documentsValid: input.documentsValid,
            availability: input.availability,
            capacityKg: input.capacityKg?.toString() ?? null,
          })
          .where(eq(collectors.id, before.id))
          .returning();
        if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        await tx
          .delete(collectorCategories)
          .where(eq(collectorCategories.collectorId, row.id));
        await tx
          .delete(collectorZones)
          .where(eq(collectorZones.collectorId, row.id));
        if (input.categoryIds.length > 0) {
          await tx.insert(collectorCategories).values(
            input.categoryIds.map((categoryId) => ({
              collectorId: row.id,
              categoryId,
            })),
          );
        }
        if (input.zoneIds.length > 0) {
          await tx.insert(collectorZones).values(
            input.zoneIds.map((zoneId) => ({
              collectorId: row.id,
              zoneId,
            })),
          );
        }
        return row;
      });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "COLLECTOR_UPDATED",
        entity: "collector",
        entityId: updated.id,
        before,
        after: { collector: updated, ...input },
      });

      return updated;
    }),
});
