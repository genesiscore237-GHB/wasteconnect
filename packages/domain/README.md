# packages/domain — logique métier de la solution (partie variable)

- **Pure** : aucune dépendance d'E/S, aucune donnée réseau — testée à 100 % (Vitest,
  fast-check sur les invariants).
- Contient : règles, formules, transitions de statut, invariants métier de la solution
  (ex. CMP, créances = net − encaissé, transferts sans création d'argent).
- S'appuie sur les invariants (`packages/*`) pour auth/RBAC/audit/params/io/print/sync.
- Toute exigence générique découverte ici doit être **remontée au template** (voir
  `../../docs/04-CI-CD-ET-EXPLOITATION.md` §4) au lieu d'être dupliquée.
