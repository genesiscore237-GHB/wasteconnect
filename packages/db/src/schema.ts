import { sql } from "drizzle-orm";
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * Schéma PostgreSQL — WasteConnect.
 * Règles :
 * - `tenant_id` sur toutes les tables métier (ADR-004) ;
 * - UUID partout ;
 * - montants XAF entiers (`integer`) ;
 * - quantités en `numeric(12,3)` avec unité séparée ;
 * - aucune suppression physique métier : colonnes d'archivage / statuts ;
 * - audit et historiques en ajout seul (triggers SQL, voir sql/rls.sql).
 */

/* ------------------------------------------------------------------ */
/* Socle tenant, identité et sécurité                                  */
/* ------------------------------------------------------------------ */

export const tenants = pgTable("tenants", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: varchar("code", { length: 40 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  vertical: varchar("vertical", { length: 40 }).notNull().default("dechets"),
  status: varchar("status", { length: 24 }).notNull().default("trial"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "restrict" }),
    email: varchar("email", { length: 254 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    role: varchar("role", { length: 40 }).notNull().default("client"),
    active: boolean("active").notNull().default(true),
    tokenVersion: integer("token_version").notNull().default(0),
    totpSecret: text("totp_secret"),
    totpEnabled: boolean("totp_enabled").notNull().default(false),
    failedAttempts: integer("failed_attempts").notNull().default(0),
    lockedUntil: timestamp("locked_until", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("users_tenant_email_uq").on(t.tenantId, t.email),
    index("users_tenant_role_idx").on(t.tenantId, t.role),
  ],
);

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    ip: varchar("ip", { length: 64 }),
    userAgent: text("user_agent"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("sessions_user_idx").on(t.userId),
    uniqueIndex("sessions_one_active_per_user")
      .on(t.userId)
      .where(sql`${t.revokedAt} IS NULL`),
  ],
);

export const roles = pgTable(
  "roles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 40 }).notNull(),
    name: varchar("name", { length: 80 }).notNull(),
    isSystem: boolean("is_system").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("roles_tenant_code_uq").on(t.tenantId, t.code)],
);

export const permissions = pgTable("permissions", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: varchar("code", { length: 80 }).notNull().unique(),
  label: varchar("label", { length: 160 }).notNull(),
});

export const rolePermissions = pgTable(
  "role_permissions",
  {
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permissionId: uuid("permission_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permissionId] })],
);

export const userRoles = pgTable(
  "user_roles",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    roleId: uuid("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.roleId] })],
);

/* ------------------------------------------------------------------ */
/* Paramètres et audit (ajout seul)                                    */
/* ------------------------------------------------------------------ */

export const params = pgTable(
  "params",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    key: varchar("key", { length: 120 }).notNull(),
    value: jsonb("value").notNull(),
    updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("params_tenant_key_uq").on(t.tenantId, t.key)],
);

export const paramsHistory = pgTable("params_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  tenantId: uuid("tenant_id")
    .notNull()
    .references(() => tenants.id, { onDelete: "cascade" }),
  paramId: uuid("param_id").references(() => params.id, { onDelete: "restrict" }),
  oldValue: jsonb("old_value"),
  newValue: jsonb("new_value").notNull(),
  changedBy: uuid("changed_by").references(() => users.id, { onDelete: "set null" }),
  changedAt: timestamp("changed_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "restrict" }),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    action: varchar("action", { length: 80 }).notNull(),
    entity: varchar("entity", { length: 80 }).notNull(),
    entityId: varchar("entity_id", { length: 80 }),
    before: jsonb("before"),
    after: jsonb("after"),
    ip: varchar("ip", { length: 64 }),
    userAgent: text("user_agent"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("audit_tenant_created_idx").on(t.tenantId, t.createdAt),
    index("audit_entity_idx").on(t.tenantId, t.entity, t.entityId),
  ],
);

/* ------------------------------------------------------------------ */
/* Référentiels                                                        */
/* ------------------------------------------------------------------ */

export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "restrict" }),
    type: varchar("type", { length: 32 }).notNull().default("individual"),
    name: varchar("name", { length: 160 }).notNull(),
    email: varchar("email", { length: 254 }),
    phone: varchar("phone", { length: 40 }).notNull(),
    notificationPreference: varchar("notification_preference", { length: 16 })
      .notNull()
      .default("email"),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("clients_tenant_name_idx").on(t.tenantId, t.name)],
);

export const clientUsers = pgTable(
  "client_users",
  {
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.clientId, t.userId] })],
);

export const clientContacts = pgTable(
  "client_contacts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 160 }).notNull(),
    role: varchar("role", { length: 80 }),
    phone: varchar("phone", { length: 40 }),
    email: varchar("email", { length: 254 }),
    isPrimary: boolean("is_primary").notNull().default(false),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("client_contacts_tenant_client_idx").on(t.tenantId, t.clientId)],
);

export const serviceZones = pgTable(
  "service_zones",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 40 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    active: boolean("active").notNull().default(true),
  },
  (t) => [uniqueIndex("service_zones_tenant_code_uq").on(t.tenantId, t.code)],
);

export const addresses = pgTable(
  "addresses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    zoneId: uuid("zone_id").references(() => serviceZones.id, { onDelete: "set null" }),
    city: varchar("city", { length: 80 }).notNull(),
    district: varchar("district", { length: 120 }).notNull(),
    description: text("description").notNull(),
    landmark: varchar("landmark", { length: 200 }),
    accessInstructions: text("access_instructions"),
    siteContactName: varchar("site_contact_name", { length: 160 }),
    siteContactPhone: varchar("site_contact_phone", { length: 40 }),
    latitude: numeric("latitude", { precision: 9, scale: 6 }),
    longitude: numeric("longitude", { precision: 9, scale: 6 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("addresses_tenant_client_idx").on(t.tenantId, t.clientId)],
);

export const wasteCategories = pgTable(
  "waste_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 40 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    description: text("description"),
    prepInstructions: text("prep_instructions"),
    hazardous: boolean("hazardous").notNull().default(false),
    active: boolean("active").notNull().default(true),
  },
  (t) => [uniqueIndex("waste_categories_tenant_code_uq").on(t.tenantId, t.code)],
);

export const collectors = pgTable(
  "collectors",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    active: boolean("active").notNull().default(true),
    documentsValid: boolean("documents_valid").notNull().default(false),
    availability: varchar("availability", { length: 24 }).notNull().default("available"),
    capacityKg: numeric("capacity_kg", { precision: 12, scale: 3 }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("collectors_tenant_user_uq").on(t.tenantId, t.userId)],
);

export const collectorCategories = pgTable(
  "collector_categories",
  {
    collectorId: uuid("collector_id")
      .notNull()
      .references(() => collectors.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => wasteCategories.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.collectorId, t.categoryId] })],
);

export const collectorZones = pgTable(
  "collector_zones",
  {
    collectorId: uuid("collector_id")
      .notNull()
      .references(() => collectors.id, { onDelete: "cascade" }),
    zoneId: uuid("zone_id")
      .notNull()
      .references(() => serviceZones.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.collectorId, t.zoneId] })],
);

export const destinations = pgTable(
  "destinations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 160 }).notNull(),
    type: varchar("type", { length: 40 }).notNull().default("dropoff"),
    address: text("address"),
    capacityKg: numeric("capacity_kg", { precision: 12, scale: 3 }),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("destinations_tenant_active_idx").on(t.tenantId, t.active)],
);

export const destinationCategories = pgTable(
  "destination_categories",
  {
    destinationId: uuid("destination_id")
      .notNull()
      .references(() => destinations.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => wasteCategories.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.destinationId, t.categoryId] })],
);

/* ------------------------------------------------------------------ */
/* Demandes, devis et missions                                         */
/* ------------------------------------------------------------------ */

/**
 * Compteurs documentaires par tenant/série/année.
 * La numérotation est attribuée à la validation, dans la transaction.
 */
export const documentCounters = pgTable(
  "document_counters",
  {
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    series: varchar("series", { length: 16 }).notNull(),
    year: integer("year").notNull(),
    lastNumber: integer("last_number").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.tenantId, t.series, t.year] })],
);

export const requests = pgTable(
  "requests",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "restrict" }),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "restrict" }),
    reference: varchar("reference", { length: 40 }).notNull(),
    status: varchar("status", { length: 32 }).notNull().default("draft"),
    estimatedQuantity: numeric("estimated_quantity", { precision: 12, scale: 3 }).notNull(),
    quantityUnit: varchar("quantity_unit", { length: 16 }).notNull(),
    addressId: uuid("address_id").references(() => addresses.id, { onDelete: "set null" }),
    // Instantané des informations opérationnelles au moment de la demande
    // (Réf. §4.2 : une modification du profil ne doit pas réécrire l'historique).
    clientNameSnapshot: varchar("client_name_snapshot", { length: 160 }).notNull(),
    clientPhoneSnapshot: varchar("client_phone_snapshot", { length: 40 }).notNull(),
    clientEmailSnapshot: varchar("client_email_snapshot", { length: 254 }),
    addressSnapshot: jsonb("address_snapshot").notNull(),
    slotDate: date("slot_date"),
    slotWindow: varchar("slot_window", { length: 40 }),
    comment: text("comment"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("requests_tenant_reference_uq").on(t.tenantId, t.reference),
    index("requests_tenant_status_idx").on(t.tenantId, t.status),
    index("requests_tenant_client_idx").on(t.tenantId, t.clientId),
  ],
);

export const requestCategories = pgTable(
  "request_categories",
  {
    requestId: uuid("request_id")
      .notNull()
      .references(() => requests.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => wasteCategories.id, { onDelete: "restrict" }),
  },
  (t) => [primaryKey({ columns: [t.requestId, t.categoryId] })],
);

export const quotes = pgTable(
  "quotes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    requestId: uuid("request_id")
      .notNull()
      .references(() => requests.id, { onDelete: "cascade" }),
    amountXaf: integer("amount_xaf").notNull(),
    validUntil: date("valid_until").notNull(),
    conditions: text("conditions"),
    status: varchar("status", { length: 24 }).notNull().default("draft"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("quotes_tenant_request_idx").on(t.tenantId, t.requestId)],
);

export const requestStatusHistory = pgTable(
  "request_status_history",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    requestId: uuid("request_id")
      .notNull()
      .references(() => requests.id, { onDelete: "cascade" }),
    fromStatus: varchar("from_status", { length: 32 }),
    toStatus: varchar("to_status", { length: 32 }).notNull(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    reason: text("reason"),
    visibleToClient: boolean("visible_to_client").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("request_status_history_tenant_request_idx").on(t.tenantId, t.requestId),
    index("request_status_history_request_created_idx").on(t.requestId, t.createdAt),
  ],
);

export const missions = pgTable(
  "missions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "restrict" }),
    requestId: uuid("request_id")
      .notNull()
      .references(() => requests.id, { onDelete: "restrict" }),
    collectorId: uuid("collector_id").references(() => collectors.id, { onDelete: "set null" }),
    destinationId: uuid("destination_id").references(() => destinations.id, {
      onDelete: "set null",
    }),
    status: varchar("status", { length: 32 }).notNull().default("to_assign"),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    startedAt: timestamp("started_at", { withTimezone: true }),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("missions_tenant_status_idx").on(t.tenantId, t.status),
    index("missions_tenant_collector_idx").on(t.tenantId, t.collectorId),
  ],
);

export const missionAssignments = pgTable(
  "mission_assignments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    missionId: uuid("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "cascade" }),
    collectorId: uuid("collector_id")
      .notNull()
      .references(() => collectors.id, { onDelete: "restrict" }),
    status: varchar("status", { length: 32 }).notNull().default("assigned"),
    reason: text("reason"),
    assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
  },
  (t) => [index("assignments_tenant_mission_idx").on(t.tenantId, t.missionId)],
);

export const collectionResults = pgTable(
  "collection_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    missionId: uuid("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "cascade" }),
    result: varchar("result", { length: 24 }).notNull(),
    quantity: numeric("quantity", { precision: 12, scale: 3 }),
    quantityUnit: varchar("quantity_unit", { length: 16 }),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("results_tenant_mission_idx").on(t.tenantId, t.missionId)],
);

export const proofs = pgTable(
  "proofs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    missionId: uuid("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 40 }).notNull().default("photo"),
    url: text("url").notNull(),
    hash: varchar("hash", { length: 128 }),
    capturedAt: timestamp("captured_at", { withTimezone: true }),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("proofs_tenant_mission_idx").on(t.tenantId, t.missionId)],
);

export const receptions = pgTable(
  "receptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    missionId: uuid("mission_id")
      .notNull()
      .references(() => missions.id, { onDelete: "restrict" }),
    destinationId: uuid("destination_id")
      .notNull()
      .references(() => destinations.id, { onDelete: "restrict" }),
    status: varchar("status", { length: 32 }).notNull().default("pending"),
    quantity: numeric("quantity", { precision: 12, scale: 3 }),
    quantityUnit: varchar("quantity_unit", { length: 16 }),
    reserveReason: text("reserve_reason"),
    receivedBy: uuid("received_by").references(() => users.id, { onDelete: "set null" }),
    receivedAt: timestamp("received_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("receptions_tenant_mission_uq").on(t.tenantId, t.missionId)],
);

/* ------------------------------------------------------------------ */
/* Paiements, réclamations, notifications                              */
/* ------------------------------------------------------------------ */

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    requestId: uuid("request_id")
      .notNull()
      .references(() => requests.id, { onDelete: "restrict" }),
    amountXaf: integer("amount_xaf").notNull(),
    method: varchar("method", { length: 32 }).notNull(),
    status: varchar("status", { length: 32 }).notNull().default("pending"),
    confirmedAmountXaf: integer("confirmed_amount_xaf"),
    statusReason: text("status_reason"),
    reference: varchar("reference", { length: 120 }),
    proofUrl: text("proof_url"),
    declaredBy: uuid("declared_by").references(() => users.id, { onDelete: "set null" }),
    declaredAt: timestamp("declared_at", { withTimezone: true }),
    reconciledBy: uuid("reconciled_by").references(() => users.id, { onDelete: "set null" }),
    reconciledAt: timestamp("reconciled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("payments_tenant_request_idx").on(t.tenantId, t.requestId)],
);

export interface ComplaintNote {
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export const complaints = pgTable(
  "complaints",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    requestId: uuid("request_id").references(() => requests.id, { onDelete: "set null" }),
    missionId: uuid("mission_id").references(() => missions.id, { onDelete: "set null" }),
    clientId: uuid("client_id").references(() => clients.id, { onDelete: "set null" }),
    subject: varchar("subject", { length: 200 }).notNull(),
    description: text("description").notNull(),
    status: varchar("status", { length: 24 }).notNull().default("open"),
    priority: varchar("priority", { length: 16 }).notNull().default("normal"),
    category: varchar("category", { length: 40 }).notNull().default("other"),
    notes: jsonb("notes")
      .$type<ComplaintNote[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    resolution: text("resolution"),
    createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
    assignedTo: uuid("assigned_to").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (t) => [
    index("complaints_tenant_status_idx").on(t.tenantId, t.status),
    index("complaints_tenant_priority_idx").on(t.tenantId, t.priority),
  ],
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tenantId: uuid("tenant_id")
      .notNull()
      .references(() => tenants.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 40 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    body: text("body"),
    eventKey: varchar("event_key", { length: 120 }),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("notifications_tenant_user_idx").on(t.tenantId, t.userId),
    uniqueIndex("notifications_tenant_user_event_uq").on(
      t.tenantId,
      t.userId,
      t.eventKey,
    ),
  ],
);

export type Tenant = typeof tenants.$inferSelect;
export type User = typeof users.$inferSelect;
export type Client = typeof clients.$inferSelect;
export type Request = typeof requests.$inferSelect;
export type Mission = typeof missions.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
