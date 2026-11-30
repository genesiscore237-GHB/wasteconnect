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

## Limites

- Ce test valide le schéma et les triggers, pas les guards applicatifs (P1).
- Aucune sauvegarde/restauration n'a encore été prouvée (C14).
- Aucune donnée métier réelle n'a été créée.
