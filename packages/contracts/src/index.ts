import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Statuts métier — source : 02_REFERENTIEL_METIER.md §5→§10           */
/* ------------------------------------------------------------------ */

export const REQUEST_STATUSES = [
  "draft",
  "submitted",
  "qualification",
  "waiting_info",
  "not_eligible",
  "waiting_quote",
  "quote_sent",
  "accepted",
  "refused",
  "to_plan",
  "in_progress",
  "partially_done",
  "done",
  "cancelled",
  "closed",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  draft: "Brouillon",
  submitted: "Soumise",
  qualification: "À qualifier",
  waiting_info: "En attente d'informations",
  not_eligible: "Non éligible",
  waiting_quote: "En attente de proposition",
  quote_sent: "Proposition envoyée",
  accepted: "Acceptée",
  refused: "Refusée",
  to_plan: "À planifier / affecter",
  in_progress: "En cours",
  partially_done: "Partiellement réalisée",
  done: "Réalisée",
  cancelled: "Annulée",
  closed: "Clôturée",
};

export const COLLECTOR_AVAILABILITY = [
  "available",
  "unavailable",
  "busy",
] as const;
export type CollectorAvailability = (typeof COLLECTOR_AVAILABILITY)[number];

export const COLLECTOR_AVAILABILITY_LABELS: Record<
  CollectorAvailability,
  string
> = {
  available: "Disponible",
  unavailable: "Indisponible",
  busy: "En intervention",
};

export const MISSION_STATUSES = [
  "to_assign",
  "assigned",
  "waiting_response",
  "refused",
  "accepted",
  "en_route",
  "on_site",
  "collecting",
  "partially_done",
  "collected",
  "failed",
  "to_verify",
  "validated",
  "cancelled",
] as const;
export type MissionStatus = (typeof MISSION_STATUSES)[number];

export const MISSION_STATUS_LABELS: Record<MissionStatus, string> = {
  to_assign: "À affecter",
  assigned: "Affectée",
  waiting_response: "En attente de réponse",
  refused: "Refusée",
  accepted: "Acceptée",
  en_route: "En route",
  on_site: "Sur place",
  collecting: "En cours de collecte",
  partially_done: "Partiellement réalisée",
  collected: "Collectée",
  failed: "Échec",
  to_verify: "À vérifier",
  validated: "Validée",
  cancelled: "Annulée",
};

export const COLLECTION_RESULTS = ["done", "partial", "failed", "to_verify"] as const;
export type CollectionResult = (typeof COLLECTION_RESULTS)[number];

export const COLLECTION_RESULT_LABELS: Record<CollectionResult, string> = {
  done: "Réalisée",
  partial: "Partielle",
  failed: "Échouée",
  to_verify: "À vérifier",
};

export const RECEPTION_STATUSES = [
  "pending",
  "received",
  "received_with_reserve",
  "refused",
  "not_set",
] as const;
export type ReceptionStatus = (typeof RECEPTION_STATUSES)[number];

export const RECEPTION_STATUS_LABELS: Record<ReceptionStatus, string> = {
  pending: "En attente",
  received: "Reçue",
  received_with_reserve: "Reçue avec réserve / écart",
  refused: "Refusée",
  not_set: "Non renseignée",
};

export const PAYMENT_STATUSES = [
  "pending",
  "declared",
  "reconciled",
  "partial",
  "failed",
  "disputed",
  "refunded",
] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: "En attente",
  declared: "Déclaré",
  reconciled: "Rapproché",
  partial: "Partiel",
  failed: "Échoué",
  disputed: "Contesté",
  refunded: "Remboursé",
};

export const PAYMENT_METHODS = ["cash", "mobile_money", "bank_transfer", "card"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Espèces",
  mobile_money: "Mobile Money",
  bank_transfer: "Virement",
  card: "Carte",
};

export const QUANTITY_UNITS = ["bag", "container", "m3", "kg", "unit"] as const;
export type QuantityUnit = (typeof QUANTITY_UNITS)[number];

export const QUANTITY_UNIT_LABELS: Record<QuantityUnit, string> = {
  bag: "Sac",
  container: "Contenant",
  m3: "m³",
  kg: "kg",
  unit: "Unité",
};

/* ------------------------------------------------------------------ */
/* Schémas de saisie — validation serveur obligatoire                  */
/* ------------------------------------------------------------------ */

export const quantitySchema = z.object({
  value: z.number().nonnegative("Quantité positive requise"),
  unit: z.enum(QUANTITY_UNITS),
  method: z.string().trim().max(80).optional(),
});

export const addressSchema = z.object({
  zoneId: z.string().uuid().optional(),
  city: z.string().trim().min(1, "Ville requise").max(80),
  district: z.string().trim().min(1, "Quartier requis").max(120),
  description: z.string().trim().min(5, "Description du lieu requise").max(500),
  landmark: z.string().trim().max(200).optional(),
  accessInstructions: z.string().trim().max(1000).optional(),
  siteContactName: z.string().trim().max(160).optional(),
  siteContactPhone: z.string().trim().max(40).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
});

export const CLIENT_TYPES = [
  "individual",
  "household",
  "business",
  "company",
  "organization",
  "institution",
  "building",
] as const;
export type ClientType = (typeof CLIENT_TYPES)[number];

export const CLIENT_TYPE_LABELS: Record<ClientType, string> = {
  individual: "Particulier",
  household: "Ménage",
  business: "Commerce",
  company: "Entreprise",
  organization: "Organisation",
  institution: "Institution",
  building: "Immeuble",
};

export const NOTIFICATION_CHANNELS = ["email", "sms", "whatsapp", "none"] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

export const NOTIFICATION_CHANNEL_LABELS: Record<NotificationChannel, string> = {
  email: "E-mail",
  sms: "SMS",
  whatsapp: "WhatsApp",
  none: "Aucune",
};

export const clientCreateSchema = z.object({
  type: z.enum(CLIENT_TYPES),
  name: z.string().trim().min(2, "Nom ou raison sociale requis").max(160),
  phone: z.string().trim().min(6, "Téléphone requis").max(40),
  email: z.string().trim().email("E-mail invalide").max(254).optional().or(z.literal("")),
  notificationPreference: z.enum(NOTIFICATION_CHANNELS).default("email"),
  contactName: z.string().trim().max(160).optional(),
  contactRole: z.string().trim().max(80).optional(),
});

export const clientUpdateSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(CLIENT_TYPES),
  name: z.string().trim().min(2, "Nom ou raison sociale requis").max(160),
  phone: z.string().trim().min(6, "Téléphone requis").max(40),
  email: z.string().trim().email("E-mail invalide").max(254).optional().or(z.literal("")),
  notificationPreference: z.enum(NOTIFICATION_CHANNELS),
  active: z.boolean(),
});

/** Champs de profil qu’un client peut modifier lui-même (pas le type ni le nom). */
export const collectorCreateSchema = z.object({
  email: z.string().trim().email("E-mail invalide").max(254),
  capacityKg: z.number().positive("Capacité positive requise").optional(),
  availability: z.enum(COLLECTOR_AVAILABILITY).default("available"),
  documentsValid: z.boolean().default(false),
  categoryIds: z.array(z.string().uuid()).default([]),
  zoneIds: z.array(z.string().uuid()).default([]),
});

export const collectorUpdateSchema = z.object({
  id: z.string().uuid(),
  capacityKg: z.number().positive("Capacité positive requise").optional(),
  availability: z.enum(COLLECTOR_AVAILABILITY),
  documentsValid: z.boolean(),
  active: z.boolean(),
  categoryIds: z.array(z.string().uuid()).default([]),
  zoneIds: z.array(z.string().uuid()).default([]),
});

export const clientPortalLinkSchema = z.object({
  clientId: z.string().uuid(),
  email: z.string().trim().email("E-mail invalide").max(254),
});

export const clientPortalUnlinkSchema = z.object({
  clientId: z.string().uuid(),
  userId: z.string().uuid(),
});

/** Champs de profil qu’un client peut modifier lui-même (pas le type ni le nom). */
export const clientProfileUpdateSchema = z.object({
  phone: z.string().trim().min(6, "Téléphone requis").max(40),
  email: z
    .string()
    .trim()
    .email("E-mail invalide")
    .max(254)
    .optional()
    .or(z.literal("")),
  notificationPreference: z.enum(NOTIFICATION_CHANNELS),
});

export const clientAddressCreateSchema = addressSchema.extend({
  clientId: z.string().uuid(),
});

export const clientAddressUpdateSchema = addressSchema.extend({
  id: z.string().uuid(),
});

export const clientContactCreateSchema = z.object({
  clientId: z.string().uuid(),
  name: z.string().trim().min(2, "Nom du contact requis").max(160),
  role: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(40).optional(),
  email: z.string().trim().email("E-mail invalide").max(254).optional().or(z.literal("")),
  isPrimary: z.boolean().default(false),
});

export const clientContactUpdateSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(2, "Nom du contact requis").max(160),
  role: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(40).optional(),
  email: z.string().trim().email("E-mail invalide").max(254).optional().or(z.literal("")),
  isPrimary: z.boolean(),
  active: z.boolean(),
});

export const requestCreateSchema = z.object({
  clientId: z.string().uuid(),
  categories: z.array(z.string().uuid()).min(1, "Au moins une catégorie"),
  estimatedQuantity: quantitySchema,
  address: addressSchema,
  slotDate: z.string().trim().min(1, "Date requise"),
  slotWindow: z.string().trim().min(1, "Créneau requis"),
  photos: z.array(z.string().url()).max(8).optional(),
  comment: z.string().trim().max(1000).optional(),
});

/** Création côté client : le clientId est dérivé côté serveur, jamais fourni. */
export const clientRequestCreateSchema = requestCreateSchema
  .omit({ clientId: true })
  .extend({
    addressId: z.string().uuid().optional(),
  });

export const clientAddressUpsertSchema = addressSchema.extend({
  id: z.string().uuid().optional(),
});

export const COMPLAINT_STATUSES = [
  "open",
  "qualification",
  "assigned",
  "in_progress",
  "waiting_info",
  "resolved",
  "closed",
] as const;
export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];

export const COMPLAINT_STATUS_LABELS: Record<ComplaintStatus, string> = {
  open: "Signalée",
  qualification: "À qualifier",
  assigned: "Assignée",
  in_progress: "En traitement",
  waiting_info: "En attente d’informations",
  resolved: "Résolue",
  closed: "Clôturée",
};

export const COMPLAINT_CATEGORIES = [
  "address_access",
  "client_absent",
  "collector_unavailable",
  "non_compliant_waste",
  "quantity_capacity",
  "partial_collection",
  "destination_unavailable",
  "reception_refused",
  "price_conditions",
  "payment_issue",
  "security_damage",
  "other",
] as const;
export type ComplaintCategory = (typeof COMPLAINT_CATEGORIES)[number];

export const COMPLAINT_CATEGORY_LABELS: Record<ComplaintCategory, string> = {
  address_access: "Adresse ou accès impossible",
  client_absent: "Client absent",
  collector_unavailable: "Collecteur indisponible",
  non_compliant_waste: "Déchets non conformes",
  quantity_capacity: "Quantité supérieure ou capacité",
  partial_collection: "Collecte partielle",
  destination_unavailable: "Point de dépôt indisponible",
  reception_refused: "Refus de réception",
  price_conditions: "Prix ou conditions contestés",
  payment_issue: "Paiement contesté ou échoué",
  security_damage: "Dommage ou incident de sécurité",
  other: "Autre incident",
};

export const COMPLAINT_PRIORITIES = [
  "low",
  "normal",
  "high",
  "urgent",
] as const;
export type ComplaintPriority = (typeof COMPLAINT_PRIORITIES)[number];

export const COMPLAINT_PRIORITY_LABELS: Record<ComplaintPriority, string> = {
  low: "Basse",
  normal: "Normale",
  high: "Haute",
  urgent: "Urgente",
};

export const clientComplaintCreateSchema = z.object({
  requestId: z.string().uuid().optional(),
  subject: z.string().trim().min(3, "Objet requis").max(200),
  description: z.string().trim().min(10, "Description requise").max(4000),
});

export const complaintAssignSchema = z.object({
  id: z.string().uuid(),
  assignedTo: z.string().uuid(),
});

export const complaintPrioritySchema = z.object({
  id: z.string().uuid(),
  priority: z.enum(COMPLAINT_PRIORITIES),
});

export const complaintCategorySchema = z.object({
  id: z.string().uuid(),
  category: z.enum(COMPLAINT_CATEGORIES),
});

export const complaintNoteSchema = z.object({
  id: z.string().uuid(),
  body: z.string().trim().min(2, "Note requise").max(4000),
});

export const complaintTransitionSchema = z.object({
  id: z.string().uuid(),
  to: z.enum(COMPLAINT_STATUSES),
  resolution: z.string().trim().max(4000).optional(),
  reason: z.string().trim().max(1000).optional(),
});

export const clientCancelRequestSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().trim().max(500).optional(),
});

export const requestTransitionSchema = z.object({
  id: z.string().uuid(),
  to: z.enum(REQUEST_STATUSES),
});

export const quoteCreateSchema = z.object({
  requestId: z.string().uuid(),
  amountXaf: z.number().int().positive("Montant positif requis"),
  validUntil: z.string().trim().min(1, "Échéance requise"),
  conditions: z.string().trim().max(2000).optional(),
});

export const quoteDecisionSchema = z.object({
  quoteId: z.string().uuid(),
  decision: z.enum(["accepted", "refused"]),
});

export const missionAssignSchema = z.object({
  requestId: z.string().uuid(),
  collectorId: z.string().uuid(),
  scheduledAt: z.string().trim().min(1, "Date d'intervention requise"),
  notes: z.string().trim().max(1000).optional(),
});

export const collectorMissionDecisionSchema = z.object({
  missionId: z.string().uuid(),
  decision: z.enum(["accepted", "refused"]),
  reason: z.string().trim().max(1000).optional(),
});

export const collectorMissionTransitionSchema = z.object({
  missionId: z.string().uuid(),
  to: z.enum(MISSION_STATUSES),
});

export const collectionResultSchema = z.object({
  missionId: z.string().uuid(),
  result: z.enum(COLLECTION_RESULTS),
  collectedQuantity: quantitySchema.optional(),
  reason: z.string().trim().max(1000).optional(),
  proofUrls: z.array(z.string().url()).min(1, "Au moins une preuve requise"),
});

export const receptionSchema = z.object({
  missionId: z.string().uuid(),
  destinationId: z.string().uuid(),
  status: z.enum(RECEPTION_STATUSES),
  receivedQuantity: quantitySchema.optional(),
  reserveReason: z.string().trim().max(1000).optional(),
});

export const receptionUpdateSchema = z.object({
  id: z.string().uuid(),
  destinationId: z.string().uuid(),
  status: z.enum(RECEPTION_STATUSES),
  receivedQuantity: quantitySchema.optional(),
  reserveReason: z.string().trim().max(1000).optional(),
});

export const paymentDeclareSchema = z.object({
  requestId: z.string().uuid(),
  amountXaf: z.number().int().positive("Montant positif requis"),
  method: z.enum(PAYMENT_METHODS),
  reference: z.string().trim().max(120).optional(),
  proofUrl: z.string().url().optional(),
});

export const paymentRejectSchema = z.object({
  id: z.string().uuid(),
  reason: z.string().trim().min(3, "Motif requis").max(1000),
});

export const paymentPartialSchema = z.object({
  id: z.string().uuid(),
  confirmedAmountXaf: z.number().int().positive("Montant positif requis"),
  reason: z.string().trim().max(1000).optional(),
});

export type ClientCreateInput = z.infer<typeof clientCreateSchema>;
export type ClientUpdateInput = z.infer<typeof clientUpdateSchema>;
export type ClientProfileUpdateInput = z.infer<
  typeof clientProfileUpdateSchema
>;
export type CollectorCreateInput = z.infer<typeof collectorCreateSchema>;
export type CollectorUpdateInput = z.infer<typeof collectorUpdateSchema>;
export type ClientPortalLinkInput = z.infer<typeof clientPortalLinkSchema>;
export type ClientPortalUnlinkInput = z.infer<
  typeof clientPortalUnlinkSchema
>;
export type ClientAddressCreateInput = z.infer<typeof clientAddressCreateSchema>;
export type ClientAddressUpdateInput = z.infer<typeof clientAddressUpdateSchema>;
export type ClientContactCreateInput = z.infer<typeof clientContactCreateSchema>;
export type ClientContactUpdateInput = z.infer<typeof clientContactUpdateSchema>;
export type RequestCreateInput = z.infer<typeof requestCreateSchema>;
export type ClientRequestCreateInput = z.infer<typeof clientRequestCreateSchema>;
export type ClientAddressUpsertInput = z.infer<typeof clientAddressUpsertSchema>;
export type ClientComplaintCreateInput = z.infer<
  typeof clientComplaintCreateSchema
>;
export type ComplaintAssignInput = z.infer<typeof complaintAssignSchema>;
export type ComplaintPriorityInput = z.infer<typeof complaintPrioritySchema>;
export type ComplaintCategoryInput = z.infer<typeof complaintCategorySchema>;
export type ComplaintNoteInput = z.infer<typeof complaintNoteSchema>;
export type ComplaintTransitionInput = z.infer<
  typeof complaintTransitionSchema
>;
export type ClientCancelRequestInput = z.infer<
  typeof clientCancelRequestSchema
>;
export type RequestTransitionInput = z.infer<typeof requestTransitionSchema>;
export type QuoteCreateInput = z.infer<typeof quoteCreateSchema>;
export type QuoteDecisionInput = z.infer<typeof quoteDecisionSchema>;
export type MissionAssignInput = z.infer<typeof missionAssignSchema>;
export type CollectorMissionDecisionInput = z.infer<
  typeof collectorMissionDecisionSchema
>;
export type CollectorMissionTransitionInput = z.infer<
  typeof collectorMissionTransitionSchema
>;
export type CollectionResultInput = z.infer<typeof collectionResultSchema>;
export type ReceptionInput = z.infer<typeof receptionSchema>;
export type ReceptionUpdateInput = z.infer<typeof receptionUpdateSchema>;
export type PaymentDeclareInput = z.infer<typeof paymentDeclareSchema>;
export type PaymentRejectInput = z.infer<typeof paymentRejectSchema>;
export type PaymentPartialInput = z.infer<typeof paymentPartialSchema>;

export * from "./referentials";
