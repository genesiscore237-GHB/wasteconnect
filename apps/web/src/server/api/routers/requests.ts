import { and, desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  idSchema,
  quoteCreateSchema,
  quoteDecisionSchema,
  requestCreateSchema,
  requestTransitionSchema,
  type RequestStatus,
} from "@wasteconnect/contracts";
import {
  addresses,
  clients,
  quotes,
  requestCategories,
  requests,
  requestStatusHistory,
  wasteCategories,
} from "@wasteconnect/db";
import { canTransitionRequest } from "@wasteconnect/domain";
import { permissionProcedure, router } from "../trpc";
import { writeAudit } from "../../audit";
import { createRequest } from "../../services/requests";

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

export const requestsRouter = router({
  list: permissionProcedure("requests.read.all").query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        request: requests,
        clientName: clients.name,
        clientType: clients.type,
      })
      .from(requests)
      .innerJoin(clients, eq(requests.clientId, clients.id))
      .where(eq(requests.tenantId, ctx.tenant.id))
      .orderBy(desc(requests.createdAt));

    return rows.map((row) => ({
      ...row.request,
      clientName: row.clientName,
      clientType: row.clientType,
    }));
  }),

  byId: permissionProcedure("requests.read.all")
    .input(idSchema)
    .query(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .select({ request: requests, client: clients })
        .from(requests)
        .innerJoin(clients, eq(requests.clientId, clients.id))
        .where(and(eq(requests.id, input), eq(requests.tenantId, ctx.tenant.id)))
        .limit(1);
      if (!row) notFound("Demande introuvable");

      const [address] = row.request.addressId
        ? await ctx.db
            .select()
            .from(addresses)
            .where(eq(addresses.id, row.request.addressId))
            .limit(1)
        : [null];

      const categories = await ctx.db
        .select({ category: wasteCategories })
        .from(requestCategories)
        .innerJoin(wasteCategories, eq(requestCategories.categoryId, wasteCategories.id))
        .where(eq(requestCategories.requestId, row.request.id));

      const [quote] = await ctx.db
        .select()
        .from(quotes)
        .where(
          and(eq(quotes.requestId, row.request.id), eq(quotes.tenantId, ctx.tenant.id)),
        )
        .orderBy(desc(quotes.createdAt))
        .limit(1);

      return {
        ...row.request,
        client: row.client,
        address: address ?? null,
        categories: categories.map((entry) => entry.category),
        quote: quote ?? null,
      };
    }),

  create: permissionProcedure("requests.create.assisted")
    .input(requestCreateSchema)
    .mutation(async ({ ctx, input }) => {
      const { clientId, ...rest } = input;
      return createRequest({
        db: ctx.db,
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        clientId,
        input: rest,
      });
    }),

  transition: permissionProcedure("requests.qualify")
    .input(requestTransitionSchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(requests)
        .where(and(eq(requests.id, input.id), eq(requests.tenantId, ctx.tenant.id)))
        .limit(1);
      if (!before) notFound("Demande introuvable");

      const from = before.status as RequestStatus;
      if (!canTransitionRequest(from, input.to)) {
        badRequest(`Transition refusée : ${from} → ${input.to}`);
      }

      const [row] = await ctx.db
        .update(requests)
        .set({ status: input.to, updatedAt: new Date() })
        .where(and(eq(requests.id, input.id), eq(requests.tenantId, ctx.tenant.id)))
        .returning();
      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await ctx.db.insert(requestStatusHistory).values({
        tenantId: ctx.tenant.id,
        requestId: row.id,
        fromStatus: before.status,
        toStatus: input.to,
        actorId: ctx.user.id,
        visibleToClient: true,
      });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "REQUEST_STATUS_CHANGED",
        entity: "request",
        entityId: row.id,
        before,
        after: row,
      });

      return row;
    }),

  createQuote: permissionProcedure("quotes.write")
    .input(quoteCreateSchema)
    .mutation(async ({ ctx, input }) => {
      const [request] = await ctx.db
        .select()
        .from(requests)
        .where(and(eq(requests.id, input.requestId), eq(requests.tenantId, ctx.tenant.id)))
        .limit(1);
      if (!request) notFound("Demande introuvable");

      if (!["qualification", "waiting_quote"].includes(request.status)) {
        badRequest(`Devis impossible dans le statut ${request.status}`);
      }

      const [quote] = await ctx.db
        .insert(quotes)
        .values({
          tenantId: ctx.tenant.id,
          requestId: request.id,
          amountXaf: input.amountXaf,
          validUntil: input.validUntil,
          conditions: input.conditions ?? null,
          status: "draft",
        })
        .returning();
      if (!quote) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      if (request.status !== "waiting_quote") {
        const [updated] = await ctx.db
          .update(requests)
          .set({ status: "waiting_quote", updatedAt: new Date() })
          .where(eq(requests.id, request.id))
          .returning();
        if (!updated) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        await ctx.db.insert(requestStatusHistory).values({
          tenantId: ctx.tenant.id,
          requestId: request.id,
          fromStatus: request.status,
          toStatus: "waiting_quote",
          actorId: ctx.user.id,
          visibleToClient: true,
        });

        await writeAudit(ctx.db, {
          tenantId: ctx.tenant.id,
          actorId: ctx.user.id,
          action: "REQUEST_STATUS_CHANGED",
          entity: "request",
          entityId: request.id,
          before: request,
          after: updated,
        });
      }

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "QUOTE_CREATED",
        entity: "quote",
        entityId: quote.id,
        after: quote,
      });

      return quote;
    }),

  sendQuote: permissionProcedure("quotes.write")
    .input(idSchema)
    .mutation(async ({ ctx, input }) => {
      const [quote] = await ctx.db
        .select()
        .from(quotes)
        .where(and(eq(quotes.id, input), eq(quotes.tenantId, ctx.tenant.id)))
        .limit(1);
      if (!quote) notFound("Devis introuvable");
      if (quote.status !== "draft") badRequest("Devis déjà envoyé");

      const [request] = await ctx.db
        .select()
        .from(requests)
        .where(and(eq(requests.id, quote.requestId), eq(requests.tenantId, ctx.tenant.id)))
        .limit(1);
      if (!request) notFound("Demande introuvable");
      if (!canTransitionRequest(request.status as RequestStatus, "quote_sent")) {
        badRequest(`Envoi du devis impossible dans le statut ${request.status}`);
      }

      const [sentQuote] = await ctx.db
        .update(quotes)
        .set({ status: "sent" })
        .where(eq(quotes.id, quote.id))
        .returning();

      const [updatedRequest] = await ctx.db
        .update(requests)
        .set({ status: "quote_sent", updatedAt: new Date() })
        .where(eq(requests.id, request.id))
        .returning();

      if (!sentQuote || !updatedRequest) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      }

      await ctx.db.insert(requestStatusHistory).values({
        tenantId: ctx.tenant.id,
        requestId: request.id,
        fromStatus: request.status,
        toStatus: "quote_sent",
        actorId: ctx.user.id,
        visibleToClient: true,
      });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "QUOTE_SENT",
        entity: "quote",
        entityId: quote.id,
        before: quote,
        after: sentQuote,
      });
      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "REQUEST_STATUS_CHANGED",
        entity: "request",
        entityId: request.id,
        before: request,
        after: updatedRequest,
      });

      return { quote: sentQuote, request: updatedRequest };
    }),

  respondQuote: permissionProcedure("quotes.write")
    .input(quoteDecisionSchema)
    .mutation(async ({ ctx, input }) => {
      const [quote] = await ctx.db
        .select()
        .from(quotes)
        .where(and(eq(quotes.id, input.quoteId), eq(quotes.tenantId, ctx.tenant.id)))
        .limit(1);
      if (!quote) notFound("Devis introuvable");
      if (quote.status !== "sent") badRequest("Le devis n'a pas été envoyé");

      const [request] = await ctx.db
        .select()
        .from(requests)
        .where(and(eq(requests.id, quote.requestId), eq(requests.tenantId, ctx.tenant.id)))
        .limit(1);
      if (!request) notFound("Demande introuvable");
      if (!canTransitionRequest(request.status as RequestStatus, input.decision)) {
        badRequest(`Réponse impossible dans le statut ${request.status}`);
      }

      const [updatedQuote] = await ctx.db
        .update(quotes)
        .set({ status: input.decision })
        .where(eq(quotes.id, quote.id))
        .returning();

      const [updatedRequest] = await ctx.db
        .update(requests)
        .set({ status: input.decision, updatedAt: new Date() })
        .where(eq(requests.id, request.id))
        .returning();

      if (!updatedQuote || !updatedRequest) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      }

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
          input.decision === "accepted" ? "QUOTE_ACCEPTED" : "QUOTE_REFUSED",
        entity: "quote",
        entityId: quote.id,
        before: quote,
        after: updatedQuote,
      });
      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "REQUEST_STATUS_CHANGED",
        entity: "request",
        entityId: request.id,
        before: request,
        after: updatedRequest,
      });

      return { quote: updatedQuote, request: updatedRequest };
    }),
});
