# 01 — Architecture et stack verrouillées

## 1. Stack (source : `STACK-REFERENCE.md`, non négociable)

| Couche | Choix | Interdits |
|---|---|---|
| Langage | TypeScript 5.8 strict | JS non typé |
| Monorepo | Turborepo 2.5 + pnpm 10.19, scope `@<solution>/*` | npm/yarn, multi-repos |
| App | Next.js 15 App Router, React 19 | Fastify, React+Vite, Express |
| API | tRPC 11 + Zod | REST non typé, contrôle client seul |
| Base | PostgreSQL (Supabase pooler ou Neon) | **SQLite**, MySQL |
| ORM | Drizzle + migrations **append-only** | SQL dispersé, migrations destructives |
| Auth | NextAuth v5 beta + session en base, JWT court, `tokenVersion`, 1 session active | sessions cookie only sans base |
| UI | Tailwind 4 + Radix + cva + sonner + tokens Genesis | Bootstrap, couleurs en dur |
| Env | validation type-safe au boot | `process.env` nu |
| CI/CD | GitHub Actions (ci, verify-deployment, backup-db) + Dependabot | déploiement manuel |
| Hébergement | Vercel (2 envs : preview + prod) — **Pro requis avant usage facturé** | Hobby facturé (ToS) |

## 2. Deux profils, une seule base de code

```
                    ┌────────────────────────────┐
                    │   packages/domain (pur)    │  ← logique métier, tests
                    └──────────┬─────────────────┘
        ┌──────────────────────┼──────────────────────┐
        ▼                      ▼                      ▼
 apps/web (Next.js 15)  packages/* (invariants)  packages/db (Drizzle)
        │                      │                      │
 PROFILE SAAS ──────────► Vercel + Supabase/Neon (Internet requis)
 PROFILE EDGE ──────────► poste hôte : Next.js standalone (service Windows)
                          + PostgreSQL portable + outbox → Cloud (lecture)
```

- **SaaS (défaut)** : tout dans le Cloud. Le client a Internet.
- **Edge (vente sans Internet)** : le **même** monorepo, build `standalone`, installé
  en service Windows sur le poste hôte avec **PostgreSQL portable** (installé
  silencieusement par le script de déploiement, jamais SQLite). Les écritures passent
  par l'outbox (M-SYNC) vers la réplique Cloud en lecture. La pile, le schéma et les
  migrations sont **identiques** aux deux profils — aucune divergence de code.

## 3. Conventions

- Nommage : `@<solution>/db`, `@<solution>/auth`… ; dossiers kebab-case ; composants
  PascalCase.
- Données : montants entiers (XAF sans centimes), quantités à échelle entière, fuseau
  `Africa/Douala`, dates `jj/mm/aaaa`, montants `12 500 FCFA`.
- Identifiants métier : UUID partout ; numérotation documentaire par série/poste/année
  attribuée **à la validation, dans la transaction**.
- Opérations multi-effets : **une seule transaction** + UUID d'idempotence.
- Registres (mouvements, audit, outbox) : **ajout seul** — déclencheurs DB qui refusent
  `UPDATE`/`DELETE`.
- Textes dans `packages/i18n/fr.json` ; tokens design dans `packages/ui`.
- Aucune ressource externe à l'exécution (polices, icônes, scripts embarqués).

## 4. Sécurité transverse (résumé de `SECURITE-ALIGNEMENT.md` v1.1)

HSTS + CSP, cookies httpOnly/sameSite/secure, rate limiting sur auth et écritures,
5 échecs → verrouillage, TOTP pour accès distant et rôles sensibles, secrets hors Git
+ rotation (Annexe A), journal d'audit ajout seul, aucune suppression physique,
Dépendabot + audit CI, branch protection sur `main`.
