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
| Statut | **P0 — cadrage et socle documentaire** (aucune fonctionnalité métier livrée) |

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
| `05_PLAN_IMPLEMENTATION.md` | Plan détaillé P0 → P5 |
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

```bash
pnpm install
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

Le socle applicatif est en cours de construction au P1. Les commandes ci-dessus
doivent rester vertes à chaque livraison.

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
