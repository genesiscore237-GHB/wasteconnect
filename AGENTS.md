# AGENTS.md — WasteConnect (GENESIS CORE)

## Documentation de référence (lire en premier)

1. `../CHARTE-CONFORMITE-NOUVEAU-PROJET.md` — **norme de tout nouveau projet**
2. `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` — **CDC fonctionnel maître** (le quoi)
3. `02_REFERENTIEL_METIER.md` — règles de gestion, cycles de vie, cas limites
4. `03_SPECIFICATIONS_UX_UI.md` — apparence, écrans, accessibilité
5. `04_AUDIT_ENVIRONNEMENT_EXISTANT.md` — audit du point de départ
6. `05_PLAN_IMPLEMENTATION.md` — plan détaillé P0 → P5
7. `cdc.md` — annexe technique détaillée (subordonnée au CDC maître, ADR-001)
8. `CONFORMITE.md` / `DECISIONS.md` / `QUESTIONS.md` / `PROGRESS.md`
9. `docs/01-ARCHITECTURE-ET-STACK.md` → `docs/05-QUOTAS-FREE-TIER.md`
10. `../libracore-platform/DOC/SECURITE-ALIGNEMENT.md` — sécurité v1.1
11. `../libracore-platform/DOC/CHARTE-GRAPHIQUE/design-tokens.json` — tokens
12. `../genesis-core/README.md` + `../genesis-core/packages/contracts/src/index.ts`

En cas de conflit : décision humaine explicite > CDC maître > charte du groupe >
annexe `cdc.md` > hypothèse de travail. Toute ambiguïté va dans `QUESTIONS.md`.

## Règle CDC-first (obligatoire — incident du 30/11/2026)

Le CDC est la **spécification exécutable** du produit, pas un contexte général.

1. **Aucun code de module** avant un `docs/modules/<module>/00_D0_CADRAGE.md` contenant
   les extraits CDC **verbatim**, les types/champs/statuts/permissions, les critères
   d'acceptation et le mapping vers le schéma/API/UI/tests.
2. **Aucun code** avant validation D0 par le porteur (ou décision écrite de continuer
   sur les parties non bloquées).
3. Chaque exigence est reportée dans `docs/CDC-TRACEABILITY.md` avec preuve.
4. Toute ambiguïté va dans `QUESTIONS.md` **avant** le code. Toute simplification va
   dans `DECISIONS.md` (ADR) **avant** le code.
5. Un module suit les statuts :
   `NON COMMENCÉ` → `EN ANALYSE (D0)` → `PRÊT À IMPLÉMENTER (G0)` → `EN COURS` →
   `IMPLÉMENTÉ — À AUDITER CDC` → `CONFORME CDC` → `FAIT`.
   **`FAIT` est interdit** tant que toutes les lignes CDC du module ne sont pas
   `Conforme` avec une preuve exécutée.
6. Le porteur doit voir la fiche D0 et la matrice de traçabilité avant chaque module.

Rappel de l'incident : le module Clients avait été livré avec 2 types au lieu des
types CDC, téléphone optionnel, sans contacts/adresses/historique/snapshot. Le
post-mortem et les actions sont dans
`docs/INCIDENTS/2026-11-30-CLIENT-CDC-GAP.md`.

## Règles non négociables

- **Pile verrouillée** : Next.js 15 + tRPC 11 + Drizzle + PostgreSQL + NextAuth v5 +
  Turborepo/pnpm + TS strict. Aucune pile alternative (SQLite, Fastify, Vite) sans
  ADR validé — jamais d'implémentation silencieuse.
- **Modules invariants** : ne jamais dupliquer ni réimplémenter un module listé dans
  `docs/02-MODULES-INVARIANTS.md` ; consommer `packages/*`.
- Toute logique métier dans `packages/domain` (pure, testée, sans E/S).
- Aucune autorisation côté client : guard serveur obligatoire, refus testés par rôle.
- **RLS runtime** : toute procédure tRPC protégée et tout guard SSR (`requireSession`)
  s'exécutent avec `app.tenant_id`; tout script hors tRPC doit utiliser `withTenant`.
  Le rôle applicatif ne doit pas avoir `BYPASSRLS`.
- Aucune suppression physique de données métier : archivage ou mouvement inverse.
- Aucun secret dans Git ; `.env.example` avec placeholders uniquement.
- Aucun texte en dur (`packages/i18n/fr.json`) ; aucune couleur/taille en dur (tokens).
- Aucune ressource externe à l'exécution (CDN, polices, scripts).
- Aucune donnée de démonstration présentée comme réelle ; aucun bouton sans action.
- Aucune fonctionnalité hors CDC ; aucun `TODO`/`FIXME` dans un jalon déclaré terminé.

## Règle UX minimale (obligatoire)

Listes ≥ 10 éléments : recherche + filtres · toute mutation : bouton **Valider** qui
écrit en backend + `invalidate()` · feedback `toast()` (sonner, jamais
`alert()`/`confirm()` brut) · états loading (skeleton)/empty (phrase + action)/erreur
explicités · actions destructives confirmées et répercutées immédiatement · permissions
sincères (masquer ou désactiver, refus serveur explicité).

## Règle de livraison (obligatoire)

Après **chaque** commit sur `main` :

```bash
git push origin main
git push origin main:preview      # fast-forward, jamais de force-push
git fetch . main:preview
```

Ne **jamais** laisser `preview` derrière `main`. Preuve obligatoire : SHAs des deux
remotes dans le rapport de livraison.

## Règle absolue — déploiement Vercel

1. **Aucun déploiement Vercel sans validation humaine explicite.** Annoncer le SHA,
   le compte, le projet et le quota restant, puis attendre un oui.
2. **Push Git ≠ déploiement.** L'auto-deploy Git est désactivé.
3. **Un déploiement = un SHA commité et poussé.** Jamais d'arbre sale.
4. **Interdiction d'exécuter sans autorisation** : `vercel deploy`, `vercel --prod`,
   `vercel promote`, `vercel alias`, `vercel domains`, `vercel env`,
   `vercel git connect/disconnect`, `vercel project delete`.
5. **Ne jamais committer** `.vercel/`, tokens, fichiers d'environnement ou secrets.
6. **Un seul dépôt Git, deux projets Vercel** (preview + production).
7. **Journal obligatoire** : après déploiement, mettre à jour `docs/DEPLOYMENTS.md`
   et exécuter le smoke test (`/api/health`, `/api/genesis/status`, login, page clé).
8. **Échec de quota** : arrêter, rapporter, ne pas boucler.

## Ordre des modules

1. Un seul module est **actif** à la fois. Les autres sont **gelés**.
2. Aucun module suivant ne commence avant le **GO écrit** du module en cours.
3. Toute idée hors module actif va dans le backlog du module concerné.
4. Le socle transverse (auth, RBAC, base, déploiement, sécurité) est traité
   séparément, avec un temps borné et une justification.
5. Chaque commit fonctionnel porte le module dans son message.

## Autonomie de l'agent

Faire tout ce qui est faisable (CLI, API, scripts, migrations, tests) ; n'imposer une
action humaine qu'en dernier recours, justifiée. Actions à impact (destructrices,
production, secrets, facturation) : demander la permission, attendre le oui, puis agir.

## Portes de validation

Un module n'est **TERMINÉ** que si : périmètre couvert, parcours nominal de bout en
bout, cas d'erreur traités, permissions contrôlées côté serveur, données persistées et
cohérentes, tests pertinents exécutés, aucune régression bloquante, documentation à
jour, preuves consignées dans `PROGRESS.md`, **et toutes les lignes CDC du module
`Conforme` dans `docs/CDC-TRACEABILITY.md`**.

La checklist d'ouverture et de clôture est `docs/CHECKLIST-MODULE.md`.
