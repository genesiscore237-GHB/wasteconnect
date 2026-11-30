# Validation base de données — 30/11/2026

**Environnement** : PostgreSQL 17.6 local (Windows), base **jetable** `wasteconnect_test`.
**But** : vérifier les migrations, le seed, l'immutabilité et l'isolation RLS avant
toute connexion à une base Supabase/Neon.

## Commandes exécutées

```bash
pnpm db:migrate
pnpm db:seed
pnpm --filter @wasteconnect/db check:immutability
pnpm --filter @wasteconnect/db check:rls
```

## Résultats

| Contrôle | Résultat |
|---|---|
| Migration `0000_spotty_scourge.sql` | Appliquée |
| Migration `0001_rls.sql` | Appliquée (RLS + triggers) |
| Tables créées | **31** |
| Permissions seedées | **26** |
| Rôles seedés | **6** |
| Compte admin de test | 1 (créé avec un mot de passe local, jamais commité) |
| `UPDATE audit_logs` | **Refusé** par le trigger append-only |
| `DELETE audit_logs` | **Refusé** par le trigger append-only |
| RLS tenant A → B | Aucune fuite |
| RLS tenant B → A | Aucune fuite |

## Preuves

- `check:immutability` : « Immutabilité OK — audit_logs refuse UPDATE et DELETE ».
- `check:rls` : « RLS OK — isolation tenant vérifiée dans les deux sens ».
- Le test RLS a été exécuté avec un rôle applicatif **non-superuser** (un rôle
  `BYPASSRLS` aurait invalidé le test).

## Nettoyage

La base `wasteconnect_test` et le rôle applicatif de test ont été supprimés après
la validation. Aucun secret n'a été versionné. Pour recréer un environnement local,
suivre `docs/DB-SETUP.md` avec ses propres identifiants.

## Validation P1b — authentification et RBAC (30/11/2026)

Sur la même base de test PostgreSQL :

| Contrôle | Résultat |
|---|---|
| `auth:check` — bon/mauvais mot de passe | OK |
| Session opaque + validation en base | OK |
| 1 seule session active, révocation de la précédente | OK |
| `tokenVersion` (`token_version_mismatch`) | OK |
| Verrouillage après 5 échecs | OK |
| `rbac:check` — admin autorisé | OK |
| `rbac:check` — client refusé `FORBIDDEN` | OK |
| E2E HTTP NextAuth — login 302 | OK |
| E2E HTTP — `/gestion` avec session 200 | OK |
| E2E HTTP — `/gestion` sans session 307 → `/login` | OK |
| E2E tRPC — `auth.me` + listes référentiels | OK |
| `modules:check` — CRUD catégories/zones/destinations | OK |
| `check-requests` — client, demande, transitions, devis, acceptation | OK |
| Audit des mutations référentiels/clients/demandes | OK |
| Migration `0002_document_counters` appliquée | OK |
| Migration `0003_client_compliance` appliquée | OK |
| 7 types clients + téléphone obligatoire + contacts + adresses/zone | OK |
| Snapshot client/adresse non réécrit après modification du profil | OK |
| Auth/RBAC/modules avec rôle **non-superuser** (RLS) | OK |
| E2E HTTP login + `/gestion` + référentiels/clients/demandes sous rôle RLS | OK |
| CI `db-integration` sur PostgreSQL 17 | Vert |

La base et les comptes de test ont été supprimés après validation. Les secrets de
test n'ont jamais été commités.

## Limites

- Ce test valide le schéma, les triggers, l'auth, les guards, les clients et les
  demandes/devis, pas les missions/paiements.
- Aucune sauvegarde/restauration n'a encore été prouvée (C14).
- Aucune donnée métier réelle n'a été créée.
- Le rôle `wasteconnect_app` utilisé pour les preuves RLS est local et ne doit
  jamais être réutilisé en production avec ce mot de passe.
