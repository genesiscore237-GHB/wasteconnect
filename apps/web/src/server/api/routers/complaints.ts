import { and, desc, eq, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { TRPCError } from "@trpc/server";
import {
  complaintAssignSchema,
  complaintCategorySchema,
  complaintNoteSchema,
  complaintPrioritySchema,
  complaintTransitionSchema,
  idSchema,
  type ComplaintStatus,
} from "@wasteconnect/contracts";
import {
  canTransitionComplaint,
  complaintRequiresReopenReason,
  complaintRequiresResolution,
} from "@wasteconnect/domain";
import { clients, complaints, requests, users } from "@wasteconnect/db";
import { permissionProcedure, router } from "../trpc";
import { writeAudit } from "../../audit";
import { notifyClientPortal } from "../../services/notifications";

const assignedUser = alias(users, "complaint_assigned_user");
const creatorUser = alias(users, "complaint_creator_user");

function notFound(message: string): never {
  throw new TRPCError({ code: "NOT_FOUND", message });
}

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

export const complaintsRouter = router({
  list: permissionProcedure("complaints.read").query(async ({ ctx }) => {
    const rows = await ctx.db
      .select({
        complaint: complaints,
        clientName: clients.name,
        reference: requests.reference,
        assignedName: assignedUser.name,
        createdByName: creatorUser.name,
      })
      .from(complaints)
      .leftJoin(clients, eq(complaints.clientId, clients.id))
      .leftJoin(requests, eq(complaints.requestId, requests.id))
      .leftJoin(assignedUser, eq(complaints.assignedTo, assignedUser.id))
      .leftJoin(creatorUser, eq(complaints.createdBy, creatorUser.id))
      .where(eq(complaints.tenantId, ctx.tenant.id))
      .orderBy(desc(complaints.createdAt));
    return rows.map((row) => ({
      ...row.complaint,
      clientName: row.clientName,
      reference: row.reference,
      assignedName: row.assignedName,
      createdByName: row.createdByName,
    }));
  }),

  byId: permissionProcedure("complaints.read")
    .input(idSchema)
    .query(async ({ ctx, input }) => {
      const [row] = await ctx.db
        .select({
          complaint: complaints,
          clientName: clients.name,
          reference: requests.reference,
          assignedName: assignedUser.name,
          createdByName: creatorUser.name,
        })
        .from(complaints)
        .leftJoin(clients, eq(complaints.clientId, clients.id))
        .leftJoin(requests, eq(complaints.requestId, requests.id))
        .leftJoin(assignedUser, eq(complaints.assignedTo, assignedUser.id))
        .leftJoin(creatorUser, eq(complaints.createdBy, creatorUser.id))
        .where(
          and(
            eq(complaints.id, input),
            eq(complaints.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!row) notFound("Réclamation introuvable");
      return {
        ...row.complaint,
        clientName: row.clientName,
        reference: row.reference,
        assignedName: row.assignedName,
        createdByName: row.createdByName,
      };
    }),

  assign: permissionProcedure("complaints.write")
    .input(complaintAssignSchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(complaints)
        .where(
          and(
            eq(complaints.id, input.id),
            eq(complaints.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!before) notFound("Réclamation introuvable");

      const [assignee] = await ctx.db
        .select({ id: users.id, name: users.name })
        .from(users)
        .where(
          and(
            eq(users.id, input.assignedTo),
            eq(users.tenantId, ctx.tenant.id),
            eq(users.active, true),
          ),
        )
        .limit(1);
      if (!assignee) badRequest("Agent affecté invalide ou inactif");

      const nextStatus =
        before.status === "open" || before.status === "qualification"
          ? "assigned"
          : before.status;
      const [updated] = await ctx.db
        .update(complaints)
        .set({
          assignedTo: assignee.id,
          status: nextStatus,
          updatedAt: new Date(),
        })
        .where(eq(complaints.id, before.id))
        .returning();
      if (!updated) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "COMPLAINT_ASSIGNED",
        entity: "complaint",
        entityId: updated.id,
        before,
        after: { ...updated, assignedName: assignee.name },
      });
      return updated;
    }),

  setPriority: permissionProcedure("complaints.write")
    .input(complaintPrioritySchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(complaints)
        .where(
          and(
            eq(complaints.id, input.id),
            eq(complaints.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!before) notFound("Réclamation introuvable");

      const [updated] = await ctx.db
        .update(complaints)
        .set({ priority: input.priority, updatedAt: new Date() })
        .where(eq(complaints.id, before.id))
        .returning();
      if (!updated) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "COMPLAINT_PRIORITY_CHANGED",
        entity: "complaint",
        entityId: updated.id,
        before,
        after: updated,
      });
      return updated;
    }),

  setCategory: permissionProcedure("complaints.write")
    .input(complaintCategorySchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(complaints)
        .where(
          and(
            eq(complaints.id, input.id),
            eq(complaints.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!before) notFound("Réclamation introuvable");

      const [updated] = await ctx.db
        .update(complaints)
        .set({ category: input.category, updatedAt: new Date() })
        .where(eq(complaints.id, before.id))
        .returning();
      if (!updated) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "COMPLAINT_CATEGORY_CHANGED",
        entity: "complaint",
        entityId: updated.id,
        before,
        after: updated,
      });
      return updated;
    }),

  addNote: permissionProcedure("complaints.write")
    .input(complaintNoteSchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(complaints)
        .where(
          and(
            eq(complaints.id, input.id),
            eq(complaints.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!before) notFound("Réclamation introuvable");

      const note = {
        authorId: ctx.user.id,
        authorName: ctx.user.name,
        body: input.body,
        createdAt: new Date().toISOString(),
      };
      const [updated] = await ctx.db
        .update(complaints)
        .set({
          notes: sql`${complaints.notes} || ${JSON.stringify([note])}::jsonb`,
          updatedAt: new Date(),
        })
        .where(eq(complaints.id, before.id))
        .returning();
      if (!updated) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "COMPLAINT_NOTE_ADDED",
        entity: "complaint",
        entityId: updated.id,
        before,
        after: updated,
      });
      return { id: updated.id, note };
    }),

  transition: permissionProcedure("complaints.write")
    .input(complaintTransitionSchema)
    .mutation(async ({ ctx, input }) => {
      const [before] = await ctx.db
        .select()
        .from(complaints)
        .where(
          and(
            eq(complaints.id, input.id),
            eq(complaints.tenantId, ctx.tenant.id),
          ),
        )
        .limit(1);
      if (!before) notFound("Réclamation introuvable");

      const from = before.status as ComplaintStatus;
      const to = input.to as ComplaintStatus;
      if (!canTransitionComplaint(from, to)) {
        badRequest("Transition de réclamation non autorisée");
      }
      if (
        complaintRequiresResolution(to) &&
        !input.resolution?.trim() &&
        !before.resolution?.trim()
      ) {
        badRequest("Une résolution est requise pour résoudre ou clôturer");
      }
      if (
        complaintRequiresReopenReason(from, to) &&
        !input.reason?.trim()
      ) {
        badRequest("Un motif est requis pour réouvrir");
      }

      const resolution =
        input.resolution?.trim() || before.resolution || null;
      const [updated] = await ctx.db
        .update(complaints)
        .set({
          status: to,
          resolution,
          resolvedAt: complaintRequiresResolution(to)
            ? (before.resolvedAt ?? new Date())
            : to === "open"
              ? null
              : before.resolvedAt,
          updatedAt: new Date(),
        })
        .where(eq(complaints.id, before.id))
        .returning();
      if (!updated) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

      await writeAudit(ctx.db, {
        tenantId: ctx.tenant.id,
        actorId: ctx.user.id,
        action: "COMPLAINT_STATUS_CHANGED",
        entity: "complaint",
        entityId: updated.id,
        before,
        after: updated,
      });

      if (before.clientId) {
        await notifyClientPortal(ctx.db, {
          tenantId: ctx.tenant.id,
          clientId: before.clientId,
          type: "complaint_status",
          title: "Réclamation mise à jour",
          body: `Votre réclamation « ${before.subject} » est maintenant au statut « ${updated.status} ».`,
          eventKey: `complaint_status:${updated.id}:${updated.status}:${updated.updatedAt.toISOString()}`,
        });
      }
      return updated;
    }),
});
