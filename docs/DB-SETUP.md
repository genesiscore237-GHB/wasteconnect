# DB-SETUP.md — Base de données WasteConnect

> À exécuter uniquement sur une base dédiée (Supabase/Neon), jamais sur la
> production d'un autre produit. Sauvegarde obligatoire avant toute migration
> sur une base contenant des données.

## 1. Variables

Créer **`apps/web/.env.local`** (lu par Next.js, ignoré par Git) à partir de
`.env.example` :

```env
DATABASE_URL=postgres://user:password@host:5432/wasteconnect
AUTH_SECRET=REPLACE_WITH_32_CHARACTERS_MINIMUM
AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
SEED_TENANT_CODE=ENT-WASTECONNECT
SEED_TENANT_NAME=WasteConnect Pilote
# Optionnel, jamais de mot de passe par défaut :
SEED_ADMIN_EMAIL=...
SEED_ADMIN_PASSWORD=...
```

Les scripts DB (`drizzle-kit`, seed, checks) lisent les variables du shell.
Sur Windows PowerShell :

```powershell
$env:DATABASE_URL="postgres://user:password@host:5432/wasteconnect"
$env:AUTH_SECRET="REPLACE_WITH_32_CHARACTERS_MINIMUM"
```

## 2. Migrations

```bash
pnpm install
pnpm db:generate     # déjà fait : 0000 + 0001_rls
pnpm db:migrate
```

La migration `0001_rls.sql` active RLS deny-by-default et les triggers
append-only. Elle doit être appliquée après la migration `0000`.
La migration `0004_rbac_multirole.sql` backfill `user_roles` puis active la RLS
sur `user_roles` et `role_permissions`. La migration `0005` crée
`request_status_history` (RLS + append-only).

> **Privilèges du rôle runtime** : si les migrations sont exécutées par un
> rôle propriétaire/superutilisateur, accorder ensuite `SELECT, INSERT, UPDATE,
> DELETE` sur chaque nouvelle table au rôle applicatif non-superuser (la CI le
> fait après les migrations). Sans ce `GRANT`, l’espace client reçoit un refus
> de privilège sur `request_status_history`.

## 3. Seed

```bash
pnpm db:seed
```

Le seed crée :
- le tenant `ENT-WASTECONNECT` ;
- les permissions globales ;
- les rôles et la matrice RBAC ;
- un compte admin **uniquement** si `SEED_ADMIN_EMAIL` + `SEED_ADMIN_PASSWORD`
  sont fournis.

Aucune donnée métier de démonstration n'est créée.

## 4. Vérifications

```bash
pnpm db:check
pnpm auth:check
pnpm rbac:check
pnpm modules:check
```

- `check:immutability` : UPDATE/DELETE sur `audit_logs` doivent être refusés.
- `check:rls` : un tenant ne doit jamais voir les données d'un autre tenant.
  Le rôle DB ne doit pas avoir `BYPASSRLS` ; sinon le test est invalide.
- `auth:check` : Argon2, session, révocation, 1 session active, verrouillage.
- `rbac:check` : admin autorisé, client refusé, union de rôles, retrait de
  rôle/permission appliqué sans reconnexion.
- `modules:check` : CRUD référentiels, audit, refus client.

Détails auth : `docs/AUTH-SETUP.md`.

## 5. Rôle applicatif et RLS runtime

- Le rôle applicatif doit être **non-superuser** et ne pas avoir `BYPASSRLS`.
- `protectedProcedure` ouvre une transaction et pose
  `select set_config('app.tenant_id', <tenant>, true)` avant toute requête.
- `authenticateCredentials` résout le tenant par code, puis pose le même contexte
  avant de lire `users`/`sessions`.
- Les scripts hors tRPC utilisent `withTenant`.
- `user_roles` et `role_permissions` sont filtrées par des politiques `EXISTS`
  sur `users`/`roles` (migration `0004`).
- La CI exécute auth, RBAC, référentiels, demandes et immutabilité avec un rôle
  non-superuser, puis le test d'isolation RLS.

## 6. Règles

- Migrations **append-only** : ne jamais modifier une migration déjà appliquée.
- Sauvegarde avant chaque migration en production.
- Ne jamais partager `DATABASE_URL` entre preview et production.
- Aucun secret dans Git ; `.env.example` uniquement.
- Les rôles applicatifs doivent être non-propriétaires des tables (FORCE RLS).
