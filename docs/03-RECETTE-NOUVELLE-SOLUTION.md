# 03 — Recette d'une nouvelle solution (du client au marché)

> Objectif : toute nouvelle solution est créée **depuis ce template** et mise sur le
> marché avec son écosystème Genesis (plan de contrôle, portail, facturation, docs
> client) sans décision d'architecture nouvelle.

## Étape 0 — Décider (humain, 15 min)
- Nom de solution + code (`<solution>`), verticale, plan de départ officiel.
- Profil : **SaaS** (défaut) ou **Edge** (vente sans Internet → même stack auto-hébergé).
- Valider les paramètres métier par défaut avec le client (table de paramètres M-PARAMS).

## Étape 1 — Créer le dépôt depuis le template
1. `gh repo create <solution> --template <repo-template> --private` (ou copie du dossier
   + `git init`), puis `git init` → branches `main` + `preview` créées immédiatement.
2. Renommer le scope : `@template/*` → `@<solution>/*` (package.json, imports, tsconfig
   paths) ; remplir `README.md` + `AGENTS.md` du nouveau projet.
3. Branch protection sur `main` + Dependabot actif (fichiers déjà fournis).

## Étape 2 — Socle de données
1. Créer la DB : Supabase (pooler + secret key dans `.env.supabase` local) ou Neon.
2. `pnpm db:generate && pnpm db:migrate` — migrations append-only du template appliquées
   telles quelles (M-TENANT, M-AUDIT, M-PARAMS, tables RBAC…).
3. Écrire les **migrations métier** de la solution dans `packages/db`.

## Étape 3 — Brancher l'écosystème Genesis
1. PR sur `genesis-core/packages/contracts` si la verticale est nouvelle ou déjà occupée
   (extension du registre solutions/verticales).
2. Enregistrer : `platform.solutions` → `platform.customers` (`CUS-<NOM>`) →
   `platform.tenants`/`tenant_instances` (`ENT-<NOM>`) → jeton `gsc_<solution>_…` haché.
3. Renseigner les variables `GENESIS_*` sur **Preview d'abord**, gates à `0` au début.
4. Vérifier `/api/genesis/status` (M-HEALTH) et la redirection portail SSO (M-GENESIS).

## Étape 4 — Déploiement
1. Vercel : lier le repo, Root Directory déclarée, variables sur **Preview** puis Prod.
2. `ci.yml` + `verify-deployment.yml` verts. Règle de livraison active : `main` +
   `main:preview` alignés (preuve SHAs à chaque livraison).
3. Si profil Edge : script d'installation poste hôte (Next.js standalone en service
   Windows + PostgreSQL portable + HTTPS local auto-signé) — même monorepo, même schéma.

## Étape 5 — Implémenter le métier
1. Construire les modules métier dans `packages/domain` (pur, testé) + écrans.
2. Jalons avec portes GATE 1–8, matrice `PROGRESS.md` (tout ID IND/IMP tracé).
3. Rien hors CDC ; ambiguïté → `QUESTIONS.md` ; entorse charte → `DECISIONS.md`.

## Étape 6 — Durcir et prouver
1. M-SEC complet (headers, rate limiting, secrets, rotation).
2. M-BACKUP : sauvegarde quotidienne + **test de restauration prouvé** (sinon aucun SLA).
3. Perf : jeu de charge de la solution (ex. 20 000 articles / 500 tickets) → objectifs
   explicites dans le CDC.

## Étape 7 — Recette client (GO/NO-GO)
1. Scénarios de recette de bout en bout sur la machine cible (Edge) ou l'environnement
   de prod (SaaS).
2. Formation + kit client (fiche préparation, recette, PV — modèles dans les kits
   `DOC/CLIENT/` existants).
3. **Annexe fonctionnelle signée** si le périmètre fonctionnel dépasse le CDC signé.

## Étape 8 — Mise sur le marché (écosystème)
| Élément | Où |
|---|---|
| Prix officiels (installation + abonnement + sièges) | `PLAN_DEFINITIONS` uniquement — jamais de grille locale |
| Devis (validité 30 j, acompte 60 %, solde à la recette) | Kit client de la solution |
| Facturation & relances & suspension | Console Genesis (déjà implémenté) |
| Portail client + SSO | Genesis → `/api/genesis/v1/portal/sso` |
| Supervision santé & gates | M-GENESIS/M-HEALTH dans la solution |
| Documentation client | `DOC/CLIENT/` de la solution (réutiliser les modèles existants) |
| Support & maintenance | Contrat PROPOSITION (SLA non vendu sans test de restauration prouvé) |

## Checklist GO/NO-GO avant facturation
- [ ] Grille `CONFORMITE.md` : Conforme (≥ 46/54, aucun 0 bloquant)
- [ ] ADR/QUESTIONS clos ou assumés par écrit
- [ ] CI + verify-deployment verts sur `main` et `preview`
- [ ] Test de restauration prouvé daté
- [ ] Enregistrement Genesis complet (solution, customer, tenant, jeton, plan)
- [ ] Vercel **Pro** si usage facturé
- [ ] Recette client signée (PV) + annexe fonctionnelle si nécessaire
- [ ] `main` et `preview` alignés (SHAs)
