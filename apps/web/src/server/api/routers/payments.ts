import { and, desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { idSchema } from "@wasteconnect/contracts";
import { clients, payments, requests } from "@wasteconnect/db";
import { permissionProcedure, router } from "../trpc";
import { writeAudit } from "../../audit";
import { notifyClientPortal } from "../../services/notifications";

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

export const paymentsRouter = router({
  list: permissionProcedure("payments.read").query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        payment: payments,
        reference: requests.reference,
        requestStatus: requests.status,
        clientName: clients.name,
      })
      .from(payments)
      .innerJoin(requests, eq(payments.requestId, requests.id))
      .innerJoin(clients, eq(requests.clientId, clients.id))
      .where(eq(payments.tenantId, ctx.tenant.id))
      .orderBy(desc(payments.declaredAt), desc(payments.createdAt));
    return rows.map((row) => ({
      ...row.payment,
      reference: row.reference,
      requestStatus: row.requestStatus,
      clientName: row.clientName,
    }));
  }),

  reconcile: permissionProcedure("payments.reconcile")
    .input(idSchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(payments)
        .where(
          and(
            eq(payments.id, input),
            eq(payments.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!before) notFound("Paiement introuvable");
      if (!["pending", "declared"].includes(before.status)) {
        badRequest("Ce paiement n’est pas rapprochable dans son état actuel");
      }

      const [row] = await ctx.db
        .update(payments)
        .set({
          status: "reconciled",
          reconciledBy: ctx.user.id,
          reconciledAt: new Date(),
        })
        .where(
          and(
            eq(payments.id, before.id),
            eq(payments.tenantId, ctx.tenant.id),
          ),
        )
        .returning();
      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "PAYMENT_RECONCILED",
        entity: "payment",
        entityId: row.id,
        before,
        after: row,
      });

      const [request] = await ctx.db
        .select({
          clientId: requests.clientId,
          reference: requests.reference,
        })
        .from(requests)
        .where(eq(requests.id, before.requestId))
        .limit(1);
      if (request) {
        await notifyClientPortal(ctx.db, {
          tenantId: ctx.tenant.id,
          clientId: request.clientId,
          type: "payment_reconciled",
          title: "Paiement confirmé",
          body: `Le paiement de la demande ${request.reference} a été rapproché.`,
          eventKey: `payment_reconciled:${row.id}`,
        });
      }
      return row;
    }),
});
