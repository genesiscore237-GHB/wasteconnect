import { TRPCError } from "@trpc/server";
import { and, eq, inArray, sql } from "drizzle-orm";
import type { RequestCreateInput } from "@wasteconnect/contracts";
import {
  addresses,
  clients,
  documentCounters,
  requestCategories,
  requests,
  requestStatusHistory,
  serviceZones,
  wasteCategories,
  type Database,
  type Transaction,
} from "@wasteconnect/db";
import { writeAudit } from "../audit";

function badRequest(message: string): never {
  throw new TRPCError({ code: "BAD_REQUEST", message });
}

async function nextReference(
  db: Database | Transaction,
  tenantId: string,
  series: string,
): Promise<string> {
  const year = new Date().getFullYear();
  const [counter] = await db
    .insert(documentCounters)
    .values({ tenantId, series, year, lastNumber: 1 })
    .onConflictDoUpdate({
      target: [
        documentCounters.tenantId,
        documentCounters.series,
        documentCounters.year,
      ],
      set: { lastNumber: sql`${documentCounters.lastNumber} + 1` },
    })
    .returning({ lastNumber: documentCounters.lastNumber });

  if (!counter) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
  return `${series}-${year}-${String(counter.lastNumber).padStart(4, "0")}`;
}

/**
 * Création d’une demande, partagée entre le back-office et l’espace client.
 * Le clientId est toujours fourni par un appelant serveur autorisé, jamais
 * directement par le client.
 */
export async function createRequest({
  db,
  tenantId,
  actorId,
  clientId,
  addressId,
  input,
}: {
  db: Database | Transaction;
  tenantId: string;
  actorId: string;
  clientId: string;
  addressId?: string;
  input: Omit<RequestCreateInput, "clientId">;
}): Promise<{ id: string; reference: string }> {
  const [client] = await db
    .select({
      id: clients.id,
      active: clients.active,
      name: clients.name,
      phone: clients.phone,
      email: clients.email,
    })
    .from(clients)
    .where(and(eq(clients.id, clientId), eq(clients.tenantId, tenantId)))
    .limit(1);
  if (!client) badRequest("Client invalide pour ce tenant");
  if (!client.active) badRequest("Client inactif");

  const categoryRows = await db
    .select({ id: wasteCategories.id })
    .from(wasteCategories)
    .where(
      and(
        eq(wasteCategories.tenantId, tenantId),
        eq(wasteCategories.active, true),
        inArray(wasteCategories.id, input.categories),
      ),
    );
  if (categoryRows.length !== input.categories.length) {
    badRequest("Une ou plusieurs catégories sont invalides ou inactives");
  }

  let zoneName: string | null = null;
  if (input.address.zoneId) {
    const [zone] = await db
      .select({ id: serviceZones.id, name: serviceZones.name })
      .from(serviceZones)
      .where(
        and(
          eq(serviceZones.tenantId, tenantId),
          eq(serviceZones.id, input.address.zoneId),
          eq(serviceZones.active, true),
        ),
      )
      .limit(1);
    if (!zone) badRequest("Zone de service invalide");
    zoneName = zone.name;
  }

  let address: typeof addresses.$inferSelect | undefined;
  if (addressId) {
    [address] = await db
      .select()
      .from(addresses)
      .where(
        and(
          eq(addresses.id, addressId),
          eq(addresses.tenantId, tenantId),
          eq(addresses.clientId, client.id),
        ),
      )
      .limit(1);
    if (!address) badRequest("Adresse invalide pour ce client");

    if (address.zoneId) {
      const [zone] = await db
        .select({ name: serviceZones.name })
        .from(serviceZones)
        .where(
          and(
            eq(serviceZones.tenantId, tenantId),
            eq(serviceZones.id, address.zoneId),
            eq(serviceZones.active, true),
          ),
        )
        .limit(1);
      if (!zone) badRequest("Zone de service invalide");
      zoneName = zone.name;
    } else {
      zoneName = null;
    }
  } else {
    [address] = await db
      .insert(addresses)
      .values({
        tenantId,
        clientId: client.id,
        zoneId: input.address.zoneId ?? null,
        city: input.address.city,
        district: input.address.district,
        description: input.address.description,
        landmark: input.address.landmark ?? null,
        accessInstructions: input.address.accessInstructions ?? null,
        siteContactName: input.address.siteContactName ?? null,
        siteContactPhone: input.address.siteContactPhone ?? null,
        latitude: input.address.latitude?.toString() ?? null,
        longitude: input.address.longitude?.toString() ?? null,
      })
      .returning();
  }
  if (!address) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

  const addressSnapshot = {
    zoneId: address.zoneId,
    zoneName,
    city: address.city,
    district: address.district,
    description: address.description,
    landmark: address.landmark,
    accessInstructions: address.accessInstructions,
    siteContactName: address.siteContactName,
    siteContactPhone: address.siteContactPhone,
  };

  const reference = await nextReference(db, tenantId, "DEM");

  const [request] = await db
    .insert(requests)
    .values({
      tenantId,
      clientId: client.id,
      reference,
      status: "submitted",
      estimatedQuantity: input.estimatedQuantity.value.toString(),
      quantityUnit: input.estimatedQuantity.unit,
      addressId: address.id,
      clientNameSnapshot: client.name,
      clientPhoneSnapshot: client.phone,
      clientEmailSnapshot: client.email,
      addressSnapshot,
      slotDate: input.slotDate,
      slotWindow: input.slotWindow,
      comment: input.comment ?? null,
    })
    .returning();
  if (!request) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

  await db.insert(requestCategories).values(
    input.categories.map((categoryId) => ({
      requestId: request.id,
      categoryId,
    })),
  );

  await db.insert(requestStatusHistory).values({
    tenantId,
    requestId: request.id,
    fromStatus: null,
    toStatus: "submitted",
    actorId,
    visibleToClient: true,
  });

  await writeAudit(db, {
    tenantId,
    actorId,
    action: "REQUEST_CREATED",
    entity: "request",
    entityId: request.id,
    after: { request, address },
  });

  return { id: request.id, reference: request.reference };
}
