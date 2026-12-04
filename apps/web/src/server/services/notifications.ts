import { eq } from "drizzle-orm";
import {
  clientUsers,
  notifications,
  type Database,
  type Transaction,
} from "@wasteconnect/db";

export type ClientNotificationType =
  | "mission_accepted"
  | "reception_recorded"
  | "payment_reconciled"
  | "complaint_status";

export interface ClientNotificationInput {
  tenantId: string;
  clientId: string;
  type: ClientNotificationType;
  title: string;
  body?: string;
  eventKey: string;
}

/**
 * Notifie tous les utilisateurs du portail d'un client.
 * Une erreur de notification ne doit pas annuler l'action métier déjà commitée.
 */
export async function notifyClientPortal(
  db: Database | Transaction,
  input: ClientNotificationInput,
): Promise<number> {
  try {
    const recipients = await db
      .select({ userId: clientUsers.userId })
      .from(clientUsers)
      .where(eq(clientUsers.clientId, input.clientId));
    if (recipients.length === 0) return 0;
    await db
      .insert(notifications)
      .values(
        recipients.map((recipient) => ({
          tenantId: input.tenantId,
          userId: recipient.userId,
          type: input.type,
          title: input.title.slice(0, 200),
          body: input.body ?? null,
          eventKey: input.eventKey,
        })),
      )
      .onConflictDoNothing();
    return recipients.length;
  } catch (error) {
    console.error("Notification client non créée", {
      tenantId: input.tenantId,
      clientId: input.clientId,
      type: input.type,
      error: error instanceof Error ? error.message : String(error),
    });
    return 0;
  }
}
