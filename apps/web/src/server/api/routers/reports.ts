import { and, count, eq, gte, sum } from "drizzle-orm";
import { z } from "zod";
import {
  complaints,
  missions,
  payments,
  receptions,
  requests,
} from "@wasteconnect/db";
import { permissionProcedure, router } from "../trpc";

const periodSchema = z.object({
  days: z.union([z.literal(0), z.literal(7), z.literal(30), z.literal(90)]),
});

function sinceDate(days: number): Date | null {
  return days === 0 ? null : new Date(Date.now() - days * 86_400_000);
}

export const reportsRouter = router({
  overview: permissionProcedure("reports.read")
    .input(periodSchema)
    .query(async ({ ctx, input }) => {
      const since = sinceDate(input.days);
      const requestWhere = and(
        eq(requests.tenantId, ctx.tenant.id),
        since ? gte(requests.createdAt, since) : undefined,
      );
      const missionWhere = and(
        eq(missions.tenantId, ctx.tenant.id),
        since ? gte(missions.createdAt, since) : undefined,
      );
      const paymentWhere = and(
        eq(payments.tenantId, ctx.tenant.id),
        since ? gte(payments.createdAt, since) : undefined,
      );
      const complaintWhere = and(
        eq(complaints.tenantId, ctx.tenant.id),
        since ? gte(complaints.createdAt, since) : undefined,
      );
      const receptionWhere = and(
        eq(receptions.tenantId, ctx.tenant.id),
        since ? gte(receptions.createdAt, since) : undefined,
      );

      const [requestRows, missionRows, paymentRows, paymentTotals, complaintRows, receptionRows, quantityRows] =
        await Promise.all([
          ctx.db
            .select({ status: requests.status, value: count() })
            .from(requests)
            .where(requestWhere)
            .groupBy(requests.status),
          ctx.db
            .select({ status: missions.status, value: count() })
            .from(missions)
            .where(missionWhere)
            .groupBy(missions.status),
          ctx.db
            .select({ status: payments.status, value: count() })
            .from(payments)
            .where(paymentWhere)
            .groupBy(payments.status),
          ctx.db
            .select({
              declared: sum(payments.amountXaf),
              confirmed: sum(payments.confirmedAmountXaf),
            })
            .from(payments)
            .where(paymentWhere),
          ctx.db
            .select({ status: complaints.status, value: count() })
            .from(complaints)
            .where(complaintWhere)
            .groupBy(complaints.status),
          ctx.db
            .select({ status: receptions.status, value: count() })
            .from(receptions)
            .where(receptionWhere)
            .groupBy(receptions.status),
          ctx.db
            .select({
              unit: receptions.quantityUnit,
              value: count(),
              quantity: sum(receptions.quantity),
            })
            .from(receptions)
            .where(receptionWhere)
            .groupBy(receptions.quantityUnit),
        ]);

      const byStatus = (
        rows: Array<{ status: string; value: number | string }>,
      ) =>
        rows.reduce<Record<string, number>>((acc, row) => {
          acc[row.status] = Number(row.value);
          return acc;
        }, {});

      const complaintsByStatus = byStatus(complaintRows);
      const complaintsTotal = Object.values(complaintsByStatus).reduce(
        (total, value) => total + value,
        0,
      );
      const complaintsOpen =
        complaintsTotal -
        (complaintsByStatus.resolved ?? 0) -
        (complaintsByStatus.closed ?? 0);

      return {
        generatedAt: new Date().toISOString(),
        periodDays: input.days,
        definitions: {
          source: "Données opérationnelles WasteConnect du tenant courant.",
          limits:
            "Compteurs descriptifs, pas des taux de performance. Les quantités sont séparées par unité et ne sont jamais additionnées entre unités.",
        },
        requests: {
          total: Object.values(byStatus(requestRows)).reduce(
            (total, value) => total + value,
            0,
          ),
          byStatus: byStatus(requestRows),
        },
        missions: {
          total: Object.values(byStatus(missionRows)).reduce(
            (total, value) => total + value,
            0,
          ),
          byStatus: byStatus(missionRows),
        },
        payments: {
          total: Object.values(byStatus(paymentRows)).reduce(
            (total, value) => total + value,
            0,
          ),
          byStatus: byStatus(paymentRows),
          declaredAmountXaf: Number(paymentTotals[0]?.declared ?? 0),
          confirmedAmountXaf: Number(paymentTotals[0]?.confirmed ?? 0),
        },
        complaints: {
          total: complaintsTotal,
          open: complaintsOpen,
          byStatus: complaintsByStatus,
        },
        receptions: {
          total: Object.values(byStatus(receptionRows)).reduce(
            (total, value) => total + value,
            0,
          ),
          byStatus: byStatus(receptionRows),
          quantities: quantityRows
            .filter((row) => row.unit)
            .map((row) => ({
              unit: row.unit,
              count: Number(row.value),
              quantity: Number(row.quantity ?? 0),
            })),
        },
      };
    }),
});
