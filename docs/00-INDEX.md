# docs/ — index du projet WasteConnect

> **Deux séries documentaires coexistent** :
> - **Pilotage initial** : `04_AUDIT_ENVIRONNEMENT_EXISTANT.md`,
>   `05_PLAN_IMPLEMENTATION.md`.
> - **Conception approfondie 04-06** : `04_CONCEPTION_ECOSYSTEME_ACTEURS_COMPTES_ET_ESPACES.md`,
>   `05_MOTEUR_TERRITORIAL_PUBLICATIONS_COMMUNICATION_MISE_EN_RELATION.md`,
>   `06_MARCHE_MATIERES_PRIX_TRANSACTIONS_LOGISTIQUE_TRACABILITE.md`.
>
> Les avenants `docs/06-RECADRAGE-SAAS.md` et
> `docs/07-RECADRAGE-TERRITORIAL.md` complètent cette série.

## Documents projet (racine)

| Fichier | Contenu |
|---|---|
| `00_INSTRUCTIONS_IMPLEMENTATION.md` | Méthode, interdictions, tests, livrables |
| `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` | **CDC fonctionnel maître** |
| `02_REFERENTIEL_METIER.md` | Règles de gestion, cycles de vie |
| `03_SPECIFICATIONS_UX_UI.md` | Écrans, design system, accessibilité |
| `04_AUDIT_ENVIRONNEMENT_EXISTANT.md` | Audit du point de départ (pilotage initial) |
| `04_CONCEPTION_ECOSYSTEME_ACTEURS_COMPTES_ET_ESPACES.md` | **Conception approfondie** : acteurs, comptes, organisations, activités, droits, espaces |
| `05_PLAN_IMPLEMENTATION.md` | Plan détaillé P0→P5 (pilotage initial) |
| `05_MOTEUR_TERRITORIAL_PUBLICATIONS_COMMUNICATION_MISE_EN_RELATION.md` | **Conception approfondie** : publications, zones, matching, propositions, accords |
| `06_MARCHE_MATIERES_PRIX_TRANSACTIONS_LOGISTIQUE_TRACABILITE.md` | **Conception approfondie** : matières, prix, lots, transport, pesée, traçabilité |
| `docs/06-RECADRAGE-SAAS.md` | **Avenant SaaS 01/12/2026** : vision, profils, organisations, offres, abonnements, paiements, droits, ordre |
| `docs/07-RECADRAGE-TERRITORIAL.md` | **Avenant territorial 01/12/2026** : besoins/offres, zones, matching, propositions, accords, matières, transport, MVP |
| `docs/08-PLAN-MISE-EN-OEUVRE.md` | Plan de mise en œuvre par tranches, dépendances, portes, DoD |
| `docs/09-IDENTITE-VISUELLE.md` | Palette écologique, contrastes, composants, accessibilité |
| `docs/VALIDATION-SITE-PUBLIC-2026-12-01.md` | Preuve du site public et des contrastes |
| `docs/VALIDATION-DESIGN-2026-12-02.md` | Preuve design system, prototype et audit visuel |
| `docs/screenshots/` | Captures desktop/mobile et prototype |
| `docs/modules/public-site/00_D0_CADRAGE.md` | D0 du site public de découverte |
| `docs/modules/public-site/01_G0_PLAN.md` | G0 du site public |
| `cdc.md` | Annexe technique détaillée (subordonnée, ADR-001) |
| `README.md` | Identité, démarrage, stack |
| `AGENTS.md` | Règles projet pour les agents |
| `CONFORMITE.md` | Grille C1→C24 |
| `DECISIONS.md` | ADR |
| `QUESTIONS.md` | Questions à arbitrer |
| `PROGRESS.md` | Avancement + statuts CDC-first |
| `CHANGELOG.md` | Journal |
| `PLAN-IMPLEMENTATION.md` | Plan maître groupe |
| `docs/CDC-TRACEABILITY.md` | Matrice exigence CDC → code → preuve → statut |
| `docs/CHECKLIST-MODULE.md` | Checklist D0 → G0 → audit CDC → clôture |
| `docs/modules/clients/00_D0_CADRAGE.md` | D0 du module Clients |
| `docs/modules/auth-rbac/00_D0_CADRAGE.md` | D0 du socle Auth/RBAC (multi-rôle) |
| `docs/modules/auth-rbac/01_G0_PLAN.md` | G0 du socle Auth/RBAC |
| `docs/INCIDENTS/2026-11-30-CLIENT-CDC-GAP.md` | Post-mortem écart CDC clients |
| `docs/AUDITS/2026-12-01-RBAC-RUNTIME.md` | Audit RBAC runtime (corrigé en P1d.4) |
| `docs/VALIDATION-DB-2026-12-01.md` | Preuve RBAC multi-rôle, RLS et E2E |

## Docs d'intégration du template

| Fichier | Contenu |
|---|---|
| `docs/01-ARCHITECTURE-ET-STACK.md` | Stack verrouillée, profils, conventions |
| `docs/02-MODULES-INVARIANTS.md` | Modules invariants + modules métier |
| `docs/03-RECETTE-NOUVELLE-SOLUTION.md` | Recette de création → marché |
| `docs/04-CI-CD-ET-EXPLOITATION.md` | Pipelines, livraison, maintenance |
| `docs/05-QUOTAS-FREE-TIER.md` | Quotas gratuits et garde-fous |
| `docs/DB-SETUP.md` | Migrations, seed RBAC, vérifications immutabilité/RLS |
| `docs/AUTH-SETUP.md` | NextAuth, sessions, Argon2id, TOTP, tests auth/RBAC |
| `docs/VALIDATION-DB-2026-11-30.md` | Preuve d'application des migrations, seed, immutabilité et RLS |
| `docs/DEPLOYMENTS.md` | Journal des déploiements Vercel |
| `docs/deploy-state.json` | État courant des environnements |

## Sources d'autorité externes

- `../CHARTE-CONFORMITE-NOUVEAU-PROJET.md`
- `../libracore-platform/DOC/STACK-REFERENCE.md`
- `../libracore-platform/DOC/SECURITE-ALIGNEMENT.md`
- `../libracore-platform/DOC/CHARTE-GRAPHIQUE/design-tokens.json`
- `../genesis-core/README.md`
- `../genesis-core/packages/contracts/src/index.ts`
