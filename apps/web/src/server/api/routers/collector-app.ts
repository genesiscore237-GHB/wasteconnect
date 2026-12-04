import { and, desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  collectorMissionDecisionSchema,
  collectorMissionTransitionSchema,
  idSchema,
  type MissionStatus,
} from "@wasteconnect/contracts";
import {
  addresses,
  collectorCategories,
  collectors,
  collectorZones,
  missionAssignments,
  missions,
  requestCategories,
  requests,
  requestStatusHistory,
  serviceZones,
  users,
  wasteCategories,
} from "@wasteconnect/db";
import {
  collectorPermissionProcedure,
  collectorProcedure,
  router,
} from "../trpc";
import { writeAudit } from "../../audit";
import { notifyClientPortal } from "../../services/notifications";

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

const COLLECTOR_TRANSITIONS: Record<string, MissionStatus[]> = {
  accepted: ["en_route", "collecting"],
  en_route: ["on_site", "collecting"],
  on_site: ["collecting", "failed"],
  collecting: ["collected", "partially_done", "failed"],
  collected: ["to_verify"],
  partially_done: ["to_verify"],
  failed: ["to_verify"],
};

export const collectorAppRouter = router({
  me: collectorProcedure.query(async ({ ctx }) => {
    const [row] = await ctx.db
      .select({
        collector: collectors,
        name: users.name,
        email: users.email,
      })
      .from(collectors)
      .innerJoin(users, eq(collectors.userId, users.id))
      .where(
        and(
          eq(collectors.id, ctx.collectorId),
          eq(collectors.tenantId, ctx.tenant.id),
        ),
      )
      .limit(1);
    if (!row) notFound("Profil collecteur introuvable");

    const [categories, zones] = await Promise.all([
      ctx.db
        .select({
          id: wasteCategories.id,
          name: wasteCategories.name,
        })
        .from(collectorCategories)
        .innerJoin(
          wasteCategories,
          eq(collectorCategories.categoryId, wasteCategories.id),
        )
        .where(eq(collectorCategories.collectorId, row.collector.id)),
      ctx.db
        .select({ id: serviceZones.id, name: serviceZones.name })
        .from(collectorZones)
        .innerJoin(serviceZones, eq(collectorZones.zoneId, serviceZones.id))
        .where(eq(collectorZones.collectorId, row.collector.id)),
    ]);

    return {
      collector: {
        id: row.collector.id,
        name: row.name,
        email: row.email,
        availability: row.collector.availability,
        documentsValid: row.collector.documentsValid,
        capacityKg: row.collector.capacityKg,
        active: row.collector.active,
      },
      categories,
      zones,
      tenant: { id: ctx.tenant.id, name: ctx.tenant.name },
    };
  }),

  missions: router({
    listMine: collectorPermissionProcedure("missions.read").query(
      async ({ ctx }) => {
        return ctx.db
          .select({
            mission: missions,
            reference: requests.reference,
            requestStatus: requests.status,
            slotDate: requests.slotDate,
            slotWindow: requests.slotWindow,
            addressSnapshot: requests.addressSnapshot,
          })
          .from(missions)
          .innerJoin(requests, eq(missions.requestId, requests.id))
          .where(
            and(
              eq(missions.tenantId, ctx.tenant.id),
              eq(missions.collectorId, ctx.collectorId),
            ),
          )
          .orderBy(desc(missions.scheduledAt), desc(missions.createdAt));
      },
    ),

    byId: collectorPermissionProcedure("missions.read")
      .input(idSchema)
      .query(async ({ ctx, input }) => {
        const [row] = await ctx.db
          .select({
            mission: missions,
            request: requests,
          })
          .from(missions)
          .innerJoin(requests, eq(missions.requestId, requests.id))
          .where(
            and(
              eq(missions.id, input),
              eq(missions.tenantId, ctx.tenant.id),
              eq(missions.collectorId, ctx.collectorId),
            ),
          )
          .limit(1);
        if (!row) notFound("Mission introuvable");

        const [address, categories] = await Promise.all([
          row.request.addressId
            ? ctx.db
                .select()
                .from(addresses)
                .where(eq(addresses.id, row.request.addressId))
                .limit(1)
                .then((rows) => rows[0] ?? null)
            : null,
          ctx.db
            .select({ category: wasteCategories })
            .from(requestCategories)
            .innerJoin(
              wasteCategories,
              eq(requestCategories.categoryId, wasteCategories.id),
            )
            .where(eq(requestCategories.requestId, row.request.id)),
        ]);

        const [assignment] = await ctx.db
          .select({
            id: missionAssignments.id,
            status: missionAssignments.status,
            reason: missionAssignments.reason,
            assignedAt: missionAssignments.assignedAt,
            respondedAt: missionAssignments.respondedAt,
          })
          .from(missionAssignments)
          .where(
            and(
              eq(missionAssignments.missionId, row.mission.id),
              eq(missionAssignments.collectorId, ctx.collectorId),
            ),
          )
          .orderBy(desc(missionAssignments.assignedAt))
          .limit(1);

        return {
          ...row.mission,
          request: row.request,
          address,
          categories: categories.map((category) => category.category),
          assignment: assignment ?? null,
        };
      }),

    respond: collectorPermissionProcedure("missions.execute")
      .input(collectorMissionDecisionSchema)
      .mutation(async ({ ctx, input }) => {
        const [collector] = await ctx.db
          .select({
            id: collectors.id,
            documentsValid: collectors.documentsValid,
          })
          .from(collectors)
          .where(
            and(
              eq(collectors.id, ctx.collectorId),
              eq(collectors.tenantId, ctx.tenant.id),
              eq(collectors.active, true),
            ),
          )
          .limit(1);
        if (!collector) notFound("Collecteur introuvable");
        if (!collector.documentsValid) {
          badRequest("Les documents du collecteur ne sont pas validés");
        }

        const [mission] = await ctx.db
          .select()
          .from(missions)
          .where(
            and(
              eq(missions.id, input.missionId),
              eq(missions.tenantId, ctx.tenant.id),
              eq(missions.collectorId, ctx.collectorId),
            ),
          )
          .limit(1);
        if (!mission) notFound("Mission introuvable");
        if (!["assigned", "waiting_response"].includes(mission.status)) {
          badRequest("Cette mission a déjà reçu une réponse");
        }
        if (input.decision === "refused" && !input.reason?.trim()) {
          badRequest("Un motif est requis pour refuser la mission");
        }

        const [updated] = await ctx.db
          .update(missions)
          .set({
            status: input.decision,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(missions.id, mission.id),
              eq(missions.status, mission.status),
            ),
          )
          .returning();
        if (!updated) badRequest("La mission a déjà changé de statut");

        await ctx.db
          .update(missionAssignments)
          .set({
            status: input.decision,
            reason: input.reason ?? null,
            respondedAt: new Date(),
          })
          .where(
            and(
              eq(missionAssignments.missionId, mission.id),
              eq(missionAssignments.collectorId, ctx.collectorId),
            ),
          );

        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action:
            input.decision === "accepted"
              ? "MISSION_ACCEPTED_COLLECTOR"
              : "MISSION_REFUSED_COLLECTOR",
          entity: "mission",
          entityId: mission.id,
          before: mission,
          after: updated,
        });

        if (input.decision === "accepted") {
          const [request] = await ctx.db
            .select({
              clientId: requests.clientId,
              reference: requests.reference,
            })
            .from(requests)
            .where(eq(requests.id, mission.requestId))
            .limit(1);
          if (request) {
            await notifyClientPortal(ctx.db, {
              tenantId: ctx.tenant.id,
              clientId: request.clientId,
              type: "mission_accepted",
              title: "Collecte acceptée",
              body: `La mission de la demande ${request.reference} a été acceptée par le collecteur.`,
              eventKey: `mission_accepted:${mission.id}`,
            });
          }
        }

        return { id: updated.id, status: updated.status };
      }),

    transition: collectorPermissionProcedure("missions.execute")
      .input(collectorMissionTransitionSchema)
      .mutation(async ({ ctx, input }) => {
        const [mission] = await ctx.db
          .select()
          .from(missions)
          .where(
            and(
              eq(missions.id, input.missionId),
              eq(missions.tenantId, ctx.tenant.id),
              eq(missions.collectorId, ctx.collectorId),
            ),
          )
          .limit(1);
        if (!mission) notFound("Mission introuvable");

        const allowed = COLLECTOR_TRANSITIONS[mission.status] ?? [];
        if (!allowed.includes(input.to)) {
          badRequest("Transition de mission non autorisée");
        }

        const [updated] = await ctx.db
          .update(missions)
          .set({
            status: input.to,
            updatedAt: new Date(),
            ...(input.to === "en_route" || input.to === "on_site"
              ? { startedAt: mission.startedAt ?? new Date() }
              : {}),
            ...(input.to === "to_verify" || input.to === "collected"
              ? { endedAt: mission.endedAt ?? new Date() }
              : {}),
          })
          .where(
            and(
              eq(missions.id, mission.id),
              eq(missions.status, mission.status),
            ),
          )
          .returning();
        if (!updated) badRequest("La mission a déjà changé de statut");

        if (input.to === "en_route" || input.to === "on_site") {
          const [request] = await ctx.db
            .select()
            .from(requests)
            .where(
              and(
                eq(requests.id, mission.requestId),
                eq(requests.tenantId, ctx.tenant.id),
              ),
            )
            .limit(1);
          if (request?.status === "to_plan") {
            await ctx.db
              .update(requests)
              .set({ status: "in_progress", updatedAt: new Date() })
              .where(eq(requests.id, request.id));
            await ctx.db.insert(requestStatusHistory).values({
              tenantId: ctx.tenant.id,
              requestId: request.id,
              fromStatus: request.status,
              toStatus: "in_progress",
              actorId: ctx.user.id,
              visibleToClient: true,
            });
          }
        }

        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action: "MISSION_STATUS_CHANGED_COLLECTOR",
          entity: "mission",
          entityId: mission.id,
          before: mission,
          after: updated,
        });

        return { id: updated.id, status: updated.status };
      }),
  }),
});
