import { z } from "zod";

/**
 * Contrat exact de l'API Genesis Core v1 — GET /api/genesis/v1/context.
 * Source de vérité : genesis-core/apps/console .../context/route.ts
 * et genesis-core/packages/contracts.
 */

export const genesisSolutionSchema = z.object({
  code: z.string(),
  name: z.string(),
  vertical: z.string(),
});

export const genesisTenantSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  vertical: z.string(),
  status: z.string(),
  customer: z.object({
    id: z.string(),
    code: z.string(),
    name: z.string(),
  }),
  instance: z.object({
    environment: z.string(),
    status: z.string(),
  }),
});

export const genesisSubscriptionSchema = z.object({
  status: z.string(),
  planCode: z.string().nullable(),
  planName: z.string().nullable(),
  currentPeriodEnd: z.string().nullable(),
  trialEndsAt: z.string().nullable(),
  extraSeats: z.number().nullable(),
  discountPercent: z.number().nullable(),
});

export const genesisContextSchema = z.object({
  solution: genesisSolutionSchema,
  tenant: genesisTenantSchema,
  subscription: genesisSubscriptionSchema.nullable(),
  entitlements: z.object({
    modules: z.array(z.string()),
    limits: z.object({
      users: z.number(),
      extraSeats: z.number(),
    }),
    readOnly: z.boolean(),
  }),
  member: z
    .object({
      email: z.string().nullable(),
      role: z.string(),
      isTenantAdmin: z.boolean(),
      tenantId: z.string(),
    })
    .nullable(),
  issuedAt: z.string(),
  expiresAt: z.string(),
  cacheTtlSeconds: z.number(),
});

export const genesisErrorSchema = z.object({
  error: z.string(),
});

export type GenesisContext = z.infer<typeof genesisContextSchema>;
export type GenesisSubscription = z.infer<typeof genesisSubscriptionSchema>;
