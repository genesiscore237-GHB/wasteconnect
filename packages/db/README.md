# packages/db — schéma Drizzle + migrations append-only

- PostgreSQL uniquement (Supabase pooler ou Neon ; profil edge = PostgreSQL portable).
- Migrations **append-only** versionnées ; jamais de migration destructive.
- Tables invariantes fournies : tenant, utilisateurs/sessions, rôles/permissions,
  paramètres, journal d'audit (ajout seul, déclencheurs), outbox, sauvegardes, lots
  d'import, notifications, pièces jointes.
- Interdiction `UPDATE`/`DELETE` sur registres (M-AUDIT, outbox, mouvements) par
  déclencheurs de base de données.
- Montants entiers XAF ; horodatages serveur, fuseau `Africa/Douala`.
