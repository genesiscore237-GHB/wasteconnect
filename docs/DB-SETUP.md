# DB-SETUP.md — Base de données WasteConnect

> À exécuter uniquement sur une base dédiée (Supabase/Neon), jamais sur la
> production d'un autre produit. Sauvegarde obligatoire avant toute migration
> sur une base contenant des données.

## 1. Variables

Créer un fichier local non commité `.env.local` (ou `.env`) à partir de
`.env.example` :

```env
DATABASE_URL=postgres://user:password@host:5432/wasteconnect
AUTH_SECRET=...
SEED_TENANT_CODE=ENT-WASTECONNECT
SEED_TENANT_NAME=WasteConnect Pilote
# Optionnel, jamais de mot de passe par défaut :
SEED_ADMIN_EMAIL=...
SEED_ADMIN_PASSWORD=...
```

## 2. Migrations

```bash
pnpm install
pnpm db:generate     # déjà fait : 0000 + 0001_rls
pnpm db:migrate
```

La migration `0001_rls.sql` active RLS deny-by-default et les triggers
append-only. Elle doit être appliquée après la migration `0000`.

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
```

- `check:immutability` : UPDATE/DELETE sur `audit_logs` doivent être refusés.
- `check:rls` : un tenant ne doit jamais voir les données d'un autre tenant.
  Le rôle DB ne doit pas avoir `BYPASSRLS` ; sinon le test est invalide.

## 5. Règles

- Migrations **append-only** : ne jamais modifier une migration déjà appliquée.
- Sauvegarde avant chaque migration en production.
- Ne jamais partager `DATABASE_URL` entre preview et production.
- Aucun secret dans Git ; `.env.example` uniquement.
- Les rôles applicatifs doivent être non-propriétaires des tables (FORCE RLS).
