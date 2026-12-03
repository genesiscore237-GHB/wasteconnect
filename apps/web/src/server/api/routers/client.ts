import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  clientAddressUpsertSchema,
  clientCancelRequestSchema,
  clientComplaintCreateSchema,
  clientProfileUpdateSchema,
  clientRequestCreateSchema,
  idSchema,
  paymentDeclareSchema,
  quoteDecisionSchema,
  type RequestStatus,
} from "@wasteconnect/contracts";
import {
  addresses,
  clients,
  collectionResults,
  complaints,
  missions,
  notifications,
  payments,
  quotes,
  receptions,
  requestCategories,
  requests,
  requestStatusHistory,
  serviceZones,
  wasteCategories,
} from "@wasteconnect/db";
import { canTransitionRequest } from "@wasteconnect/domain";
import {
  clientPermissionProcedure,
  clientProcedure,
  router,
} from "../trpc";
import { createRequest } from "../../services/requests";
import { writeAudit } from "../../audit";

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

const CANCELLABLE: RequestStatus[] = [
  "draft",
  "submitted",
  "qualification",
  "waiting_info",
  "waiting_quote",
  "quote_sent",
  "accepted",
  "to_plan",
];

const PAYABLE: RequestStatus[] = [
  "accepted",
  "to_plan",
  "in_progress",
  "partially_done",
  "done",
  "closed",
];

export const clientRouter = router({
  me: clientProcedure.query(async ({ ctx }) => {
    const [client] = await ctx.db
      .select()
      .from(clients)
      .where(
        and(
          eq(clients.id, ctx.clientId),
          eq(clients.tenantId, ctx.tenant.id),
          eq(clients.active, true),
        ),
      )
      .limit(1);
    if (!client) notFound("Compte client introuvable");

    return {
      user: {
        id: ctx.user.id,
        name: ctx.user.name,
        email: ctx.user.email,
      },
      client: {
        id: client.id,
        name: client.name,
        type: client.type,
        phone: client.phone,
        email: client.email,
        notificationPreference: client.notificationPreference,
      },
      tenant: {
        id: ctx.tenant.id,
        code: ctx.tenant.code,
        name: ctx.tenant.name,
      },
    };
  }),

  profile: router({
    update: clientPermissionProcedure("client.profile.update")
      .input(clientProfileUpdateSchema)
      .mutation(async ({ ctx, input }) => {
        const [before] = await ctx.db
          .select()
          .from(clients)
          .where(
            and(
              eq(clients.id, ctx.clientId),
              eq(clients.tenantId, ctx.tenant.id),
              eq(clients.active, true),
            ),
          )
          .limit(1);
        if (!before) notFound("Compte client introuvable");

        const [updated] = await ctx.db
          .update(clients)
          .set({
            phone: input.phone,
            email: input.email || null,
            notificationPreference: input.notificationPreference,
          })
          .where(
            and(
              eq(clients.id, before.id),
              eq(clients.tenantId, ctx.tenant.id),
            ),
          )
          .returning();
        if (!updated) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action: "CLIENT_PROFILE_UPDATED",
          entity: "client",
          entityId: before.id,
          before,
          after: updated,
        });

        return {
          id: updated.id,
          phone: updated.phone,
          email: updated.email,
          notificationPreference: updated.notificationPreference,
        };
      }),
  }),

  referentials: clientProcedure.query(async ({ ctx }) => {
    const [zones, categories] = await Promise.all([
      ctx.db
        .select({ id: serviceZones.id, code: serviceZones.code, name: serviceZones.name })
        .from(serviceZones)
        .where(
          and(
            eq(serviceZones.tenantId, ctx.tenant.id),
            eq(serviceZones.active, true),
          ),
        )
        .orderBy(serviceZones.name),
      ctx.db
        .select({
          id: wasteCategories.id,
          code: wasteCategories.code,
          name: wasteCategories.name,
          hazardous: wasteCategories.hazardous,
        })
        .from(wasteCategories)
        .where(
          and(
            eq(wasteCategories.tenantId, ctx.tenant.id),
            eq(wasteCategories.active, true),
          ),
        )
        .orderBy(wasteCategories.name),
    ]);

    return { zones, categories };
  }),

  alerts: clientProcedure.query(async ({ ctx }) => {
    return ctx.db
      .select({
        id: notifications.id,
        type: notifications.type,
        title: notifications.title,
        body: notifications.body,
        createdAt: notifications.createdAt,
      })
      .from(notifications)
      .where(
        and(
          eq(notifications.tenantId, ctx.tenant.id),
          eq(notifications.userId, ctx.user.id),
          isNull(notifications.readAt),
        ),
      )
      .orderBy(desc(notifications.createdAt))
      .limit(5);
  }),

  markAlertRead: clientProcedure
    .input(idSchema)
    .mutation(async ({ ctx, input }) => {
      const [notification] = await ctx.db
        .select({ id: notifications.id })
        .from(notifications)
        .where(
          and(
            eq(notifications.id, input),
            eq(notifications.tenantId, ctx.tenant.id),
            eq(notifications.userId, ctx.user.id),
          ),
        )
        .limit(1);
      if (!notification) notFound("Alerte introuvable");

      await ctx.db
        .update(notifications)
        .set({ readAt: new Date() })
        .where(eq(notifications.id, notification.id));

      return { id: notification.id };
    }),

  requests: router({
    listMine: clientPermissionProcedure("requests.read").query(async ({ ctx }) => {
      const rows = await ctx.db
        .select({
          id: requests.id,
          reference: requests.reference,
          status: requests.status,
          estimatedQuantity: requests.estimatedQuantity,
          quantityUnit: requests.quantityUnit,
          slotDate: requests.slotDate,
          slotWindow: requests.slotWindow,
          createdAt: requests.createdAt,
          updatedAt: requests.updatedAt,
          addressSnapshot: requests.addressSnapshot,
        })
        .from(requests)
        .where(
          and(
            eq(requests.tenantId, ctx.tenant.id),
            eq(requests.clientId, ctx.clientId),
          ),
        )
        .orderBy(desc(requests.createdAt));

      return rows;
    }),

    current: clientPermissionProcedure("requests.read").query(async ({ ctx }) => {
      const rows = await ctx.db
        .select()
        .from(requests)
        .where(
          and(
            eq(requests.tenantId, ctx.tenant.id),
            eq(requests.clientId, ctx.clientId),
          ),
        )
        .orderBy(desc(requests.createdAt))
        .limit(10);

      return (
        rows.find(
          (row) =>
            !["done", "closed", "cancelled", "refused", "not_eligible"].includes(
              row.status,
            ),
        ) ?? null
      );
    }),

    byId: clientPermissionProcedure("requests.read")
      .input(idSchema)
      .query(async ({ ctx, input }) => {
      const [request] = await ctx.db
        .select()
        .from(requests)
        .where(
          and(
            eq(requests.id, input),
            eq(requests.tenantId, ctx.tenant.id),
            eq(requests.clientId, ctx.clientId),
          ),
        )
        .limit(1);
      if (!request) notFound("Demande introuvable");

      const [address] = request.addressId
        ? await ctx.db
            .select()
            .from(addresses)
            .where(eq(addresses.id, request.addressId))
            .limit(1)
        : [null];

      const categories = await ctx.db
        .select({ category: wasteCategories })
        .from(requestCategories)
        .innerJoin(
          wasteCategories,
          eq(requestCategories.categoryId, wasteCategories.id),
        )
        .where(eq(requestCategories.requestId, request.id));

      const [quote] = await ctx.db
        .select()
        .from(quotes)
        .where(
          and(eq(quotes.requestId, request.id), eq(quotes.tenantId, ctx.tenant.id)),
        )
        .orderBy(desc(quotes.createdAt))
        .limit(1);

      const [mission] = await ctx.db
        .select({
          id: missions.id,
          status: missions.status,
          scheduledAt: missions.scheduledAt,
        })
        .from(missions)
        .where(
          and(
            eq(missions.requestId, request.id),
            eq(missions.tenantId, ctx.tenant.id),
          ),
        )
        .orderBy(desc(missions.createdAt))
        .limit(1);

      const [payment] = await ctx.db
        .select({
          id: payments.id,
          status: payments.status,
          amountXaf: payments.amountXaf,
          method: payments.method,
          declaredAt: payments.declaredAt,
          reconciledAt: payments.reconciledAt,
        })
        .from(payments)
        .where(
          and(
            eq(payments.requestId, request.id),
            eq(payments.tenantId, ctx.tenant.id),
          ),
        )
        .orderBy(desc(payments.createdAt))
        .limit(1);

      const [collection] = mission
        ? await ctx.db
            .select({
              result: collectionResults.result,
              quantity: collectionResults.quantity,
              quantityUnit: collectionResults.quantityUnit,
              reason: collectionResults.reason,
              createdAt: collectionResults.createdAt,
            })
            .from(collectionResults)
            .where(
              and(
                eq(collectionResults.tenantId, ctx.tenant.id),
                eq(collectionResults.missionId, mission.id),
              ),
            )
            .orderBy(desc(collectionResults.createdAt))
            .limit(1)
        : [null];

      const [reception] = mission
        ? await ctx.db
            .select({
              status: receptions.status,
              quantity: receptions.quantity,
              quantityUnit: receptions.quantityUnit,
              reserveReason: receptions.reserveReason,
              receivedAt: receptions.receivedAt,
            })
            .from(receptions)
            .where(
              and(
                eq(receptions.tenantId, ctx.tenant.id),
                eq(receptions.missionId, mission.id),
              ),
            )
            .limit(1)
        : [null];

      const history = await ctx.db
        .select({
          id: requestStatusHistory.id,
          fromStatus: requestStatusHistory.fromStatus,
          toStatus: requestStatusHistory.toStatus,
          createdAt: requestStatusHistory.createdAt,
        })
        .from(requestStatusHistory)
        .where(
          and(
            eq(requestStatusHistory.requestId, request.id),
            eq(requestStatusHistory.tenantId, ctx.tenant.id),
            eq(requestStatusHistory.visibleToClient, true),
          ),
        )
        .orderBy(requestStatusHistory.createdAt);

      return {
        ...request,
        address: address ?? null,
        categories: categories.map((row) => row.category),
        quote: quote ?? null,
        mission: mission ?? null,
        collection: collection ?? null,
        reception: reception ?? null,
        payment: payment ?? null,
        history,
      };
    }),

    create: clientPermissionProcedure("requests.create")
      .input(clientRequestCreateSchema)
      .mutation(async ({ ctx, input }) => {
        const { addressId, ...rest } = input;
        return createRequest({
          db: ctx.db,
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          clientId: ctx.clientId,
          addressId,
          input: rest,
        });
      }),

    cancel: clientPermissionProcedure("requests.create")
      .input(clientCancelRequestSchema)
      .mutation(async ({ ctx, input }) => {
        const [request] = await ctx.db
          .select()
          .from(requests)
          .where(
            and(
              eq(requests.id, input.id),
              eq(requests.tenantId, ctx.tenant.id),
              eq(requests.clientId, ctx.clientId),
            ),
          )
          .limit(1);
        if (!request) notFound("Demande introuvable");
        if (!CANCELLABLE.includes(request.status as RequestStatus)) {
          badRequest("Cette demande ne peut plus être annulée");
        }
        if (!canTransitionRequest(request.status as RequestStatus, "cancelled")) {
          badRequest("Transition d’annulation refusée");
        }

        const [updated] = await ctx.db
          .update(requests)
          .set({ status: "cancelled", updatedAt: new Date() })
          .where(
            and(
              eq(requests.id, request.id),
              eq(requests.status, request.status),
            ),
          )
          .returning();
        if (!updated) badRequest("La demande a déjà changé de statut");

        await ctx.db.insert(requestStatusHistory).values({
          tenantId: ctx.tenant.id,
          requestId: request.id,
          fromStatus: request.status,
          toStatus: "cancelled",
          actorId: ctx.user.id,
          reason: input.reason ?? null,
          visibleToClient: true,
        });
        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action: "REQUEST_CANCELLED_CLIENT",
          entity: "request",
          entityId: request.id,
          before: request,
          after: updated,
        });

        return { id: updated.id, status: updated.status };
      }),
  }),

  quotes: router({
    respond: clientPermissionProcedure("quotes.accept")
      .input(quoteDecisionSchema)
      .mutation(async ({ ctx, input }) => {
        const [quote] = await ctx.db
          .select()
          .from(quotes)
          .where(
            and(
              eq(quotes.id, input.quoteId),
              eq(quotes.tenantId, ctx.tenant.id),
            ),
          )
          .limit(1);
        if (!quote) notFound("Proposition introuvable");
        if (quote.status !== "sent") badRequest("La proposition n’est pas ouverte");

        const [request] = await ctx.db
          .select()
          .from(requests)
          .where(
            and(
              eq(requests.id, quote.requestId),
              eq(requests.tenantId, ctx.tenant.id),
              eq(requests.clientId, ctx.clientId),
            ),
          )
          .limit(1);
        if (!request) notFound("Demande introuvable");
        if (
          !canTransitionRequest(
            request.status as RequestStatus,
            input.decision,
          )
        ) {
          badRequest("Réponse impossible dans le statut actuel");
        }

        const [updatedQuote] = await ctx.db
          .update(quotes)
          .set({ status: input.decision })
          .where(and(eq(quotes.id, quote.id), eq(quotes.status, "sent")))
          .returning();
        if (!updatedQuote) badRequest("La proposition a déjà été traitée");
        const [updatedRequest] = await ctx.db
          .update(requests)
          .set({ status: input.decision, updatedAt: new Date() })
          .where(
            and(
              eq(requests.id, request.id),
              eq(requests.status, request.status),
            ),
          )
          .returning();
        if (!updatedRequest) badRequest("La demande a déjà changé de statut");

        await ctx.db.insert(requestStatusHistory).values({
          tenantId: ctx.tenant.id,
          requestId: request.id,
          fromStatus: request.status,
          toStatus: input.decision,
          actorId: ctx.user.id,
          visibleToClient: true,
        });
        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action:
            input.decision === "accepted"
              ? "QUOTE_ACCEPTED_CLIENT"
              : "QUOTE_REFUSED_CLIENT",
          entity: "quote",
          entityId: quote.id,
          before: quote,
          after: updatedQuote,
        });

        return { quote: updatedQuote, request: updatedRequest };
      }),
  }),

  addresses: router({
    list: clientProcedure.query(async ({ ctx }) => {
      return ctx.db
        .select()
        .from(addresses)
        .where(
          and(
            eq(addresses.tenantId, ctx.tenant.id),
            eq(addresses.clientId, ctx.clientId),
          ),
        )
        .orderBy(addresses.createdAt);
    }),

    upsert: clientPermissionProcedure("requests.create")
      .input(clientAddressUpsertSchema)
      .mutation(async ({ ctx, input }) => {
        if (input.zoneId) {
          const [zone] = await ctx.db
            .select({ id: serviceZones.id })
            .from(serviceZones)
            .where(
              and(
                eq(serviceZones.id, input.zoneId),
                eq(serviceZones.tenantId, ctx.tenant.id),
                eq(serviceZones.active, true),
              ),
            )
            .limit(1);
          if (!zone) badRequest("Zone invalide");
        }

        if (input.id) {
          const [before] = await ctx.db
            .select()
            .from(addresses)
            .where(
              and(
                eq(addresses.id, input.id),
                eq(addresses.tenantId, ctx.tenant.id),
                eq(addresses.clientId, ctx.clientId),
              ),
            )
            .limit(1);
          if (!before) notFound("Adresse introuvable");

          const [updated] = await ctx.db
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
            .where(eq(addresses.id, before.id))
            .returning();
          return updated;
        }

        const [created] = await ctx.db
          .insert(addresses)
          .values({
            tenantId: ctx.tenant.id,
            clientId: ctx.clientId,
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
        return created;
      }),
  }),

  payments: router({
    declare: clientPermissionProcedure("payments.declare")
      .input(paymentDeclareSchema)
      .mutation(async ({ ctx, input }) => {
        const [request] = await ctx.db
          .select()
          .from(requests)
          .where(
            and(
              eq(requests.id, input.requestId),
              eq(requests.tenantId, ctx.tenant.id),
              eq(requests.clientId, ctx.clientId),
            ),
          )
          .for("update")
          .limit(1);
        if (!request) notFound("Demande introuvable");
        if (!PAYABLE.includes(request.status as RequestStatus)) {
          badRequest("Le paiement ne peut pas être déclaré dans ce statut");
        }

        const [existing] = await ctx.db
          .select({ id: payments.id, status: payments.status })
          .from(payments)
          .where(
            and(
              eq(payments.tenantId, ctx.tenant.id),
              eq(payments.requestId, request.id),
              inArray(payments.status, ["pending", "declared", "reconciled"]),
            ),
          )
          .limit(1);
        if (existing) {
          badRequest("Un paiement est déjà déclaré ou en cours de traitement");
        }

        const [payment] = await ctx.db
          .insert(payments)
          .values({
            tenantId: ctx.tenant.id,
            requestId: request.id,
            amountXaf: input.amountXaf,
            method: input.method,
            status: "declared",
            reference: input.reference ?? null,
            proofUrl: input.proofUrl ?? null,
            declaredBy: ctx.user.id,
            declaredAt: new Date(),
          })
          .returning();
        if (!payment) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action: "PAYMENT_DECLARED_CLIENT",
          entity: "payment",
          entityId: payment.id,
          after: payment,
        });

        return payment;
      }),
  }),

  complaints: router({
    listMine: clientPermissionProcedure("complaints.write").query(async ({ ctx }) => {
      return ctx.db
        .select()
        .from(complaints)
        .where(
          and(
            eq(complaints.tenantId, ctx.tenant.id),
            eq(complaints.clientId, ctx.clientId),
          ),
        )
        .orderBy(desc(complaints.createdAt));
    }),

    create: clientPermissionProcedure("complaints.write")
      .input(clientComplaintCreateSchema)
      .mutation(async ({ ctx, input }) => {
        if (input.requestId) {
          const [request] = await ctx.db
            .select({ id: requests.id })
            .from(requests)
            .where(
              and(
                eq(requests.id, input.requestId),
                eq(requests.tenantId, ctx.tenant.id),
                eq(requests.clientId, ctx.clientId),
              ),
            )
            .limit(1);
          if (!request) badRequest("Demande invalide");
        }

        const [created] = await ctx.db
          .insert(complaints)
          .values({
            tenantId: ctx.tenant.id,
            clientId: ctx.clientId,
            requestId: input.requestId ?? null,
            subject: input.subject,
            description: input.description,
            status: "open",
            createdBy: ctx.user.id,
          })
          .returning();
        if (!created) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action: "COMPLAINT_CREATED_CLIENT",
          entity: "complaint",
          entityId: created.id,
          after: created,
        });

        return { id: created.id, status: created.status };
      }),
  }),
});
