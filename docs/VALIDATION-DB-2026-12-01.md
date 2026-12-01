# Validation base de données — 01/12/2026 (RBAC multi-rôle)

**Environnement** : PostgreSQL 17.6 local (Windows), base **jetable**
`wasteconnect_rbac_test`, propriétaire `wasteconnect_app` (**non-superuser**,
sans `BYPASSRLS`).
**But** : valider la migration 0004, le RBAC DB-backed, le cumul de rôles et la
RLS des tables de liaison avant de livrer P1d.4.

---

## 1. Commandes exécutées

```bash
# Base neuve possédée par le rôle applicatif
CREATE DATABASE wasteconnect_rbac_test OWNER wasteconnect_app;

# Migrations 0000 → 0004 avec le rôle applicatif
pnpm db:migrate

# Seed en superutilisateur (bootstrap), puis runtime en rôle applicatif
SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... pnpm db:seed

pnpm db:check
pnpm auth:check
pnpm rbac:check
pnpm modules:check
pnpm build
# E2E HTTP avec le serveur Next sur le port 3101
pnpm auth:e2e
```

---

## 2. Résultats

| Contrôle | Résultat |
|---|---|
| Migration `0000` → `0004` | Appliquées (5 entrées `drizzle.__drizzle_migrations`) |
| Tables | 33 |
| Permissions | **29** |
| Rôles | 6 |
| `role_permissions` | 67 |
| `user_roles` (admin seedé) | 1 |
| RLS `user_roles` | `ENABLE` + `FORCE` |
| RLS `role_permissions` | `ENABLE` + `FORCE` |
| `check:immutability` | UPDATE/DELETE `audit_logs` refusés |
| `check:rls` | Isolation clients + `user_roles` + `role_permissions` A↔B |
| `auth:check` | Mot de passe, session, révocation, 1 session active, verrouillage |
| `rbac:check` | Admin autorisé, client refusé, **union client+support**, retrait rôle/permission **sans reconnexion**, restauration |
| `check-referentials` | CRUD admin, audit, refus client |
| `check-requests` | Création, transitions, devis, acceptation, audit, refus client |
| `pnpm build` | Vert (15 routes) |
| E2E HTTP | health 200, login 302, `/gestion` 200, pages 200, `auth.me` admin, anonyme 307 |
| Tests unitaires | **82** verts |
| CI GitHub `quality` | Vert (run `46662185122`) |
| CI GitHub `db-integration` | Vert (run `46662185122`) |

---

## 3. Preuves RBAC

- `rbac:check` affiche :
  `RBAC OK — admin autorisé, client refusé, union de rôles et permissions DB appliquées sans reconnexion.`
- Le test ajoute `support` à un utilisateur `client`, vérifie `clients.read`
  (support) et `requests.create` (client), retire `support` → refus immédiat,
  retire `clients.read` de `role_permissions` → refus immédiat, restaure → accès
  rétabli, sans nouvelle connexion.
- `check-rls` affiche :
  `RLS OK — isolation tenant vérifiée (clients, user_roles, role_permissions).`

---

## 4. Bug préexistant corrigé

`clients.list` générait `where r.client_id = "id"` dans une sous-requête
corrélée ; PostgreSQL levait `column "id" is ambiguous` à cause de `r.id`/`a.id`.
La référence est désormais qualifiée explicitement (`"clients"."id"`) dans
`apps/web/src/server/api/routers/clients.ts`.

---

## 5. Nettoyage

- Base `wasteconnect_rbac_test` supprimée après validation.
- Base locale `wasteconnect_test` resynchronisée : migration `0004` appliquée en
  superutilisateur (les tables appartiennent à `postgres`), seed exécuté
  (29 permissions, 67 `role_permissions`, `user_roles` backfillé).
- Aucun secret de test commité.
