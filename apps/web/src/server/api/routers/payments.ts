import { and, desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  idSchema,
  paymentPartialSchema,
  paymentRejectSchema,
} from "@wasteconnect/contracts";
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

  byId: permissionProcedure("payments.read")
    .input(idSchema)
    .query(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .select({
          payment: payments,
          reference: requests.reference,
          requestStatus: requests.status,
          clientName: clients.name,
        })
        .from(payments)
        .innerJoin(requests, eq(payments.requestId, requests.id))
        .innerJoin(clients, eq(requests.clientId, clients.id))
        .where(
          and(
            eq(payments.id, input),
            eq(payments.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!row) notFound("Paiement introuvable");
      return {
        ...row.payment,
        reference: row.reference,
        requestStatus: row.requestStatus,
        clientName: row.clientName,
      };
    }),

  exportCsv: permissionProcedure("payments.read").mutation(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        payment: payments,
        reference: requests.reference,
        clientName: clients.name,
      })
      .from(payments)
      .innerJoin(requests, eq(payments.requestId, requests.id))
      .innerJoin(clients, eq(requests.clientId, clients.id))
      .where(eq(payments.tenantId, ctx.tenant.id))
      .orderBy(desc(payments.declaredAt), desc(payments.createdAt));

    const escape = (value: unknown) => {
      const text = value == null ? "" : String(value);
      return `"${text.replaceAll('"', '""')}"`;
    };
    const header = [
      "demande",
      "client",
      "montant_declare_xaf",
      "montant_confirme_xaf",
      "mode",
      "statut",
      "reference_paiement",
      "declare_le",
      "decide_le",
      "motif",
    ];
    const lines = rows.map((row) =>
      [
        row.reference,
        row.clientName,
        row.payment.amountXaf,
        row.payment.confirmedAmountXaf,
        row.payment.method,
        row.payment.status,
        row.payment.reference,
        row.payment.declaredAt?.toISOString(),
        row.payment.reconciledAt?.toISOString(),
        row.payment.statusReason,
      ]
        .map(escape)
        .join(";"),
    );
    const csv = `\uFEFF${header.join(";")}\n${lines.join("\n")}\n`;

    await writeAudit(ctx.db, {
      tenantId: ctx.tenant.id,
      actorId: ctx.user.id,
      action: "PAYMENTS_EXPORTED",
      entity: "payment",
      after: { count: rows.length },
    });
    return { filename: `paiements-${new Date().toISOString().slice(0, 10)}.csv`, csv };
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
          confirmedAmountXaf: before.amountXaf,
          statusReason: null,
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

  reject: permissionProcedure("payments.reconcile")
    .input(paymentRejectSchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(payments)
        .where(
          and(
            eq(payments.id, input.id),
            eq(payments.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!before) notFound("Paiement introuvable");
      if (!["pending", "declared"].includes(before.status)) {
        badRequest("Ce paiement n’est pas rejetable dans son état actuel");
      }

      const [row] = await ctx.db
        .update(payments)
        .set({
          status: "failed",
          statusReason: input.reason,
          confirmedAmountXaf: null,
          reconciledBy: ctx.user.id,
          reconciledAt: new Date(),
        })
        .where(eq(payments.id, before.id))
        .returning();
      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "PAYMENT_REJECTED",
        entity: "payment",
        entityId: row.id,
        before,
        after: row,
      });
      return row;
    }),

  partial: permissionProcedure("payments.reconcile")
    .input(paymentPartialSchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(payments)
        .where(
          and(
            eq(payments.id, input.id),
            eq(payments.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!before) notFound("Paiement introuvable");
      if (!["pending", "declared"].includes(before.status)) {
        badRequest("Ce paiement n’est pas partiel dans son état actuel");
      }
      if (input.confirmedAmountXaf >= before.amountXaf) {
        badRequest("Le montant partiel doit être inférieur au montant déclaré");
      }

      const [row] = await ctx.db
        .update(payments)
        .set({
          status: "partial",
          confirmedAmountXaf: input.confirmedAmountXaf,
          statusReason: input.reason ?? null,
          reconciledBy: ctx.user.id,
          reconciledAt: new Date(),
        })
        .where(eq(payments.id, before.id))
        .returning();
      if (!row) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "PAYMENT_PARTIAL_CONFIRMED",
        entity: "payment",
        entityId: row.id,
        before,
        after: row,
      });
      return row;
    }),
});
