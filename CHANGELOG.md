# CHANGELOG — WasteConnect

Format : [version / phase] — date — contenu.

## [P0] — 30/11/2026

### Cadrage et identité
- Renommage du dossier `Waste-connect` → `wasteconnect` (conforme charte §2).
- Identité provisoire : code solution `wasteconnect`, verticale `dechets`,
  scope npm `@wasteconnect/*`, tenant `ENT-WASTECONNECT`.
- Décision de profil : **SaaS** (Vercel + PostgreSQL), pas de mode hors ligne.

### Bootstrap
- Copie de la structure `saas-template` : `apps/`, `packages/`, `docs/`, `.github/`,
  `package.json`, `tsconfig.base.json`, `turbo.json`, `.env.example`, `.gitignore`.
- Scope npm renommé `@template/*` → `@wasteconnect/*`.
- Ajout de la configuration ESLint, Vitest et TypeScript stricte.

### Gouvernance
- Ajout de `README.md`, `AGENTS.md`, `CONFORMITE.md`, `DECISIONS.md`, `QUESTIONS.md`,
  `PROGRESS.md`, `CHANGELOG.md`, `PLAN-IMPLEMENTATION.md`.
- Ajout de `04_AUDIT_ENVIRONNEMENT_EXISTANT.md` et `05_PLAN_IMPLEMENTATION.md`.
- Désignation du CDC maître (ADR-001) et rédaction des ADR-002→012.
- Matrice de traçabilité P0→M15 créée.

### Genesis
- Préparation de la PR `genesis-core` pour la verticale `dechets` et la solution
  `wasteconnect` (branche locale).
- Enregistrement en base, jeton de service et variables de production **non exécutés**
  (validation humaine et secrets requis).

### Socle technique (P1a)
- Monorepo pnpm/Turborepo opérationnel avec 8 packages/app.
- Packages créés : `contracts`, `domain`, `rbac`, `auth`, `genesis-connector`, `db`, `ui`, `web`.
- Schéma PostgreSQL/Drizzle : **31 tables** (tenant, identité, RBAC, audit, référentiels, demandes, missions, preuves, réception, paiements, réclamations, notifications).
- Migration `0000_spotty_scourge.sql` générée ; migration custom `0001_rls.sql` (RLS deny-by-default + triggers append-only).
- Machines à états demande/mission/paiement, éligibilité collecteur, quantités, politiques de mot de passe/session/verrouillage, RBAC pur, connecteur Genesis (contexte + gates).
- Auth : hachage **Argon2id** (OWASP), **TOTP RFC 6238**, politique 2FA par rôle.
- Application Next.js 15 : page de statut, `/api/health`, `/api/genesis/status`, contexte/SSO en 503/501 explicites, endpoint tRPC `health.ping`.
- **60 tests Vitest passent**, `pnpm typecheck` 7/7, `pnpm lint` vert, `pnpm build` Next.js vert.
- Outillage DB : seed RBAC idempotent, vérification d'immutabilité `audit_logs`, test d'isolation RLS, guide `docs/DB-SETUP.md`.
- **Validation réelle sur PostgreSQL 17.6 local** (base jetable) : 2 migrations appliquées, 31 tables, 26 permissions, 6 rôles, immutabilité UPDATE/DELETE refusée, isolation RLS vérifiée dans les deux sens. Preuves : `docs/VALIDATION-DB-2026-11-30.md`.
- PR Genesis Core **#2** ouverte : verticale `dechets` + solution `wasteconnect` + modules.
- Dépôt GitHub créé : https://github.com/genesiscore237-GHB/wasteconnect ; `main` et `preview` alignés.
- **Dépôt passé en public temporairement** pour bénéficier des minutes GitHub Actions gratuites (décision du 30/11/2026). Aucun secret dans le code ni l'historique (scan effectué) ; retour en privé prévu quand la facturation sera disponible.
- **CI verte sur `main` et `preview`** (run `46427793934` et `46427782014`), `verify-deployment` vert. Déclencheurs CI complétés : `push` sur `main` **et** `preview`, `workflow_dispatch`.

### État
- Aucune fonctionnalité métier livrée.
- `CONFORMITE.md` : verdict **Écart** (normal en P0/P1 pré-code métier).
- Prochaine étape : P1 — auth/RBAC/tenant réels, back-office et base de données.

### Non fait / bloqué
- CI GitHub verte : dépôt et workflow créés, mais jobs bloqués par la facturation GitHub Actions.
- Validation client des décisions structurantes : Q-001→Q-020.
- Maquettes des trois espaces : à produire au P1.
- Enregistrement Genesis : bloqué par validation humaine et secrets.
- Application des migrations et test RLS : nécessite une base et une validation humaine.
