# WasteConnect — GENESIS CORE

Plateforme de gestion, de collecte et de valorisation des déchets.
Composante de l'écosystème **Genesis Core**, construite selon la
`CHARTE-CONFORMITE-NOUVEAU-PROJET.md` du groupe.

## Identité (cf. charte §2)

| Champ | Valeur |
|---|---|
| Dossier | `SAAS\wasteconnect` |
| Code solution | `wasteconnect` |
| Verticale | `dechets` — **nouvelle verticale, à enregistrer par PR sur `genesis-core`** |
| Customer / Tenant | `CUS-WASTECONNECT` / `ENT-WASTECONNECT` (provisoire, à valider) |
| Scope npm | `@wasteconnect/*` |
| Profil | **SaaS** (Vercel + PostgreSQL Supabase/Neon) — pas de profil Edge, pas de mode hors ligne métier |
| Devise / locale | FCFA sans centimes, français, `Africa/Douala` |
| Plan | `PLAN_DEFINITIONS` uniquement — mapping à valider (voir `DECISIONS.md` ADR-006) |
| Statut | **S0.2 — direction artistique, design system, page publique et prototype d'onboarding livrés, à auditer.** Socle P1d.4 conservé (auth, clients, demandes, RBAC, RLS). Conception approfondie 04-06 et recadrages SaaS/territorial à valider. |

## Périmètre produit

Trois espaces, un moteur métier centralisé :

1. **Application mobile client** — demande de collecte, devis, suivi, paiements, réclamations.
2. **PWA collecteur** — missions, acceptation/refus, intervention, preuves, incidents, réception.
3. **Back-office web** — demandes, devis, affectations, clients, collecteurs, destinations, paiements, réclamations, rapports, administration.

Le mode hors ligne métier n'est **pas** demandé. Les pertes de connexion sont gérées
explicitement, sans faux succès ni double soumission.

## Documents d'autorité

| Document | Rôle |
|---|---|
| `00_INSTRUCTIONS_IMPLEMENTATION.md` | Méthode de travail, interdictions, tests, livrables |
| `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` | **CDC fonctionnel maître** (le quoi) |
| `02_REFERENTIEL_METIER.md` | Règles de gestion, cycles de vie, cas limites |
| `03_SPECIFICATIONS_UX_UI.md` | Écrans, design system, accessibilité |
| `04_AUDIT_ENVIRONNEMENT_EXISTANT.md` | Audit du point de départ (docs-only) |
| `05_PLAN_IMPLEMENTATION.md` | Plan détaillé P0 → P5 (pilotage initial) |
| `04_CONCEPTION_ECOSYSTEME_ACTEURS_COMPTES_ET_ESPACES.md` | **Conception approfondie** : acteurs, comptes, organisations, activités, droits, espaces |
| `05_MOTEUR_TERRITORIAL_PUBLICATIONS_COMMUNICATION_MISE_EN_RELATION.md` | **Conception approfondie** : publications, zones, matching, propositions, accords |
| `06_MARCHE_MATIERES_PRIX_TRANSACTIONS_LOGISTIQUE_TRACABILITE.md` | **Conception approfondie** : matières, prix, lots, transport, pesée, traçabilité |
| `docs/06-RECADRAGE-SAAS.md` | **Avenant SaaS 01/12/2026** : vision, profils, organisations, offres, abonnements, paiements, droits, ordre |
| `docs/07-RECADRAGE-TERRITORIAL.md` | **Avenant territorial 01/12/2026** : besoins/offres, zones, matching, propositions, accords, matières, transport, MVP |
| `docs/08-PLAN-MISE-EN-OEUVRE.md` | Plan de mise en œuvre par tranches, dépendances, portes, DoD |
| `docs/09-IDENTITE-VISUELLE.md` | Palette écologique, contrastes, composants, accessibilité |
| `docs/modules/public-site/00_D0_CADRAGE.md` | D0 du site public de découverte |
| `docs/modules/public-site/01_G0_PLAN.md` | G0 du site public |
| `docs/AUTH-SETUP.md` | NextAuth, sessions, Argon2id, TOTP, tests auth/RBAC |
| `docs/DB-SETUP.md` | Migrations, seed RBAC, vérifications immutabilité/RLS |
| `docs/CDC-TRACEABILITY.md` | Matrice exigence CDC → code → preuve → statut |
| `docs/CHECKLIST-MODULE.md` | Checklist D0 → G0 → audit CDC → clôture |
| `docs/modules/clients/00_D0_CADRAGE.md` | D0 du module Clients |
| `docs/modules/auth-rbac/00_D0_CADRAGE.md` | D0 du socle Auth/RBAC (multi-rôle) |
| `docs/modules/auth-rbac/01_G0_PLAN.md` | G0 du socle Auth/RBAC |
| `docs/AUDITS/2026-12-01-RBAC-RUNTIME.md` | Audit RBAC runtime (corrigé P1d.4) |
| `docs/VALIDATION-DB-2026-12-01.md` | Preuve RBAC/RLS/E2E |
| `docs/VALIDATION-DESIGN-2026-12-02.md` | Preuve design system, prototype et audit visuel |
| `docs/INCIDENTS/2026-11-30-CLIENT-CDC-GAP.md` | Post-mortem écart CDC clients |
| `cdc.md` | Annexe technique détaillée (subordonnée au CDC maître, ADR-001) |
| `DECISIONS.md` | ADR et arbitrages |
| `QUESTIONS.md` | Questions ouvertes à décider par l'humain |
| `PROGRESS.md` | Matrice de traçabilité des exigences |
| `CONFORMITE.md` | Grille de conformité groupe (0→3) |
| `CHANGELOG.md` | Journal des livraisons |
| `PLAN-IMPLEMENTATION.md` | Plan maître groupe (P0 → P5) |
| `AGENTS.md` | Règles projet pour tout agent |
| `docs/` | Docs d'intégration du template (01→05) |

## Stack verrouillée

- TypeScript strict, Turborepo + pnpm, scope `@wasteconnect/*`
- Next.js 15 App Router + React 19
- tRPC 11 + Zod, validation serveur
- NextAuth v5 + session en base, `tokenVersion`, 1 session active
- PostgreSQL + Drizzle, migrations append-only
- Tailwind 4 + Radix + tokens Genesis + sonner
- Vitest + Playwright
- CI GitHub Actions : `ci`, `verify-deployment`, `backup-db`, Dependabot

**Interdits** : SQLite, Fastify, React+Vite, tout ORM autre que Drizzle,
ressources externes à l'exécution (CDN, polices, scripts).

## Démarrage

### 1. Environnement local

Créer **`apps/web/.env.local`** à partir de `.env.example` et renseigner :

```env
DATABASE_URL=postgres://user:password@host:5432/wasteconnect
AUTH_SECRET=REPLACE_WITH_32_CHARACTERS_MINIMUM
AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
GENESIS_TENANT_CODE=ENT-WASTECONNECT
```

### 2. Base et compte admin

```bash
pnpm install
pnpm db:migrate
SEED_ADMIN_EMAIL=admin@example.cm \
SEED_ADMIN_PASSWORD='UnMotDePasseFort!2026' \
SEED_TENANT_CODE=ENT-WASTECONNECT \
pnpm db:seed
```

Aucun mot de passe par défaut n'est créé.

### 3. Lancer

```bash
pnpm dev
```

- `/` : page de statut
- `/login` : connexion
- `/gestion` : back-office protégé (redirige vers `/login` sans session)
- `/gestion/referentiels` : catégories, zones, destinations (recherche, audit, permissions)
- `/gestion/clients` : 7 types CDC, filtres, contacts et lieux de collecte
- `/gestion/clients/[id]` : fiche client, contacts, adresses, historique
- `/gestion/demandes` : demandes, statuts, devis, acceptation/refus
- `/gestion/demandes/[id]` : détail avec snapshot client/adresse
- `/api/health`, `/api/genesis/status`

### 4. Vérifications

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm auth:check   # base requise
pnpm rbac:check   # base requise
pnpm modules:check # base requise (référentiels + clients/demandes/devis)
pnpm auth:e2e     # serveur de dev + base requise
```

La CI exécute `quality` (lint/typecheck/tests/build) et `db-integration`
(PostgreSQL 17 : migrations, seed, auth, RBAC, immutabilité, RLS).

## Règle de livraison

Après **chaque** commit sur `main` :

```bash
git push origin main
git push origin main:preview
git fetch . main:preview
```

Ne jamais laisser `preview` derrière `main`. Preuve = SHAs des deux remotes.

## Règle de déploiement Vercel

Aucun déploiement Vercel sans validation humaine explicite (SHA, compte, projet,
quota restant annoncés). Un push Git ne déclenche pas de déploiement : l'auto-deploy
est désactivé. Voir `AGENTS.md`.
