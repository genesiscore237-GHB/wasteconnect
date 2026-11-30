import type { Database, Transaction } from "@wasteconnect/db";
import { auditLogs } from "@wasteconnect/db";

export interface AuditEntry {
  tenantId: string;
  actorId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
  ip?: string | null;
  userAgent?: string | null;
}

/**
 * Journal d'audit en ajout seul. Toute mutation sensible doit passer par ici.
 * L'acteur vient toujours de la session validée, jamais du client.
 */
export async function writeAudit(
  db: Database | Transaction,
  entry: AuditEntry,
): Promise<void> {
  await db.insert(auditLogs).values({
    tenantId: entry.tenantId,
    actorId: entry.actorId ?? null,
    action: entry.action,
    entity: entry.entity,
    entityId: entry.entityId ?? null,
    before: entry.before ?? null,
    after: entry.after ?? null,
    ip: entry.ip ?? null,
    userAgent: entry.userAgent ?? null,
  });
}
