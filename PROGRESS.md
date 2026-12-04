# PROGRESS.md — Matrice de traçabilité WasteConnect

> Source de vérité de l'avancement. Aucune fonctionnalité n'est “TERMINÉE” sans preuve.
> Statuts : `NON COMMENCÉ` · `EN ANALYSE (D0)` · `PRÊT À IMPLÉMENTER (G0)` ·
> `EN COURS` · `IMPLÉMENTÉ — À AUDITER CDC` · `CONFORME CDC` · `FAIT` · `BLOQUÉ` · `N/A`.
>
> **Règle CDC-first (30/11/2026)** : aucune ligne ne passe à `FAIT` sans entrée
> correspondante `Conforme` dans `docs/CDC-TRACEABILITY.md` et preuve exécutée.
> Chaque nouveau module commence par `docs/modules/<module>/00_D0_CADRAGE.md` et
> une validation D0. Voir `docs/CHECKLIST-MODULE.md` et
> `docs/INCIDENTS/2026-11-30-CLIENT-CDC-GAP.md`.
>
> Dernière mise à jour : 03/12/2026 (C1–C4 et première tranche de la réception
> à destination ; preuves M-FILES et parcours complets restant à livrer).
>
> **Recadrages SaaS, territorial et conception approfondie (01/12/2026)** : la
> vision produit est en cours de validation dans `docs/06-RECADRAGE-SAAS.md`,
> `docs/07-RECADRAGE-TERRITORIAL.md` et la série
> `04_CONCEPTION_ECOSYSTEME_ACTEURS_COMPTES_ET_ESPACES.md`,
> `05_MOTEUR_TERRITORIAL_PUBLICATIONS_COMMUNICATION_MISE_EN_RELATION.md`,
> `06_MARCHE_MATIERES_PRIX_TRANSACTIONS_LOGISTIQUE_TRACABILITE.md`.
> Les tranches de présentation publique et de design system (S0.1/S0.2) ont été
> autorisées par le porteur ; les modules SaaS/territoriaux restent suspendus aux
> décisions D1→D16, T1→T15 et aux registres 04-06.

## S0 — Recadrage SaaS / territorial (nouveau)

| ID | Exigence | Source | Statut | Preuve / note |
|---|---|---|---|---|
| S0-01 | Plan de mise en œuvre | 04-06 | FAIT | `docs/08-PLAN-MISE-EN-OEUVRE.md` |
| S0-02 | Direction artistique et design system | 03, 09 | IMPLÉMENTÉ — À AUDITER | `docs/09-IDENTITE-VISUELLE.md`, tokens, composants, captures |
| S0-03 | Site public de découverte | 04, 05, 07 | IMPLÉMENTÉ — À AUDITER | Première version `apps/web/src/app/page.tsx` et `docs/screenshots/` ; remplacée visuellement par S0-08 |
| S0-04 | D0/G0 site public | Checklist | FAIT | `docs/modules/public-site/00_D0_CADRAGE.md`, `01_G0_PLAN.md` ; amendés S0.4/S0.6 pour `/app`, `MobileNav`, absence de chiffres |
| S0-05 | Prototype onboarding mobile | 04, 05 | IMPLÉMENTÉ — À AUDITER | `/prototype/onboarding`, 5 étapes, sans serveur, `noindex` |
| S0-06 | Audit visuel et responsive | 03 | IMPLÉMENTÉ — À AUDITER | Chrome headless + CDP, 390/390 et 1440/1425, captures |
| S0-07 | Prototype application mobile — 6 écrans planche 1 | Planches 1-3 | IMPLÉMENTÉ — À AUDITER | `/app` (accueil, besoin, explorer, détail, collecteurs, proposition) + activités/messages/profil ; D0/G0 `docs/modules/app-mobile/` ; données fictives signalées ; `noindex` ; lint/typecheck/test/build verts ; `docs/RAPPORT-PROTOTYPE-MOBILE-2026-12-02.md` |
| S0-08 | Landing publique alignée planche 3 | Planche 3 | IMPLÉMENTÉ — À AUDITER | `apps/web/src/app/page.tsx`, `CityBinIllustration`, `MobileNav` ; **chiffres retirés** et trois piliers sans chiffres ; section Territoire ; D0/G0 public-site amendés ; captures `docs/screenshots/landing-2026-12-02/` ; `docs/RAPPORT-LANDING-2026-12-02.md` |
| S0-09 | Audit d’écart S0.3/S0.4 vs CDC/UX/AGENTS | AGENTS, CDC | IMPLÉMENTÉ — À AUDITER | `docs/AUDIT-CONFORMITE-S0.3-S0.4.md` ; 10 P0, 10 P1, 6 P2 ; questions Q-040→Q-045 ; corrections S0-10 |
| S0-10 | Corrections post-audit P0/P1 | S0-09 | IMPLÉMENTÉ — À AUDITER | ADR-020, D0/G0 app-mobile, D0/G0 public-site, stats retirés, section Territoire, tailles tokens, cibles 44 px ; lint/typecheck/test/build verts ; captures mises à jour |
| S0-11 | I18n — package et landing | M-I18N | IMPLÉMENTÉ — À AUDITER | `packages/i18n/fr.json`, `@wasteconnect/i18n` ; landing `/` externalisée ; données de démonstration encore à migrer ; lint/typecheck/test/build verts |
| S0-12 | I18n — UI et données du prototype `/app` | M-I18N | IMPLÉMENTÉ — À AUDITER | Composants/pages `/app` migrés vers `fr.app` ; `lib/demo.ts` lit `fr.app.demo` ; pages back-office/login hors périmètre encore à migrer |

> **S0.1→S0.6 — limites** : présentation et prototype uniquement. Aucune
> inscription, aucun tarif, aucune recherche/publication réelle, aucun paiement.
> Les données fictives du prototype `/app` sont explicitement signalées par un
> bandeau « Démonstration — données fictives » et ne doivent jamais être
> présentées comme réelles. Les corrections S0-10 ont retiré les chiffres de la
> landing, ajouté la section Territoire, créé les D0/G0 de `/app` et aligné la
> direction dans `ADR-020`/`03`. Restent ouverts : i18n des pages legacy,
> audit AA complet, backend/guards/RLS et assets définitifs. Les modules
> SaaS/territoriaux ne sont pas démarrés.

## C1 — Application mobile client (CDC §8)

| ID | Exigence | Source | Statut | Preuve / note |
|---|---|---|---|---|
| C1-01 | D0 application client | CDC §8.1–8.5, UX §4 | FAIT | `docs/modules/client-app/00_D0_CADRAGE.md` ; validé le 03/12/2026 |
| C1-02 | G0 application client | Checklist §2 | FAIT | `docs/modules/client-app/01_G0_PLAN.md` ; validé le 03/12/2026 |
| C1-03 | Validation porteur D0/G0 | Porte D0/G0 | FAIT | GO explicite du 03/12/2026 ; Q-046→Q-053 tranchées |
| C1-04 | Espace `/espace-client` + 4 onglets | CDC §8, UX §4 | FAIT (MVP) | Layout guard, navigation 4 onglets, i18n `fr.clientApp` ; E2E Chrome |
| C1-05 | Accueil et suivi | CDC §8.2, §8.4 | FAIT (MVP) | Demande en cours, historique récent, alertes, statut, historique ; E2E accueil/détail |
| C1-06 | Demande en 5 étapes | CDC §8.3 | FAIT (MVP) | Lieu, catégories, quantité, créneau préféré, vérification, référence serveur ; E2E 5 étapes |
| C1-07 | Proposition | CDC §8.4 | FAIT (MVP) | Montant, conditions, validité, accepter/refuser ; test d’intégration + E2E Chrome |
| C1-08 | Aide/réclamation et profil | CDC §8.1, §8.5 | FAIT (MVP) | Signalement, coordonnées éditables, lieux, préférences, mentions ; E2E profil |
| C1-09 | Sécurité client | CDC §8, Charte §5 | FAIT (socle) | `clientProcedure`, mono-client, ownership A→B, activation admin, RLS |
| C1-10 | Migration historique | G0 §5 | FAIT | `0005_tiresome_layla_miller.sql`, append-only, audit et RLS vérifiés |
| C1-11 | Preuves d’intégration | G0 §7 | FAIT | `check-requests` + `db:check` + E2E Chrome local + E2E navigateur en CI |
| C1-12 | Activation portail admin | Q-047 | FAIT (MVP) | `clients.portalUsers.link/unlink`, fiche client, test liaison/déliaison |

> **Règle** : aucun module ne passe `FAIT` avant toutes ses lignes CDC
> `Conforme` avec preuve exécutée. Le prototype marketplace `/app` reste
> distinct. Le router tRPC est `clientApp` (ADR-021).

**Preuves C1 exécutées le 03/12/2026** :

- Code `374da50` ; `main`, `origin/main`, `preview` et `origin/preview`
  alignés sur `374da50` (qualité + intégration DB + migrations 0006→0009
  + E2E navigateur/axe CI).
- `pnpm lint` : vert.
- `pnpm typecheck` : 8 packages verts.
- `pnpm test` : 101 tests verts, dont 11 contrats `client-app`, 3 contrats
  collecteurs, la matrice RBAC paiements et 4 tests du cycle de réclamation.
- `pnpm build` : vert, routes `/espace-client`, `/login/continue` et enfants.
- `pnpm modules:check` (rôle applicatif non-superuser) : collecteurs
  (création, fiche, catégories/zones, doublon, refus client), missions
  (éligibilité, affectation, doublon, réception, unicité), PWA collecteur
  (liste, ownership, acceptation, transition), création portail, devis,
  réclamation, profil, paiement déclaré/rapproché, activation/déliaison
  portail, ownership A→B, refus sans liaison et multi-client.
- E2E navigateur complémentaires : acceptation de devis, déclaration de
  paiement et création de signalement vérifiées dans Chrome, sans erreur
  console.
- Audit axe-core WCAG 2A/AA dans l’E2E CI : **0 violation** sur accueil,
  liste, vérification de demande, détail, aide et profil.
- `pnpm db:check` : `audit_logs` et `request_status_history` refusent
  UPDATE/DELETE ; isolation RLS `request_status_history` A↔B vérifiée.
- Smoke HTTP local : login client → `/espace-client` et 5 pages en 200,
  `clientApp.me` et `clientApp.requests.listMine` répondent.
- E2E navigateur Chrome 390×844 (Playwright) : accueil, liste, demande en
  5 étapes avec référence `DEM-…`, détail, aide, profil éditable, devis accepté
  et paiement déclaré ; **0 débordement horizontal**, **0 cible < 44 px**,
  aucune erreur console.
- Alertes in-app : lecture filtrée par utilisateur et marquage comme lue testés
  dans `check-requests`.
- CI GitHub : `quality` + `db-integration` verts sur `main` et `preview`
  (runs `47333073917` et `47333083507`, commit `374da50`). L’E2E navigateur
  Chrome + axe AA, les tests collecteurs, missions, réception, paiements,
  réclamations, notifications, rapports et PWA collecteur sont exécutés en CI.
- Réception à destination : `pnpm build` expose `/gestion/receptions` et
  `/gestion/receptions/[id]` ; `check-missions` couvre création, quantité,
  motif obligatoire, catégories destination, unicité, audit
  `RECEPTION_CREATED`/`RECEPTION_UPDATED`, correction, verrouillage d’une
  réception confirmée, validation de mission et refus client.
- E2E navigateur réception (Chrome 1440×900, CI) : login admin, création,
  toast, liste et fiche ; fixture `seed-reception-e2e.ts`.
- E2E navigateur paiement (Chrome 1440×900, CI) : login admin, filtre,
  confirmation de rapprochement et statut « Rapproché » ; fixture
  `seed-payment-e2e.ts`.
- Référentiel destinations : catégories acceptées configurables dans
  `/gestion/referentiels`, testées par `check-referentials`.
- Paiements : `check-requests` couvre déclaration client, liste back-office,
  rapprochement manuel, partiel, rejet motivé, reçu, export CSV, audit
  `PAYMENT_RECONCILED`/`PAYMENT_PARTIAL_CONFIRMED`/`PAYMENT_REJECTED`/
  `PAYMENTS_EXPORTED` et retour du statut au client. Migration `0009`
  appliquée en CI.
- Réclamations : `check-requests` couvre liste back-office, affectation,
  priorité, transitions, résolution obligatoire, clôture, réouverture motivée,
  audit et refus client. Migration `0006_optimal_reaper.sql` appliquée en CI.
- E2E navigateur réclamation (Chrome 1440×900, CI) : prise en charge,
  priorité haute, catégorie, démarrage, résolution et clôture ; fixture
  `seed-complaint-e2e.ts`.
- Réclamations : catégorie normalisée et notes internes ajoutées (migration
  `0008`), avec auteur/date et audit.
- Notifications in-app : mission acceptée, paiement rapproché, réclamation
  et réception testés. Migration `0007` ajoute `event_key` et l’anti-doublon,
  testé sur le paiement.
- Rapports : `check-reports` vérifie les totaux par statut, les montants
  séparés, les réclamations ouvertes et les quantités par unité.
- Restent : preuves binaires M-FILES, paiements partiels/rejetés, reçus,
  exports, rémunération, catégories/notes/SLA des réclamations.

## C2 — Collecteurs et prestataires

| ID | Exigence | Source | Statut | Preuve / note |
|---|---|---|---|---|
| COL-01 | Fiche liée à un utilisateur existant | CDC §5.2, §10.5 | FAIT (backend + liste) | `collectors.create`, recherche e-mail, rôle collector |
| COL-02 | Activation / suspension | CDC §10.5 | FAIT (MVP) | `collectors.update` + fiche détail |
| COL-03 | Catégories acceptées actives | CDC §5.2 | FAIT (backend) | validation `collectorCategories` |
| COL-04 | Zones actives | CDC §5.2 | FAIT (backend) | validation `collectorZones` |
| COL-05 | Capacité kg | CDC §10.5 | FAIT (backend) | schéma Zod + colonne |
| COL-06 | Disponibilité contrôlée | CDC §10.5 | FAIT (backend) | `available/unavailable/busy` |
| COL-07 | Documents vérifiés | CDC §10.5 | EN COURS | champ + audit ; vérification documentaire à faire |
| COL-08 | Liste, recherche, filtres | CDC §10.5 | FAIT (MVP) | `/gestion/collecteurs` |
| COL-09 | Historique des missions | CDC §10.5 | FAIT (MVP) | fiche détail + `collectors.byId` |
| COL-10 | Permissions back-office | CDC §10.5 | FAIT | `collectors.read/write`, refus client testé |
| COL-11 | Audit des mutations | Charte M-AUDIT | FAIT | `COLLECTOR_CREATED/UPDATED` |
| COL-12 | Statut serveur, pas de faux profil | CDC §10.5 | FAIT (socle) | statuts lus en base |

> **D0/G0** : `docs/modules/collectors/00_D0_CADRAGE.md` et
> `01_G0_PLAN.md` — GO porteur du 03/12/2026. Module `EN COURS`, fiche détail
> et vérification documentaire à finaliser.

## C3 — Missions et affectations

| ID | Exigence | Source | Statut | Preuve / note |
|---|---|---|---|---|
| MIS-01 | Planification et création d’une mission | CDC §6.1 | FAIT (backend + UI) | affectation depuis la demande + liste |
| MIS-02 | Affectation compatible | Réf. §6 | FAIT | `evaluateCollectorEligibility` + test |
| MIS-03 | Acceptation / refus collecteur | CDC §7.3 | NON COMMENCÉ | PWA collecteur à livrer |
| MIS-04 | Refus, motif et réaffectation | Réf. §6 | EN COURS | motif d’affectation enregistré ; réaffectation à faire |
| MIS-05 | Déroulement d’intervention | CDC §7.3 | NON COMMENCÉ | dépend de la PWA collecteur |
| MIS-06 | Incidents | CDC §4.9 | NON COMMENCÉ | |
| MIS-07 | Preuves de collecte | CDC §4.8 | NON COMMENCÉ | module preuves à livrer |
| MIS-08 | Collecte partielle / échouée | Réf. §7 | NON COMMENCÉ | dépend du déroulement |

> **D0/G0** : `docs/modules/missions/00_D0_CADRAGE.md` et `01_G0_PLAN.md` —
> GO porteur du 03/12/2026. Module `EN COURS`, affectation back-office livrée ;
> exécution collecteur et preuves restent à faire.

## C4 — PWA collecteur

| ID | Exigence | Source | Statut | Preuve / note |
|---|---|---|---|---|
| PWA-COL-01 | Espace authentifié `/espace-collecteur` | CDC §9.1 | FAIT (MVP) | layout + `collectorProcedure` |
| PWA-COL-02 | Missions du collecteur uniquement | CDC §9.2–9.3 | FAIT (backend + UI) | `listMine` + ownership |
| PWA-COL-03 | Détail mission | CDC §9.3 | FAIT (MVP) | lieu, créneau, catégories, consignes |
| PWA-COL-04 | Acceptation | CDC §9.3 | FAIT (MVP) | test `check-collector-app` |
| PWA-COL-05 | Refus avec motif | CDC §9.3 | FAIT (MVP) | formulaire + serveur |
| PWA-COL-06 | Progression | CDC §9.3 | EN COURS | transitions de base ; preuves/réception à faire |
| PWA-COL-07 | Profil, zones, catégories, capacité | CDC §9.1 | FAIT (MVP) | `/espace-collecteur/profil` |
| PWA-COL-08 | Confidentialité | CDC §17 | FAIT (MVP) | ownership mission testé |
| PWA-COL-09 | Pas de faux succès | CDC §14 | FAIT (socle) | statut après réponse serveur |
| PWA-COL-10 | Accessibilité/i18n | UX | EN COURS | 44 px et i18n ; audit axe à ajouter |

> **D0/G0** : `docs/modules/collector-pwa/00_D0_CADRAGE.md` et
> `01_G0_PLAN.md` — GO porteur du 03/12/2026. Module `EN COURS` : preuves,
> réception, incidents et E2E navigateur restent à livrer.

## P0 — Cadrage et fondations documentaires

| ID | Exigence | Source | Statut | Preuve / note |
|---|---|---|---|---|
| P0-01 | Dossier renommé `wasteconnect` (minuscule, un mot) | Charte §2 | FAIT | Renommage effectué le 30/11/2026 |
| P0-02 | Bootstrap monorepo depuis `saas-template` | Charte §3.0 | FAIT | Structure, CI, docs, package.json |
| P0-03 | Docs obligatoires du groupe | Charte §9 | FAIT | `README`, `AGENTS`, `CONFORMITE`, `DECISIONS`, `QUESTIONS`, `PROGRESS`, `CHANGELOG`, `PLAN-IMPLEMENTATION`, `.env.example` |
| P0-04 | Audit du point de départ | `00_INSTRUCTIONS` §2 | FAIT | `04_AUDIT_ENVIRONNEMENT_EXISTANT.md` |
| P0-05 | Plan d'implémentation P0→P5 | `00_INSTRUCTIONS` §6 | FAIT | `05_PLAN_IMPLEMENTATION.md` + `PLAN-IMPLEMENTATION.md` |
| P0-06 | CDC maître désigné | ADR-001 | FAIT | `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` |
| P0-07 | ADR de cadrage | Charte §11 | FAIT | ADR-001→012 dans `DECISIONS.md` |
| P0-08 | Registre des questions ouvertes | `00_INSTRUCTIONS` §4 | FAIT | `QUESTIONS.md` Q-001→Q-030 |
| P0-09 | Dépôt Git local + branches `main`/`preview` | Charte §8 | FAIT | `main` et `preview` alignés sur `14d1b47` |
| P0-10 | Dépôt GitHub + CI verte | Charte §8 | FAIT | Repo public temporaire ; CI verte sur `main` et `preview` (runs `46427793934`, `46427782014`) |
| P0-11 | Identité Genesis (solution, verticale, CUS/ENT, jeton) | Charte §6 | EN COURS | PR #2 ouverte ; enregistrement DB bloqué par validation humaine |
| P0-12 | PR `genesis-core` verticale `dechets` | Charte §6.1 | FAIT | PR #2 : https://github.com/genesiscore237-GHB/genesis-core/pull/2 (non mergée) |
| P0-13 | Maquettes des 3 espaces validées | CDC §12 | NON COMMENCÉ | À produire au P1 |
| P0-14 | Validation client des décisions structurantes | `00_INSTRUCTIONS` §4 | BLOQUÉ | Q-001→Q-020 |

## P1a — Socle technique initial

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| P1-01 | Monorepo pnpm/Turborepo + TS strict + scope | Charte §3 | FAIT | `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json` |
| P1-02 | Contrats Zod partagés | Charte §3 | FAIT | `packages/contracts/src/index.ts` |
| P1-03 | Machines à états et règles pures | `02_REFERENTIEL_METIER` | FAIT | `packages/domain/src/*` + 25 tests |
| P1-04 | RBAC pur + permissions | Charte §5 | FAIT | `packages/rbac/src/index.ts` + 7 tests |
| P1-05 | Politiques auth (mot de passe, verrouillage, session) | Charte §5 | FAIT | `packages/auth/src/*` + Argon2id/TOTP, 19 tests |
| P1-06 | Connecteur Genesis (contexte, gates) | Charte §6 | FAIT | `packages/genesis-connector/src/*` + 9 tests |
| P1-07 | Schéma PostgreSQL/Drizzle 33 tables | Charte §3 | FAIT | `packages/db/src/schema.ts` |
| P1-08 | Migrations append-only + RLS/triggers | Charte §5/§7 | FAIT | `0000_spotty_scourge.sql`, `0001_rls.sql` appliquées sur PostgreSQL 17 |
| P1-09 | Application Next.js + health/status/tRPC | Charte §3 | FAIT (socle) | `apps/web` ; build vert |
| P1-10 | Tests unitaires exécutés | Charte §3 | FAIT | 82 tests Vitest verts |
| P1-11 | CI locale (lint/typecheck/test/build) | Charte §8 | FAIT | commandes vertes le 30/11/2026 |
| P1-12 | CI GitHub + `main`/`preview` | Charte §8 | FAIT | CI verte sur les deux branches + `verify-deployment` vert |
| P1-16 | Seed RBAC idempotent | Charte §5 | FAIT | 29 permissions, 6 rôles, 67 role_permissions, 1 admin de test (base jetable) |
| P1-17 | Vérifications immutabilité + RLS | Charte §5/§7 | FAIT | UPDATE/DELETE refusés ; isolation A↔B vérifiée (preuve `docs/VALIDATION-DB-2026-11-30.md`) |
| P1-18 | Validation schéma sur PostgreSQL 17 local | Charte §3 | FAIT | 33 tables, migrations appliquées, base jetable nettoyée |
| P1-13 | Auth NextAuth + session DB réelle | Charte §5 | FAIT | `apps/web/src/auth.ts`, service, `auth:check`, E2E HTTP |
| P1-14 | RBAC persisté + guards serveur | Charte §5 | FAIT | `permissionProcedure` lit les permissions en base, `admin.ping`, `rbac:check` (client → FORBIDDEN, union de rôles) |
| P1-15 | RLS appliquée et testée sur base | ADR-004 | FAIT | `check-rls.ts` + CI `db-integration` |
| P1-19 | Login + back-office protégé | CDC §5 | FAIT | `/login`, `/gestion`, déconnexion avec révocation |
| P1-20 | Test d'intégration auth | Charte §5 | FAIT | `apps/web/scripts/check-auth.ts` |
| P1-21 | Test d'intégration RBAC | Charte §5 | FAIT | `apps/web/scripts/check-rbac.ts` |
| P1-22 | Test E2E HTTP auth | Charte §5 | FAIT | `apps/web/scripts/e2e-auth-http.mjs` |
| P1-23 | CI PostgreSQL intégrée | Charte §8 | FAIT | `db-integration` vert : migrations, seed, auth, RBAC, immutabilité, RLS (runs `46439026527`, `46439042538`) |
| P1-24 | Router référentiels + audit | CDC §5.15 | FAIT | `referentials.ts` : catégories, zones, destinations, audit |
| P1-25 | UI référentiels | Charte §4.2 | FAIT | `/gestion/referentiels` : recherche, formulaires, toasts, états |
| P1-26 | Test d'intégration référentiels | Charte §5 | FAIT | `check-referentials.ts` : CRUD admin, audit, refus client |
| P1-27 | Back-office staff-only | Charte §5 | FAIT | `canAccessBackoffice`, clients/collecteurs redirigés |
| P1-28 | Clients & organisations | CDC §5.9 | FAIT | Router + UI `/gestion/clients`, audit, recherche |
| P1-29 | Demandes de collecte | CDC §5.5 | FAIT (socle) | Router + UI `/gestion/demandes`, transitions serveur |
| P1-30 | Devis | CDC §5.6 | FAIT | Création, envoi, acceptation/refus assistés, audit |
| P1-31 | Compteur documentaire | Charte §7 | FAIT | `document_counters` + `DEM-AAAA-NNNN` transactionnel |
| P1-32 | Test d'intégration demandes | Charte §5 | FAIT | `check-requests.ts` |
| P1-33 | E2E pages clients/demandes | Charte §8 | FAIT | `e2e-auth-http.mjs` : pages 200 + tRPC |
| P1-34 | Types clients CDC (7) + téléphone obligatoire | CDC §5.9 | FAIT | `CLIENT_TYPES`, Zod, UI, migration 0003 |
| P1-35 | Contacts multiples + préférence notification | CDC §3.10 | FAIT | `client_contacts`, notification_preference, fiche client |
| P1-36 | Adresses multiples + zone/accès/contact | CDC §5.9 | FAIT | `addresses.zone_id`, instructions, contact sur place |
| P1-37 | Fiche client + historique | UX §6.7 | FAIT | `/gestion/clients/[id]` |
| P1-38 | Filtres type/statut/zone + compteurs | UX §6.7 | FAIT | Liste clients : filtres, demandes, dernière activité |
| P1-39 | Snapshot client/adresse dans la demande | Réf. §4.2 | FAIT | Colonnes snapshot + test de non-réécriture |
| P1-40 | RLS runtime sous rôle non-superuser | Charte §5 | FAIT | `app.tenant_id` par transaction + guard SSR `withTenant` + tests CI app role + E2E HTTP |
| P1-41 | RBAC DB-backed + cumul de rôles | CDC §5.6 | FAIT | `loadAuthorization`, `user_roles`/`role_permissions`, migration `0004`, `check-rbac` union + retrait immédiat ; CI `46662185122` |

> **P1d.1 — Clients** : `CONFORME CDC` sur le périmètre MVP (7 types, téléphone
> obligatoire, contacts, adresses/zone, fiche, snapshot). Restent explicitement
> hors périmètre : paiements/réclamations dans la fiche, documents contractuels,
> portail multi-utilisateurs. Voir `docs/CDC-TRACEABILITY.md`.
> **P1e** ne commence qu'après D0 `collectors` + `missions`.
>
> **Audit RBAC (01/12/2026)** : **corrigé en P1d.4** — le contrôle runtime lit
> `users.role` + `user_roles` et les permissions `role_permissions` à chaque
> requête ; migration `0004` et RLS des tables de liaison. Voir
> `docs/AUDITS/2026-12-01-RBAC-RUNTIME.md` et `docs/VALIDATION-DB-2026-12-01.md`.
> Le D0 de P1e peut démarrer.

## M01 — Authentification et accès

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| AUTH-01 | Connexion email/mot de passe, messages génériques | CDC §6 | FAIT | NextAuth credentials + `/login` + E2E |
| AUTH-02 | Session en base, 1 seule active, révocation, `tokenVersion` | Charte §5 | FAIT | `sessions`, `auth:check`, `tokenVersion`, logout |
| AUTH-03 | Verrouillage après 5 échecs, journalisation | Charte §5 | EN COURS | Verrouillage testé ; audit des tentatives à brancher |
| AUTH-04 | TOTP pour rôles sensibles / accès distant | Charte §5 | EN COURS | Module RFC 6238 + politique ; enrollment/flux login à faire |
| AUTH-05 | Réinitialisation de mot de passe sécurisée | CDC §11 | NON COMMENCÉ | |
| AUTH-06 | RBAC en base + `can()` serveur | Charte §5 | FAIT | Rôles `users.role` + `user_roles`, permissions `role_permissions` lues à chaque requête ; `permissionProcedure`, refus testé ; cumul de rôles CDC §5.6 (P1-41) |
| AUTH-07 | Isolation par tenant et périmètre | ADR-004 | FAIT | `tenant_id` + RLS + contexte serveur |

## M02 — Référentiels

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| REF-01 | Catégories de déchets activables | CDC §5.15 | FAIT | CRUD + UI + audit + test `modules:check` |
| REF-02 | Zones de service | CDC §5.15 | FAIT | CRUD + UI + audit |
| REF-03 | Points de dépôt et destinations | CDC §5.11 | FAIT (socle) | CRUD + UI ; liaison catégories↔destinations à compléter |
| REF-04 | Collecteurs et prestataires | CDC §5.10 | EN COURS (C2) | Profil, catégories/zones, capacité, liste et API ; fiche détail à finaliser |
| REF-05 | Tarifs et conditions | CDC §5.6 | NON COMMENCÉ | |
| REF-06 | Paramètres système + historique | Charte M-PARAMS | NON COMMENCÉ | |

## M03 — Clients et organisations

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| CLI-01 | Compte client (particulier/organisation) | CDC §3.1 | FAIT | 7 types CDC/référentiel, téléphone obligatoire, préférence notification |
| CLI-02 | Organisations et rattachement des utilisateurs | CDC §5.9 | FAIT (socle) | Type organisation, contacts multiples, lieux multiples ; portail multi-utilisateurs à faire |
| CLI-03 | Adresses et lieux de collecte | CDC §3.4 | FAIT | Carnet d'adresses avec zone, accès et contact sur place |
| CLI-04 | Historique des demandes | CDC §3.8 | FAIT | Historique dans la fiche client |
| CLI-05 | Réclamations client | CDC §3.9 | EN COURS (portail) | Formulaire + liste client ; suivi back-office des réclamations à compléter |

## M04 — Demandes de collecte

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| DEM-01 | Création d'une demande en étapes courtes | CDC §3.4 | FAIT (back-office) | Formulaire assisté `/gestion/demandes` |
| DEM-02 | Quantité estimée, unités par catégorie | CDC §3.4 | FAIT | Quantité + unité, non pesée |
| DEM-03 | Localisation, repère, GPS si autorisé | CDC §3.4 | FAIT | Zone, ville, quartier, description, repère, accès, contact sur place ; GPS à faire |
| DEM-04 | Date et créneau disponibles | CDC §3.4 | FAIT (socle) | Date + créneau ; disponibilités à brancher |
| DEM-05 | Photos et précisions | CDC §3.4 | NON COMMENCÉ | |
| DEM-06 | Récapitulatif + confirmation serveur | CDC §3.4 | FAIT | Détail + confirmation serveur + snapshot |
| DEM-07 | Cycle de vie des statuts | Réf. §5 | FAIT | Transitions serveur + audit |
| DEM-08 | Devis / proposition tarifaire | CDC §3.6 | FAIT | Création + envoi |
| DEM-09 | Acceptation / refus du devis | CDC §3.6 | FAIT (backend + UI client) | Back-office + `clientApp.quotes.respond` ; test d’intégration portail |
| DEM-10 | Annulation et conservation de l'historique | Réf. §12 | NON COMMENCÉ | |

## M05 — Missions et interventions

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| MIS-01 | Planification et création de mission | CDC §5.7 | EN COURS (C3) | Affectation back-office + liste |
| MIS-02 | Affectation compatible (zone, catégorie, capacité) | Réf. §6 | FAIT (C3) | `evaluateCollectorEligibility` + `check-missions` |
| MIS-03 | Acceptation / refus par le collecteur | CDC §4.4 | FAIT (MVP, C4) | PWA collecteur + `check-collector-app` |
| MIS-04 | Refus, motif et réaffectation | Réf. §6 | EN COURS (C3/C4) | Motif de refus ; réaffectation back-office à faire |
| MIS-05 | Déroulement d'intervention | CDC §4.7 | EN COURS (C4) | Transitions de base ; preuves et réception à faire |
| MIS-06 | Incidents | CDC §4.9 | NON COMMENCÉ | |
| MIS-07 | Preuves de collecte | CDC §4.8 | NON COMMENCÉ | |
| MIS-08 | Collecte partielle / échouée | Réf. §7 | NON COMMENCÉ | |

## M06 — Réception à destination

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| REC-01 | Réception liée à une mission/destination | CDC §7.5, §10.6 | FAIT (MVP) | `receptions.create`, `/gestion/receptions` |
| REC-02 | Réception avec réserve / refus motivé | Réf. §7 | FAIT (backend) | motif obligatoire testé ; UI |
| REC-03 | Quantité reçue séparée | CDC §10.9 | FAIT (MVP) | quantité 9 kg testée |
| REC-04 | Traçabilité collecte ↔ réception | Réf. §7 | EN COURS | audit + mission `validated` prouvés ; collecte amont à brancher |
| REC-05 | Catégories acceptées par destination | CDC §10.6 | FAIT (MVP) | configuration dans `/gestion/referentiels` ; destination incompatible refusée |
| REC-06 | Une réception par mission | D0 REC-06 | FAIT | doublon refusé par `check-missions` |
| REC-07 | Audit de la réception | Charte M-AUDIT | FAIT (backend) | `RECEPTION_CREATED` vérifié dans `audit_logs` |
| REC-08 | Collecte distincte de la réception | CDC §7.5 / §14 | EN COURS | pas de collecte implicite ; parcours complet à prouver |
| REC-09 | Permissions serveur | CDC §17 | FAIT | client refusé ; operations/admin autorisés |
| REC-10 | Liste, formulaire, fiche et correction | D0 REC-10 | IMPLÉMENTÉ — À AUDITER | `/gestion/receptions` + fiche éditable ; E2E à ajouter |

> **D0/G0** : `docs/modules/reception/00_D0_CADRAGE.md` et
> `01_G0_PLAN.md` — GO porteur du 03/12/2026. Module `EN COURS` : preuves et
> E2E restent à livrer ; la fiche détaillée permet une correction contrôlée.

## M07 — Paiements

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| PAY-01 | Devis et montant estimé | CDC §3.6 | FAIT (socle) | Devis et montants (`quotes`) + UI back-office |
| PAY-02 | Déclaration de paiement | CDC §5.12 | EN COURS (client) | `clientApp.payments.declare`, test intégration, E2E Chrome ; liste back-office |
| PAY-03 | Rapprochement manuel | CDC §5.12 / §10.7 | FAIT (MVP) | `payments.reconcile`, `/gestion/paiements`, audit testé |
| PAY-04 | Paiement partiel / échoué | Réf. §10 | FAIT (MVP) | `payments.partial`, `payments.reject`, montant confirmé et motif |
| PAY-05 | Rémunération des collecteurs | CDC §4.11 | NON COMMENCÉ | |
| PAY-06 | Reçus et exports | CDC §5.12 | FAIT (MVP) | reçu imprimable + export CSV audité |

> **D0/G0** : `docs/modules/payments/00_D0_CADRAGE.md` et
> `01_G0_PLAN.md` — GO porteur du 03/12/2026. Module `EN COURS` : paiements
> partiels, rejets motivés, reçus, exports et rémunération restent à livrer.

## M08 — Réclamations et incidents

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| RECL-01 | Création d'une réclamation | CDC §10.8 | FAIT (MVP) | `clientApp.complaints.create`, audit `COMPLAINT_CREATED_CLIENT` |
| RECL-02 | Suivi et affectation | CDC §10.8 | FAIT (MVP) | `complaints.assign`, `/gestion/reclamations` |
| RECL-03 | Résolution et clôture | Réf. §11 | FAIT (MVP) | résolution, clôture, réouverture motivée |
| RECL-04 | Lien avec demande / mission | Réf. §11 | FAIT (MVP) | `requestId` lié et vérifié côté serveur |
| RECL-05 | Priorité | CDC §10.8 | FAIT (MVP) | `complaints.setPriority` |
| RECL-06 | Cycle de vie contrôlé | Réf. §11 | FAIT (MVP) | transitions domaine + tests |
| RECL-07 | Résolution documentée | Réf. §11 | FAIT (MVP) | texte obligatoire testé |
| RECL-08 | Audit / historique | Charte M-AUDIT | FAIT (MVP) | actions complaint vérifiées |
| RECL-09 | Permissions serveur | CDC §17 | FAIT | client refusé en back-office |
| RECL-10 | UI back-office | D0 RECL-BO-09 | FAIT (MVP) | E2E Chrome prise en charge → clôture |
| RECL-11 | Catégorie normalisée | CDC §10.8 | FAIT (MVP) | `setCategory`, UI, test |
| RECL-12 | Notes internes | CDC §10.8 | FAIT (MVP) | `addNote`, auteur/date, test |

> **D0/G0** : `docs/modules/complaints/00_D0_CADRAGE.md` et
> `01_G0_PLAN.md` — GO porteur du 04/12/2026. Module `EN COURS` : SLA,
> pièces jointes, incidents collecteur et notifications externes restent à
> livrer.

## M09 — Notifications

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| NOT-01 | Notifications in-app | CDC §11 | FAIT (MVP) | `notifyClientPortal`, `event_key` anti-doublon ; mission/réception/paiement/réclamation |
| NOT-02 | Push / SMS / e-mail (fournisseur à valider) | Q-015 | NON COMMENCÉ | |
| NOT-03 | Modèles de messages | CDC §11 | NON COMMENCÉ | |
| NOT-04 | Préférences et consentement | CDC §8 | EN COURS (profil) | `notification_preference` + `client.profile.update` |

> **D0/G0** : `docs/modules/notifications/00_D0_CADRAGE.md` et
> `01_G0_PLAN.md` — GO porteur du 04/12/2026. In-app uniquement ; les canaux
> externes restent non branchés et non annoncés.

## M10 — Tableaux de bord et rapports

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| RPT-01 | KPI opérationnels | CDC §10.9 | FAIT (MVP) | `/gestion/rapports`, `reports.overview` |
| RPT-02 | KPI financiers descriptifs | CDC §10.9 | FAIT (MVP) | montants déclarés/confirmés séparés |
| RPT-03 | KPI environnementaux | CDC §10.9 | NON COMMENCÉ | données de valorisation non fiables |
| RPT-04 | Filtres et période | CDC §10.9 | FAIT (MVP) | 7/30/90 jours ou historique |
| RPT-05 | Exports PDF/Excel | CDC §10.9 | NON COMMENCÉ | CSV paiements existe séparément |

> **D0/G0** : `docs/modules/reports/00_D0_CADRAGE.md` et
> `01_G0_PLAN.md` — GO porteur du 04/12/2026. Rapports descriptifs uniquement ;
> taux de performance, SLA, valorisation et exports restent à définir.

## M11 — Administration et audit

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| ADM-01 | Gestion des utilisateurs | CDC §5.15 | NON COMMENCÉ | |
| ADM-02 | Rôles et permissions | CDC §6 | EN COURS (socle) | `check-rbac`, rôles DB et matrice seed |
| ADM-03 | Paramètres et référentiels | CDC §5.15 | EN COURS | Référentiels UI + permissions ; paramètres système à faire |
| ADM-04 | Journal d'audit ajout seul | Charte M-AUDIT | FAIT | `check-immutability` |
| ADM-05 | Catégories, zones, destinations | CDC §5.15 | FAIT | `/gestion/referentiels`, `check-referentials` |
| ADM-06 | Conservation et archivage | Réf. §15 | NON COMMENCÉ | |

## M12 — UX/UI et accessibilité

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| UX-01 | Tokens Genesis appliqués | Charte §4 | FAIT | `packages/ui/src/tokens.css` |
| UX-02 | Application client mobile | CDC §3 | FAIT (MVP) | E2E Chrome 390×844, 0 débordement |
| UX-03 | PWA collecteur | CDC §4 | NON COMMENCÉ | |
| UX-04 | Back-office web | CDC §5 | NON COMMENCÉ | |
| UX-05 | Accessibilité AA + clavier | Charte §4.3 | FAIT (MVP) | axe-core WCAG 2A/AA : 0 violation sur 6 pages ; 0 cible < 44 px ; focus global |
| UX-06 | États loading / vide / erreur / succès | Charte §4.2 | EN COURS | Loading/empty/error sur l’espace client |
| UX-07 | Responsive et appareils | CDC §9 | EN COURS | E2E mobile ; autres espaces à tester |

## M13 — Sécurité et exploitation

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| SEC-01 | Headers HSTS/CSP | Charte §5 | NON COMMENCÉ | |
| SEC-02 | Rate limiting auth + écritures | Charte §5 | NON COMMENCÉ | |
| SEC-03 | Secrets hors Git + rotation | Charte §5 | EN COURS (secrets) | .env.example, aucun secret commité ; rotation à formaliser |
| SEC-04 | Audit append-only | Charte §5 | FAIT | `check-immutability` |
| SEC-05 | URLs signées pour preuves | ADR-012 | NON COMMENCÉ | |
| SEC-06 | PII / GPS / conservation | ADR-012 | NON COMMENCÉ | |
| SEC-07 | Sauvegardes + test de restauration | Charte §7 | EN COURS | `.github/workflows/backup-db.yml` ; restauration non testée |

## M14 — Genesis Core

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| GEN-01 | `GET /api/genesis/v1/context` | Charte §6.3 | EN COURS (contrat) | Route contrat `/api/genesis/v1/context` (503 explicite) |
| GEN-02 | `GET /api/genesis/status` | Charte §6.3 | FAIT | Route `/api/genesis/status` |
| GEN-03 | Gates `GENESIS_ENFORCE_*` | Charte §6.3 | FAIT (socle) | `packages/genesis-connector` + tests gates |
| GEN-04 | SSO portail (jeton 5 min) | Charte §6.3 | EN COURS (route) | Route SSO présente ; intégration complète à finir |
| GEN-05 | Webhooks HMAC | Charte §6.3 | NON COMMENCÉ | |
| GEN-06 | Plan / sièges / facturation | Charte §6.3 | NON COMMENCÉ | |

## M15 — Tests et recette

| ID | Exigence | Source | Statut | Preuve |
|---|---|---|---|---|
| TST-01 | Tests unitaires des règles métier | Charte §3 | FAIT | 93 tests unitaires/contrats |
| TST-02 | Tests d'intégration API/persistance | 00_INSTRUCTIONS §9 | FAIT | `check-requests`, `check-referentials`, `check-rls` |
| TST-03 | Tests E2E des 3 espaces | 00_INSTRUCTIONS §9 | EN COURS (client) | E2E Chrome local ; 3 espaces non couverts en CI |
| TST-04 | Tests de permissions par rôle | Charte §5 | FAIT | `check-rbac` |
| TST-05 | Scénarios métier 1→20 | CDC §13 | EN COURS | Scénarios client couverts partiellement |
| TST-06 | Tests de performance | Q-018 | NON COMMENCÉ | |
| TST-07 | Test de restauration prouvé | Charte §7 | NON COMMENCÉ | |

## Règle de clôture

Une ligne passe à `FAIT` uniquement avec : code, test exécuté, preuve vérifiable,
documentation à jour, et absence de régression bloquante. Voir `AGENTS.md`.
