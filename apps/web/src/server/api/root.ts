import { publicProcedure, router } from "./trpc";

export const appRouter = router({
  health: router({
    ping: publicProcedure.query(() => ({
      ok: true,
      service: "wasteconnect",
      timestamp: new Date().toISOString(),
    })),
  }),
});

export type AppRouter = typeof appRouter;
