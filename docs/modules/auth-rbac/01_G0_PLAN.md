# G0 — Plan technique du socle Auth / RBAC

**Module** : Socle transverse Auth / RBAC
**Date** : 01/12/2026
**Statut** : **G0 validé** — Q-034 option A (01/12/2026)
**D0** : `docs/modules/auth-rbac/00_D0_CADRAGE.md`

---

## 1. Fichiers touchés

| Fichier | Changement |
|---|---|
| `packages/rbac/src/index.ts` | `isPermission`, `permissionsForRoles`, `canAccessAnyBackoffice` |
| `apps/web/src/server/auth/authorization.ts` | **Nouveau** : chargement rôles + permissions |
| `apps/web/src/server/auth/service.ts` | Chargement de l'autorisation au login, refus `NO_ROLE` |
| `apps/web/src/server/auth/session.ts` | Chargement à chaque validation, `role_missing` |
| `apps/web/src/server/api/trpc.ts` | `permissionProcedure` sur `ctx.permissions` |
| `apps/web/src/server/api/root.ts` | `auth.me` expose rôles + permissions effectives |
| `apps/web/src/app/gestion/layout.tsx` | Back-office sur l'union des rôles |
| `apps/web/src/app/gestion/page.tsx` | Affichage des rôles |
| `apps/web/scripts/check-rbac.ts` | Tests union, retrait rôle/permission, refus |
| `packages/rbac/tests/rbac.test.ts` | Tests des helpers |
| `packages/db/drizzle/0004_rbac_multirole.sql` | Backfill `user_roles` + RLS |
| `packages/db/drizzle/meta/_journal.json` | Entrée migration 0004 |
| `packages/db/sql/rls.sql` | Politiques `user_roles` / `role_permissions` |

Aucune migration de schéma : les tables existent déjà.

---

## 2. Migration 0004

1. Backfill `user_roles` depuis `users.role` (avant activation RLS).
2. Activer + forcer RLS sur `user_roles` et `role_permissions`.
3. Politiques `EXISTS` :
   - `user_roles` : l'utilisateur et le rôle appartiennent au tenant courant.
   - `role_permissions` : le rôle appartient au tenant courant.

Ordre impératif : backfill **avant** RLS, sinon la migration s'auto-bloque.

---

## 3. Tests d'acceptation

| Test | Vérifie |
|---|---|
| `check-rbac` admin | Admin autorisé (inchangé) |
| `check-rbac` client | Client refusé `FORBIDDEN` (inchangé) |
| `check-rbac` union | `client` + `support` → `clients.read` autorisé |
| `check-rbac` retrait rôle | Retrait de `support` → refus sans reconnexion |
| `check-rbac` retrait permission | Retrait de `clients.read` du rôle support → refus |
| `check-rbac` restaurant | État du seed restauré en `finally` |
| `check-auth` | Sessions, révocation, verrouillage (inchangé) |
| `check-requests` / `check-referentials` | Non-régression multi-rôles |
| `check-rls` | Isolation tenant (inchangé) |

---

## 4. Risques et parades

| Risque | Parade |
|---|---|
| RLS sur `user_roles` bloque le login | Backfill avant RLS + tests sous rôle applicatif |
| Perte du rôle mono-rôle existant | `users.role` toujours inclus + fallback |
| Permissions vides après migration | Seed 29 permissions + test de non-régression |
| Coût de 2 requêtes/requête protégée | Index PK existants ; mesure au pilote |
| Rôle inconnu en base | Ignoré ; aucun rôle reconnu → refus |

---

## 5. Porte G0

- [x] Schéma/migration/RLS décrits.
- [x] Routers/permissions serveur décrits.
- [x] Tests d'acceptation listés.
- [x] Impacts et risques identifiés.
- [x] G0 validé par le porteur (01/12/2026).
