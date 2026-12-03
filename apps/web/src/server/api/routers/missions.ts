import { and, desc, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { idSchema, missionAssignSchema } from "@wasteconnect/contracts";
import {
  addresses,
  collectorCategories,
  collectors,
  collectorZones,
  missionAssignments,
  missions,
  requests,
  requestCategories,
  requestStatusHistory,
  users,
} from "@wasteconnect/db";
import { evaluateCollectorEligibility } from "@wasteconnect/domain";
import { permissionProcedure, router } from "../trpc";
import { writeAudit } from "../../audit";

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

async function loadRequestContext(
  db: Parameters<typeof writeAudit>[0],
  tenantId: string,
  requestId: string,
) {
  const [request] = await db
    .select()
    .from(requests)
    .where(and(eq(requests.id, requestId), eq(requests.tenantId, tenantId)))
    .limit(1);
  if (!request) notFound("Demande introuvable");

  const categories = await db
    .select({ categoryId: requestCategories.categoryId })
    .from(requestCategories)
    .where(eq(requestCategories.requestId, request.id));
  const [address] = request.addressId
    ? await db
        .select({ zoneId: addresses.zoneId })
        .from(addresses)
        .where(eq(addresses.id, request.addressId))
        .limit(1)
    : [null];

  const zoneId =
    address?.zoneId ??
    ((request.addressSnapshot as { zoneId?: string }).zoneId ?? null);
  if (!zoneId) badRequest("La demande n’a pas de zone de service");
  if (categories.length === 0) badRequest("La demande n’a pas de catégorie");

  return {
    request,
    categoryIds: categories.map((row) => row.categoryId),
    zoneId,
    estimatedWeightKg:
      request.quantityUnit === "kg"
        ? Number(request.estimatedQuantity)
        : undefined,
  };
}

export const missionsRouter = router({
  list: permissionProcedure("requests.read.all").query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        mission: missions,
        reference: requests.reference,
        requestStatus: requests.status,
        collectorName: users.name,
        collectorEmail: users.email,
      })
      .from(missions)
      .innerJoin(requests, eq(missions.requestId, requests.id))
      .leftJoin(collectors, eq(missions.collectorId, collectors.id))
      .leftJoin(users, eq(collectors.userId, users.id))
      .where(eq(missions.tenantId, ctx.tenant.id))
      .orderBy(desc(missions.createdAt));

    return rows.map((row) => ({
      ...row.mission,
      reference: row.reference,
      requestStatus: row.requestStatus,
      collectorName: row.collectorName,
      collectorEmail: row.collectorEmail,
    }));
  }),

  byId: permissionProcedure("requests.read.all")
    .input(idSchema)
    .query(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .select({
          mission: missions,
          request: requests,
          collectorName: users.name,
          collectorEmail: users.email,
        })
        .from(missions)
        .innerJoin(requests, eq(missions.requestId, requests.id))
        .leftJoin(collectors, eq(missions.collectorId, collectors.id))
        .leftJoin(users, eq(collectors.userId, users.id))
        .where(
          and(eq(missions.id, input), eq(missions.tenantId, ctx.tenant.id)),
        )
        .limit(1);
      if (!row) notFound("Mission introuvable");

      const assignments = await ctx.db
        .select({
          id: missionAssignments.id,
          collectorId: missionAssignments.collectorId,
          status: missionAssignments.status,
          reason: missionAssignments.reason,
          assignedAt: missionAssignments.assignedAt,
          respondedAt: missionAssignments.respondedAt,
        })
        .from(missionAssignments)
        .where(eq(missionAssignments.missionId, row.mission.id))
        .orderBy(desc(missionAssignments.assignedAt));

      return {
        ...row.mission,
        request: row.request,
        collectorName: row.collectorName,
        collectorEmail: row.collectorEmail,
        assignments,
      };
    }),

  eligibleCollectors: permissionProcedure("missions.assign")
    .input(idSchema)
    .query(async ({ ctx, input }) => {
      const context = await loadRequestContext(
        ctx.db,
        ctx.tenant.id,
        input,
      );
      const rows = await ctx.db
        .select({
          collector: collectors,
          userName: users.name,
          userEmail: users.email,
        })
        .from(collectors)
        .innerJoin(users, eq(collectors.userId, users.id))
        .where(
          and(
            eq(collectors.tenantId, ctx.tenant.id),
            eq(collectors.active, true),
          ),
        );

      const collectorIds = rows.map((row) => row.collector.id);
      const [categoryRows, zoneRows] = await Promise.all([
        collectorIds.length
          ? ctx.db
              .select({
                collectorId: collectorCategories.collectorId,
                categoryId: collectorCategories.categoryId,
              })
              .from(collectorCategories)
              .where(inArray(collectorCategories.collectorId, collectorIds))
          : [],
        collectorIds.length
          ? ctx.db
              .select({
                collectorId: collectorZones.collectorId,
                zoneId: collectorZones.zoneId,
              })
              .from(collectorZones)
              .where(inArray(collectorZones.collectorId, collectorIds))
          : [],
      ]);

      return rows.map((row) => {
        const categories = categoryRows
          .filter((link) => link.collectorId === row.collector.id)
          .map((link) => link.categoryId);
        const zones = zoneRows
          .filter((link) => link.collectorId === row.collector.id)
          .map((link) => link.zoneId);
        const evaluations = context.categoryIds.map((categoryId) =>
          evaluateCollectorEligibility(
            {
              id: row.collector.id,
              active: row.collector.active,
              categories,
              zones,
              documentsValid: row.collector.documentsValid,
              availability: row.collector.availability as
                | "available"
                | "busy"
                | "unavailable",
              capacityKg: row.collector.capacityKg
                ? Number(row.collector.capacityKg)
                : undefined,
            },
            {
              category: categoryId,
              zone: context.zoneId,
              estimatedWeightKg: context.estimatedWeightKg,
            },
          ),
        );
        const reasons = [...new Set(evaluations.flatMap((e) => e.reasons))];
        const warnings = [...new Set(evaluations.flatMap((e) => e.warnings))];
        return {
          ...row.collector,
          name: row.userName,
          email: row.userEmail,
          allowed: reasons.length === 0,
          reasons,
          warnings,
        };
      });
    }),

  assign: permissionProcedure("missions.assign")
    .input(missionAssignSchema)
    .mutation(async ({ ctx, input }) => {
      const context = await loadRequestContext(
        ctx.db,
        ctx.tenant.id,
        input.requestId,
      );
      if (!["accepted", "to_plan"].includes(context.request.status)) {
        badRequest("La demande n’est pas éligible à une affectation");
      }

      const [existingMission] = await ctx.db
        .select({ id: missions.id })
        .from(missions)
        .where(
          and(
            eq(missions.tenantId, ctx.tenant.id),
            eq(missions.requestId, context.request.id),
          ),
        )
        .limit(1);
      if (existingMission) badRequest("Une mission existe déjà pour cette demande");

      const [collector] = await ctx.db
        .select()
        .from(collectors)
        .where(
          and(
            eq(collectors.id, input.collectorId),
            eq(collectors.tenantId, ctx.tenant.id),
            eq(collectors.active, true),
          ),
        )
        .limit(1);
      if (!collector) notFound("Collecteur introuvable ou inactif");

      const [categories, zones] = await Promise.all([
        ctx.db
          .select({ categoryId: collectorCategories.categoryId })
          .from(collectorCategories)
          .where(eq(collectorCategories.collectorId, collector.id)),
        ctx.db
          .select({ zoneId: collectorZones.zoneId })
          .from(collectorZones)
          .where(eq(collectorZones.collectorId, collector.id)),
      ]);
      const evaluations = context.categoryIds.map((categoryId) =>
        evaluateCollectorEligibility(
          {
            id: collector.id,
            active: collector.active,
            categories: categories.map((row) => row.categoryId),
            zones: zones.map((row) => row.zoneId),
            documentsValid: collector.documentsValid,
            availability: collector.availability as
              | "available"
              | "busy"
              | "unavailable",
            capacityKg: collector.capacityKg
              ? Number(collector.capacityKg)
              : undefined,
          },
          {
            category: categoryId,
            zone: context.zoneId,
            estimatedWeightKg: context.estimatedWeightKg,
          },
        ),
      );
      const reasons = [...new Set(evaluations.flatMap((e) => e.reasons))];
      if (reasons.length > 0) {
        badRequest(`Affectation refusée : ${reasons.join(" ; ")}`);
      }
      const scheduledAt = new Date(input.scheduledAt);
      if (Number.isNaN(scheduledAt.getTime())) badRequest("Date d’intervention invalide");

      const mission = await ctx.db.transaction(async (tx) => {
        const [created] = await tx
          .insert(missions)
          .values({
            tenantId: ctx.tenant.id,
            requestId: context.request.id,
            collectorId: collector.id,
            status: "assigned",
            scheduledAt,
          })
          .returning();
        if (!created) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        await tx.insert(missionAssignments).values({
          tenantId: ctx.tenant.id,
          missionId: created.id,
          collectorId: collector.id,
          status: "assigned",
          reason: input.notes ?? null,
        });

        if (context.request.status === "accepted") {
          const [updatedRequest] = await tx
            .update(requests)
            .set({ status: "to_plan", updatedAt: new Date() })
            .where(eq(requests.id, context.request.id))
            .returning();
          if (!updatedRequest) {
            throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
          }
          await tx.insert(requestStatusHistory).values({
            tenantId: ctx.tenant.id,
            requestId: context.request.id,
            fromStatus: context.request.status,
            toStatus: "to_plan",
            actorId: ctx.user.id,
            visibleToClient: true,
          });
        }

        return created;
      });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "MISSION_ASSIGNED",
        entity: "mission",
        entityId: mission.id,
        after: {
          mission,
          collectorId: collector.id,
          requestId: context.request.id,
          notes: input.notes ?? null,
        },
      });

      return mission;
    }),
});
