import { z } from "zod";

const codeSchema = z
  .string()
  .trim()
  .min(2, "Code trop court")
  .max(40, "Code trop long")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Code en minuscules, chiffres et tirets");

const nameSchema = z.string().trim().min(2, "Nom requis").max(120);

export const idSchema = z.string().uuid();

/* ------------------------------------------------------------------ */
/* Catégories de déchets                                               */
/* ------------------------------------------------------------------ */

export const wasteCategoryCreateSchema = z.object({
  code: codeSchema,
  name: nameSchema,
  description: z.string().trim().max(1000).optional(),
  prepInstructions: z.string().trim().max(2000).optional(),
  hazardous: z.boolean().default(false),
});

export const wasteCategoryUpdateSchema = z.object({
  id: idSchema,
  name: nameSchema,
  description: z.string().trim().max(1000).optional(),
  prepInstructions: z.string().trim().max(2000).optional(),
  hazardous: z.boolean(),
  active: z.boolean(),
});

/* ------------------------------------------------------------------ */
/* Zones de service                                                    */
/* ------------------------------------------------------------------ */

export const serviceZoneCreateSchema = z.object({
  code: codeSchema,
  name: nameSchema,
});

export const serviceZoneUpdateSchema = z.object({
  id: idSchema,
  name: nameSchema,
  active: z.boolean(),
});

/* ------------------------------------------------------------------ */
/* Destinations / points de dépôt                                      */
/* ------------------------------------------------------------------ */

export const DESTINATION_TYPES = ["dropoff", "recycling", "treatment", "other"] as const;
export type DestinationType = (typeof DESTINATION_TYPES)[number];

export const DESTINATION_TYPE_LABELS: Record<DestinationType, string> = {
  dropoff: "Point de dépôt",
  recycling: "Recyclage",
  treatment: "Traitement",
  other: "Autre",
};

export const destinationCreateSchema = z.object({
  name: nameSchema,
  type: z.enum(DESTINATION_TYPES),
  address: z.string().trim().max(500).optional(),
  capacityKg: z.number().positive("Capacité positive requise").optional(),
  categoryIds: z.array(idSchema).max(50).optional(),
});

export const destinationUpdateSchema = z.object({
  id: idSchema,
  name: nameSchema,
  type: z.enum(DESTINATION_TYPES),
  address: z.string().trim().max(500).optional(),
  capacityKg: z.number().positive("Capacité positive requise").optional(),
  active: z.boolean(),
  categoryIds: z.array(idSchema).max(50).optional(),
});

export type WasteCategoryCreateInput = z.infer<typeof wasteCategoryCreateSchema>;
export type WasteCategoryUpdateInput = z.infer<typeof wasteCategoryUpdateSchema>;
export type ServiceZoneCreateInput = z.infer<typeof serviceZoneCreateSchema>;
export type ServiceZoneUpdateInput = z.infer<typeof serviceZoneUpdateSchema>;
export type DestinationCreateInput = z.infer<typeof destinationCreateSchema>;
export type DestinationUpdateInput = z.infer<typeof destinationUpdateSchema>;
