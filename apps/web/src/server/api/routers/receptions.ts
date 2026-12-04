import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  idSchema,
  receptionSchema,
  receptionUpdateSchema,
} from "@wasteconnect/contracts";
import {
  collectors,
  destinationCategories,
  destinations,
  missions,
  receptions,
  requestCategories,
  requests,
  users,
} from "@wasteconnect/db";
import { permissionProcedure, router } from "../trpc";
import { writeAudit } from "../../audit";
import { notifyClientPortal } from "../../services/notifications";

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

async function validateDestination(
  db: Parameters<typeof writeAudit>[0],
  tenantId: string,
  destinationId: string,
  categoryIds: string[],
) {
  const [destination] = await db
    .select()
    .from(destinations)
    .where(
      and(
        eq(destinations.id, destinationId),
        eq(destinations.tenantId, tenantId),
        eq(destinations.active, true),
      ),
    )
    .limit(1);
  if (!destination) badRequest("Destination invalide ou inactive");

  const accepted = await db
    .select({ categoryId: destinationCategories.categoryId })
    .from(destinationCategories)
    .where(eq(destinationCategories.destinationId, destination.id));
  if (accepted.length === 0) {
    badRequest("Aucune catégorie n’est configurée pour cette destination");
  }
  if (
    !categoryIds.every((categoryId) =>
      accepted.some((row) => row.categoryId === categoryId),
    )
  ) {
    badRequest("La destination n’accepte pas toutes les catégories de la mission");
  }
  return destination;
}

export const receptionsRouter = router({
  eligibleMissions: permissionProcedure("reception.write").query(
    async ({ ctx }) => {
      return ctx.db
        .select({
          id: missions.id,
          reference: requests.reference,
          status: missions.status,
          scheduledAt: missions.scheduledAt,
          collectorName: users.name,
        })
        .from(missions)
        .innerJoin(requests, eq(missions.requestId, requests.id))
        .leftJoin(collectors, eq(missions.collectorId, collectors.id))
        .leftJoin(users, eq(collectors.userId, users.id))
        .leftJoin(
          receptions,
          and(
            eq(receptions.missionId, missions.id),
            eq(receptions.tenantId, ctx.tenant.id),
          ),
        )
        .where(
          and(
            eq(missions.tenantId, ctx.tenant.id),
            inArray(missions.status, ["collected", "to_verify", "validated"]),
            isNull(receptions.id),
          ),
        )
        .orderBy(desc(missions.scheduledAt), desc(missions.createdAt));
    },
  ),

  list: permissionProcedure("reception.write").query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        reception: receptions,
        destinationName: destinations.name,
        reference: requests.reference,
        missionStatus: missions.status,
      })
      .from(receptions)
      .innerJoin(missions, eq(receptions.missionId, missions.id))
      .innerJoin(requests, eq(missions.requestId, requests.id))
      .innerJoin(destinations, eq(receptions.destinationId, destinations.id))
      .where(eq(receptions.tenantId, ctx.tenant.id))
      .orderBy(desc(receptions.createdAt));
    return rows.map((row) => ({
      ...row.reception,
      destinationName: row.destinationName,
      reference: row.reference,
      missionStatus: row.missionStatus,
    }));
  }),

  byId: permissionProcedure("reception.write")
    .input(idSchema)
    .query(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .select({
          reception: receptions,
          destinationName: destinations.name,
          reference: requests.reference,
          mission: missions,
        })
        .from(receptions)
        .innerJoin(missions, eq(receptions.missionId, missions.id))
        .innerJoin(requests, eq(missions.requestId, requests.id))
        .innerJoin(destinations, eq(receptions.destinationId, destinations.id))
        .where(
          and(
            eq(receptions.id, input),
            eq(receptions.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!row) notFound("Réception introuvable");
      return {
        ...row.reception,
        destinationName: row.destinationName,
        reference: row.reference,
        mission: row.mission,
      };
    }),

  create: permissionProcedure("reception.write")
    .input(receptionSchema)
    .mutation(async ({ ctx, input }) => {
      const [mission] = await ctx.db
        .select()
        .from(missions)
        .where(
          and(
            eq(missions.id, input.missionId),
            eq(missions.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!mission) notFound("Mission introuvable");
      if (!["collected", "to_verify", "validated"].includes(mission.status)) {
        badRequest("La mission n’est pas prête pour la réception");
      }

      const [existing] = await ctx.db
        .select({ id: receptions.id })
        .from(receptions)
        .where(
          and(
            eq(receptions.missionId, mission.id),
            eq(receptions.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (existing) badRequest("Une réception existe déjà pour cette mission");

      const categories = await ctx.db
        .select({ categoryId: requestCategories.categoryId })
        .from(requestCategories)
        .where(eq(requestCategories.requestId, mission.requestId));
      await validateDestination(
        ctx.db,
        ctx.tenant.id,
        input.destinationId,
        categories.map((row) => row.categoryId),
      );

      if (
        ["received_with_reserve", "refused"].includes(input.status) &&
        !input.reserveReason?.trim()
      ) {
        badRequest("Un motif est requis pour une réserve ou un refus");
      }
      if (
        ["received", "received_with_reserve"].includes(input.status) &&
        !input.receivedQuantity
      ) {
        badRequest("La quantité reçue est requise");
      }

      const created = await ctx.db.transaction(async (tx) => {
        const [row] = await tx
          .insert(receptions)
          .values({
            tenantId: ctx.tenant.id,
            missionId: mission.id,
            destinationId: input.destinationId,
            status: input.status,
            quantity: input.receivedQuantity?.value.toString() ?? null,
            quantityUnit: input.receivedQuantity?.unit ?? null,
            reserveReason: input.reserveReason ?? null,
            receivedBy: ctx.user.id,
            receivedAt:
              input.status === "pending" ? null : new Date(),
          })
          .returning();
        if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        if (
          ["received", "received_with_reserve"].includes(input.status) &&
          ["collected", "to_verify"].includes(mission.status)
        ) {
          await tx
            .update(missions)
            .set({ status: "validated", updatedAt: new Date() })
            .where(eq(missions.id, mission.id));
        }
        return row;
      });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "RECEPTION_CREATED",
        entity: "reception",
        entityId: created.id,
        after: created,
      });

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
          type: "reception_recorded",
          title:
            created.status === "refused"
              ? "Réception refusée"
              : "Réception enregistrée",
          body: `La réception de la demande ${request.reference} a été enregistrée avec le statut « ${created.status} ».`,
          eventKey: `reception_recorded:${created.id}:${created.status}`,
        });
      }
      return created;
    }),

  update: permissionProcedure("reception.write")
    .input(receptionUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(receptions)
        .where(
          and(
            eq(receptions.id, input.id),
            eq(receptions.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!before) notFound("Réception introuvable");

      const [mission] = await ctx.db
        .select()
        .from(missions)
        .where(
          and(
            eq(missions.id, before.missionId),
            eq(missions.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!mission) notFound("Mission introuvable");

      if (
        ["received", "received_with_reserve"].includes(before.status) &&
        !["received", "received_with_reserve"].includes(input.status)
      ) {
        badRequest(
          "Une réception confirmée ne peut pas être annulée par une modification",
        );
      }
      if (
        ["received_with_reserve", "refused"].includes(input.status) &&
        !input.reserveReason?.trim()
      ) {
        badRequest("Un motif est requis pour une réserve ou un refus");
      }
      if (
        ["received", "received_with_reserve"].includes(input.status) &&
        !input.receivedQuantity
      ) {
        badRequest("La quantité reçue est requise");
      }

      const categories = await ctx.db
        .select({ categoryId: requestCategories.categoryId })
        .from(requestCategories)
        .where(eq(requestCategories.requestId, mission.requestId));
      await validateDestination(
        ctx.db,
        ctx.tenant.id,
        input.destinationId,
        categories.map((row) => row.categoryId),
      );

      const updated = await ctx.db.transaction(async (tx) => {
        const [row] = await tx
          .update(receptions)
          .set({
            destinationId: input.destinationId,
            status: input.status,
            quantity: input.receivedQuantity?.value.toString() ?? null,
            quantityUnit: input.receivedQuantity?.unit ?? null,
            reserveReason: input.reserveReason ?? null,
            receivedBy: ctx.user.id,
            receivedAt:
              input.status === "pending"
                ? null
                : (before.receivedAt ?? new Date()),
          })
          .where(
            and(
              eq(receptions.id, before.id),
              eq(receptions.tenantId, ctx.tenant.id),
            ),
          )
          .returning();
        if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        if (
          ["received", "received_with_reserve"].includes(input.status) &&
          ["collected", "to_verify"].includes(mission.status)
        ) {
          await tx
            .update(missions)
            .set({ status: "validated", updatedAt: new Date() })
            .where(eq(missions.id, mission.id));
        }
        return row;
      });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "RECEPTION_UPDATED",
        entity: "reception",
        entityId: updated.id,
        before,
        after: updated,
      });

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
          type: "reception_recorded",
          title:
            updated.status === "refused"
              ? "Réception refusée"
              : "Réception mise à jour",
          body: `La réception de la demande ${request.reference} a été mise à jour avec le statut « ${updated.status} ».`,
          eventKey: `reception_recorded:${updated.id}:${updated.status}`,
        });
      }
      return updated;
    }),

});
