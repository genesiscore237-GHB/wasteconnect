# apps/web — l'application (Next.js 15, App Router)

- Interface unique : App Router + React 19 + Tailwind 4 + Radix + sonner.
- API tRPC 11 (routers) + validation Zod à chaque procédure.
- Aucune logique métier ici : elle vit dans `packages/domain` (pure) et dans les routers
  (orchestration transactionnelle).
- Voir `../../docs/01-ARCHITECTURE-ET-STACK.md` pour la pile verrouillée et
  `../../docs/02-MODULES-INVARIANTS.md` pour les modules à consommer.
