# Audit — RBAC runtime vs CDC (cumul de rôles et source de vérité)

**Date** : 01/12/2026
**Statut** : **Corrigé** — Q-034 option A validée puis implémentée (P1d.4)
**Sévérité** : Moyenne à élevée (conformité CDC + risque de rework)
**Détecté par** : audit du chaînage session → permission → RLS

---

## 1. Résumé

`PROGRESS.md` (AUTH-06) et `CONFORMITE.md` (C5) indiquent « RBAC en base ».
Le contrôle serveur existe et est testé, mais **la source de vérité runtime est
la matrice statique `ROLE_PERMISSIONS`**, pas les tables `roles`,
`role_permissions` ni `user_roles`. De plus, le CDC §5.6 impose qu'une personne
ou organisation **puisse cumuler plusieurs rôles** ; le runtime ne lit qu'un
seul champ `users.role`.

Le constat initial n'a modifié aucun code. La correction a été validée
(Q-034 option A) puis implémentée le 01/12/2026 — voir §8.

---

## 2. Preuves

### 2.1 CDC (verbatim)

`01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §5.6 :

> « Une personne ou organisation peut cumuler plusieurs rôles, à condition
> que les permissions et les périmètres de données soient contrôlés. »

### 2.2 Code

- `packages/db/src/schema.ts:53` : `users.role` (varchar, un seul rôle).
- `packages/db/src/schema.ts:116-140` : `role_permissions` et `user_roles` existent.
- `packages/rbac/src/index.ts:93-139` : `ROLE_PERMISSIONS` statique.
- `apps/web/src/server/api/trpc.ts:65` : `can(ctx.user.role, permission)`.
- `apps/web/src/server/auth/service.ts:52-133` : l'authentification retourne un
  seul `user.role`.
- `packages/db/scripts/seed.ts:79-127` : le seed remplit `role_permissions` et
  `user_roles`, mais le runtime ne les consulte pas.

### 2.3 Base locale (01/12/2026)

- **29 permissions** définies dans `@wasteconnect/rbac`.
- **26 lignes** dans `permissions` en base locale : `referentials.read`,
  `requests.read.all` et `requests.create.assisted` manquent.
- Le runtime continue de fonctionner car il lit la matrice statique ; une bascule
  vers la base sans resynchronisation du seed refuserait ces permissions.

### 2.4 Constats annexes

- `packages/db/scripts/seed.ts` écrit `roles`/`role_permissions` sans
  `withTenant` : il doit donc tourner avec un rôle propriétaire/superuser
  (c'est le cas en CI). Cette exception de bootstrap n'est pas documentée.
- `user_roles` et `role_permissions` n'ont pas de `tenant_id` et ne figurent pas
  dans la liste RLS de `rls.sql` ; une politique `EXISTS` ou une colonne tenant
  sera nécessaire pour l'option A.

---

## 3. Impact

1. **Non-conformité CDC** : cumul de rôles impossible (un seul rôle par utilisateur).
2. **Fausse conformité** : « RBAC en base » est vrai pour le stockage et le seed,
   faux pour le contrôle runtime.
3. **Dérive** : une modification de `role_permissions` en base n'a aucun effet ;
   il faut redéployer le code.
4. **Dette** : ADM-02 (gestion des rôles et permissions) ne pourra pas être livré
   sur cette base.
5. **Risque de rework** : les modules collecteurs/missions vont ajouter des
   permissions et des périmètres de données.

---

## 4. Options

| Option | Contenu | Avantage | Risque |
|---|---|---|---|
| **A (recommandée)** | Lire `user_roles` + `users.role` et `role_permissions` à chaque requête ; permissions = union des rôles ; tests multi-rôles | Conforme CDC, base source de vérité | Touche auth/session/trpc/UI/tests ; ~1-2 j |
| B | Garder un seul rôle mais lire `role_permissions` en base | Corrige « en base », plus simple | Cumul de rôles toujours absent |
| C | Garder le statique mono-rôle et l'acter comme simplification MVP | Aucun code | Écart CDC à documenter, rework plus tard |

---

## 5. Recommandation

Option **A**, avant P1e, car :

- les tables existent déjà (pas de migration de schéma) ;
- les modules suivants (collecteurs, missions) dépendent des rôles/permissions ;
- le coût est borné au socle transverse, pas à un module métier.

---

## 6. Plan de correction (si A validé)

1. D0/G0 socle RBAC validé (ce document + Q-034).
2. `authenticateCredentials` et `validateSession` chargent les rôles
   (`user_roles` ∪ `users.role`) et les permissions (`role_permissions`).
3. JWT/ctx : `roles: Role[]`, `permissions: Permission[]` ;
   `permissionProcedure` vérifie la permission effective.
4. UI : libellés multi-rôles ; `canAccessBackoffice` sur l'union.
5. RLS : politiques pour `user_roles` et `role_permissions` (EXISTS sur
   `users`/`roles`) ou ajout d'une colonne `tenant_id`.
6. Seed : 29 permissions, matrice et rôles ; resynchronisation de la base locale.
7. Tests : union de rôles, retrait de permission, changement de rôle sans
   reconnexion, refus par rôle, RLS sous rôle applicatif.
8. Mise à jour `PROGRESS`, `CONFORMITE`, `CDC-TRACEABILITY`, `CHANGELOG`.

---

## 7. Décision

Q-034 option A validée le 01/12/2026.

---

## 8. Correction appliquée

- Migration `0004_rbac_multirole.sql` : backfill `user_roles` depuis `users.role`,
  RLS sur `user_roles` et `role_permissions`.
- `apps/web/src/server/auth/authorization.ts` : `loadAuthorization` lit
  `users.role` + `user_roles` et les permissions `role_permissions`.
- `authenticateCredentials` et `validateSession` chargent l'autorisation ;
  `NO_ROLE` / `role_missing` refusent les comptes sans rôle.
- `permissionProcedure` vérifie `ctx.permissions` (base), plus la matrice statique.
- UI back-office : union des rôles, libellés multiples.
- `check-rbac` : union client+support, retrait de rôle/permission sans reconnexion,
  restauration de l'état du seed.
- `check-rls` : isolation `user_roles` / `role_permissions`.
- Preuves : 82 tests, auth/rbac/modules/db:check, build, E2E HTTP sur base neuve ;
  voir `docs/VALIDATION-DB-2026-12-01.md`.
- Commit `55c5c78` ; CI `quality` + `db-integration` vertes (run `46662185122`).
