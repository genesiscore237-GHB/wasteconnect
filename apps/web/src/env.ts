import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

/**
 * Validation d'environnement type-safe au boot.
 * Aucune valeur secrète réelle dans ce fichier : uniquement des placeholders
 * et des valeurs de développement explicitement non sûres.
 */
export const env = createEnv({
  server: {
    DATABASE_URL: z.string().url().optional(),
    AUTH_SECRET: z.string().min(32),
    AUTH_URL: z.string().url().optional(),
    GENESIS_CONTROL_URL: z.string().url().default("https://console.genesiscore.cm"),
    GENESIS_SERVICE_TOKEN: z.string().optional(),
    GENESIS_TENANT_CODE: z.string().default("ENT-WASTECONNECT"),
    GENESIS_WEBHOOK_SECRET: z.string().optional(),
    GENESIS_ENFORCE_BILLING: z.enum(["0", "1"]).default("0"),
    GENESIS_ENFORCE_MODULES: z.enum(["0", "1"]).default("0"),
    GENESIS_ENFORCE_SEATS: z.enum(["0", "1"]).default("0"),
    CRON_SECRET: z.string().optional(),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  },
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    AUTH_SECRET: process.env.AUTH_SECRET,
    AUTH_URL: process.env.AUTH_URL,
    GENESIS_CONTROL_URL: process.env.GENESIS_CONTROL_URL,
    GENESIS_SERVICE_TOKEN: process.env.GENESIS_SERVICE_TOKEN,
    GENESIS_TENANT_CODE: process.env.GENESIS_TENANT_CODE,
    GENESIS_WEBHOOK_SECRET: process.env.GENESIS_WEBHOOK_SECRET,
    GENESIS_ENFORCE_BILLING: process.env.GENESIS_ENFORCE_BILLING,
    GENESIS_ENFORCE_MODULES: process.env.GENESIS_ENFORCE_MODULES,
    GENESIS_ENFORCE_SEATS: process.env.GENESIS_ENFORCE_SEATS,
    CRON_SECRET: process.env.CRON_SECRET,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  },
  skipValidation: process.env.SKIP_ENV_VALIDATION === "1",
  emptyStringAsUndefined: true,
});
