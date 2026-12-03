# CHANGELOG — WasteConnect

Format : [phase] — date — contenu.

## [P0] — 30/11/2026 — Cadrage, identité et gouvernance

### Identité
- Renommage du dossier `Waste-connect` → `wasteconnect` (conforme charte §2).
- Identité provisoire : code solution `wasteconnect`, verticale `dechets`,
  scope npm `@wasteconnect/*`, tenant `ENT-WASTECONNECT`.
- Décision de profil : **SaaS** (Vercel + PostgreSQL), pas de mode hors ligne.

### Bootstrap
- Structure issue de `saas-template` : `apps/`, `packages/`, `docs/`, `.github/`,
  `package.json`, `tsconfig.base.json`, `turbo.json`, `.env.example`, `.gitignore`.
- Scope npm renommé `@template/*` → `@wasteconnect/*`.
- ESLint, Vitest et TypeScript strict configurés.

### Gouvernance
- `README.md`, `AGENTS.md`, `CONFORMITE.md`, `DECISIONS.md`, `QUESTIONS.md`,
  `PROGRESS.md`, `CHANGELOG.md`, `PLAN-IMPLEMENTATION.md`.
- `04_AUDIT_ENVIRONNEMENT_EXISTANT.md` et `05_PLAN_IMPLEMENTATION.md`.
- CDC maître désigné (ADR-001) ; ADR-002→012 ; matrice de traçabilité P0→M15.

### Genesis
- PR `genesis-core` **#2** ouverte : verticale `dechets`, solution `wasteconnect`,
  modules métier. Non mergée (validation humaine).

---

## [P1a] — 30/11/2026 — Socle technique et base de données

- Monorepo pnpm/Turborepo opérationnel avec 8 packages/app.
- `contracts`, `domain`, `rbac`, `auth`, `genesis-connector`, `db`, `ui`, `web`.
- Schéma PostgreSQL/Drizzle : **31 tables** (tenant, identité, RBAC, audit,
  référentiels, demandes, missions, preuves, réception, paiements, réclamations,
  notifications).
- Migration `0000_spotty_scourge.sql` + migration custom `0001_rls.sql`
  (RLS deny-by-default + triggers append-only).
- Machines à états demande/mission/paiement, éligibilité collecteur, quantités,
  politiques de mot de passe/session/verrouillage, RBAC pur, connecteur Genesis.
- Argon2id (OWASP) et TOTP RFC 6238.
- Next.js 15 : page de statut, `/api/health`, `/api/genesis/status`,
  contexte/SSO explicites, tRPC `health.ping`.
- Seed RBAC idempotent, scripts `check:immutability` et `check:rls`, guide DB.
- **Validation PostgreSQL 17.6** : 2 migrations, 31 tables, 26 permissions,
  6 rôles ; UPDATE/DELETE sur `audit_logs` refusés ; RLS vérifiée A↔B.
  Preuve : `docs/VALIDATION-DB-2026-11-30.md`.
- Dépôt GitHub : https://github.com/genesiscore237-GHB/wasteconnect
  (`main` + `preview`, CI verte).
- **Dépôt public temporaire** pour les minutes GitHub Actions gratuites.
  Scan secrets effectué : aucun secret réel dans le code ni l'historique.

---

## [P1b] — 30/11/2026 — Authentification, sessions et back-office

- **NextAuth v5 + Credentials** : login serveur, Argon2id, session PostgreSQL.
- **Session opaque hachée SHA-256**, expiration absolue 24 h, inactivité 60 min,
  **1 seule session active** (les précédentes sont révoquées), `tokenVersion`.
- **Verrouillage 5 échecs / 15 min**, `failed_attempts` et `locked_until` en base.
- **Déconnexion** : révocation de la session en base + suppression du cookie.
- **Page `/login`** : tenant, e-mail, mot de passe, états loading/erreur,
  messages de session expirée/révoquée.
- **Back-office `/gestion`** : shell réel, protégé côté serveur, tenant/rôle/session
  affichés, aucune donnée métier simulée.
- **tRPC** : `protectedProcedure` (revalidation session en base),
  `permissionProcedure` (RBAC serveur), `auth.me`, `admin.ping`.
- **Tests** : 64 tests unitaires ; `auth:check` (Argon2, session, révocation,
  verrouillage) ; `rbac:check` (admin autorisé / client refusé FORBIDDEN) ;
  E2E HTTP réel (login 302, `/gestion` 200, anonyme 307 → `/login`).
- **CI** : job `db-integration` avec PostgreSQL 17 éphémère — migrations, seed,
  auth, RBAC, immutabilité et RLS.
- **CI verte sur `main` et `preview`** après P1b : `quality` + `db-integration`
  (runs `46439026527`, `46439042538`) et `verify-deployment` verts.
- Documentation : `docs/AUTH-SETUP.md`, `docs/DB-SETUP.md` mis à jour.

---

## [P1c] — 30/11/2026 — Référentiels métier

- Router tRPC `referentials` : catégories de déchets, zones de service, destinations.
- CRUD avec validation Zod, contrôle tenant, permissions `referentials.read` /
  `settings.write`, conflits de code et erreurs `NOT_FOUND`.
- **Journal d'audit** : création/mise à jour tracées avec acteur, avant/après.
- **UI `/gestion/referentiels`** : onglets, recherche, formulaires explicites,
  toasts sonner, états loading/empty/error, archivage/réactivation, permissions
  sincères (lecture seule pour les rôles non autorisés).
- **Back-office staff-only** : `admin`, `operations`, `support` ; les clients et
  collecteurs sont redirigés hors de `/gestion`.
- Tests : `modules:check` (CRUD admin, audit, refus client) + E2E tRPC
  `auth.me` et listes de référentiels.
- CI `db-integration` enrichie avec `modules:check`.

## [P1d] — 30/11/2026 — Clients, demandes et devis

- **Clients & organisations** : CRUD, recherche, activation/désactivation, audit.
- **Demandes de collecte** : création assistée back-office, référence documentaire
  `DEM-AAAA-NNNN` via compteur transactionnel, adresse de collecte, catégories,
  quantité estimée, créneau, statuts contrôlés côté serveur.
- **Devis** : création, envoi, acceptation/refus assistés, audit, transitions de
  la demande synchronisées.
- **UI** : `/gestion/clients`, `/gestion/demandes`, `/gestion/demandes/[id]` avec
  recherche, filtres, formulaires explicites, toasts, états loading/empty/error.
- **RBAC renforcé** : séparation des permissions back-office
  (`requests.read.all`, `requests.create.assisted`) des permissions client
  (`requests.read`, `requests.create`) pour empêcher un client de lire ou créer
  des demandes pour autrui.
- **Migration** `0002_document_counters.sql` (compteurs par tenant/série/année + RLS).
- Tests : `modules:check` inclut désormais `check-requests` (création, transitions,
  devis, acceptation, audit, refus client) ; E2E pages clients/demandes.

## [P1d.1] — 30/11/2026 — Correction conformité clients (audit CDC)

> La première version P1d des clients était une simplification (2 types, téléphone
> optionnel, pas de contacts/adresses/historique/snapshot). Audit CDC effectué et
> écarts corrigés.

- **Types clients** : particulier, ménage, commerce, entreprise, organisation,
  institution (CDC §5.9) + immeuble (référentiel §4.2).
- **Téléphone obligatoire**, e-mail facultatif, préférence de notification
  (`email`/`sms`/`whatsapp`/`none`).
- **Contacts multiples** : contact principal à la création, puis contacts
  additionnels dans la fiche client.
- **Adresses multiples** : zone de service, repère, instructions d'accès,
  contact sur place.
- **Fiche client** `/gestion/clients/[id]` : identité, contacts, lieux,
  historique des demandes, statut.
- **Liste clients** : filtres type/statut/zone, nombre de demandes, dernière
  activité.
- **Snapshot de demande** : nom/téléphone/e-mail du client et adresse
  opérationnelle figés à la création (Réf. §4.2), testés par modification
  ultérieure du profil.
- **RLS runtime** : `protectedProcedure` ouvre une transaction et pose
  `app.tenant_id`; l'authentification fait de même après résolution du tenant.
  Le guard SSR `requireSession` utilise aussi `withTenant`. Les scripts utilisent
  `withTenant`.
- **E2E HTTP sous rôle RLS** : login, `/gestion`, `/gestion/referentiels`,
  `/gestion/clients`, `/gestion/demandes`, tRPC `auth.me`.
- **Migration** `0003_client_compliance.sql` (types, téléphone, contacts,
  zones d'adresse, snapshots).
- Tests d'intégration exécutés avec un rôle PostgreSQL **non-superuser** :
  auth, RBAC, référentiels, demandes, immutabilité et RLS.
- ADR-013 (modèle client) et ADR-014 (contexte tenant RLS).

## [P1d.2] — 30/11/2026 — Garde-fous CDC-first

Suite à l'écart CDC du module Clients, mise en place d'un processus obligatoire :

- `docs/INCIDENTS/2026-11-30-CLIENT-CDC-GAP.md` : post-mortem (cause, impact,
  correction, actions).
- `docs/modules/clients/00_D0_CADRAGE.md` : D0 rétroactif avec extraits CDC
  verbatim, exigences normalisées, mapping et plan de tests.
- `docs/CDC-TRACEABILITY.md` : matrice exigence → code → preuve → statut pour
  Clients, Demandes/Devis et modules à venir.
- `docs/CHECKLIST-MODULE.md` : checklist D0 → G0 → implémentation → audit CDC →
  clôture.
- `AGENTS.md` : règle **CDC-first** — aucun code de module sans D0 validé, aucune
  ligne `FAIT` sans `Conforme` dans la matrice.
- `PROGRESS.md` : nouveaux statuts `EN ANALYSE (D0)`, `PRÊT À IMPLÉMENTER (G0)`,
  `IMPLÉMENTÉ — À AUDITER CDC`, `CONFORME CDC`.
- Tests de non-régression CDC : `packages/contracts/tests/clients.test.ts`
  (7 types, 4 canaux, téléphone obligatoire, e-mail facultatif, adresse/zone).
- **79 tests** au total.

## [P1d.3] — 01/12/2026 — Audit RBAC runtime

- Constat : le contrôle runtime utilise `ROLE_PERMISSIONS` statique ; les tables
  `role_permissions` et `user_roles` ne sont pas lues.
- Écart CDC §5.6 : cumul de rôles non supporté (`users.role` mono-rôle).
- Base locale : 26 permissions sur 29 définies (`referentials.read`,
  `requests.read.all`, `requests.create.assisted` manquantes).
- Documentation : `docs/AUDITS/2026-12-01-RBAC-RUNTIME.md`, Q-034, mise à jour de
  `PROGRESS.md`, `CONFORMITE.md` (C5 : 3 → 2, score 34/72) et
  `docs/CDC-TRACEABILITY.md`.
- Aucun code modifié ; décision requise avant P1e.

## [P1d.4] — 01/12/2026 — RBAC DB-backed et cumul de rôles

- **Source de vérité runtime** : `loadAuthorization` lit `users.role` +
  `user_roles` et les permissions `role_permissions` à chaque requête protégée.
- **Cumul de rôles** : `permissionProcedure` vérifie l'union des permissions ;
  un rôle ajouté/retiré s'applique sans reconnexion.
- **Refus par défaut** : `NO_ROLE` au login et `role_missing` en session si aucun
  rôle reconnu.
- **Migration** `0004_rbac_multirole.sql` : backfill `user_roles` depuis
  `users.role`, RLS `user_roles` / `role_permissions`.
- **UI** : libellés multi-rôles et back-office sur l'union des rôles.
- **Bug corrigé** : `clients.list` qualifie `"clients"."id"` dans les sous-requêtes
  corrélées (ambiguïté PostgreSQL `id`).
- **Tests** : `rbac:check` couvre union, retrait de rôle, retrait de permission et
  restauration ; `check-rls` couvre `user_roles`/`role_permissions` ; **82 tests**
  unitaires ; auth/modules/build/E2E verts.
- Preuve : `docs/VALIDATION-DB-2026-12-01.md`.
- CI `quality` + `db-integration` vertes (run `46662185122`), commit `55c5c78`.

## [P1d.5] — 01/12/2026 — Avenant SaaS (recadrage)

- Enregistrement de la vision SaaS du porteur : découverte publique → profil →
  compte/organisation → vérification → offre → paiement → activation → espace
  de travail → renouvellement/suspension.
- Audit des documents 00→05 et du code P1d.4 : la couche commerciale,
  organisations, abonnements, paiements d'accès et entitlements est absente.
- Recommandation d'un modèle hybride B2B2C : gratuit pour les ménages,
  paiement à la collecte, commission pour les collecteurs, abonnement pour les
  organisations professionnelles.
- Registre D1→D16 des décisions à arbitrer ; ADR-016 (statut À DÉCIDER).
- Aucun code modifié. Livrable : `docs/06-RECADRAGE-SAAS.md`.

## [P1d.6] — 01/12/2026 — Avenant territorial

- Enregistrement du moteur territorial : besoins/offres, zones d'activité,
  matching, propositions, accords, matières, transport, réception.
- Diagnostic : les documents excluaient la marketplace, la négociation et les
  lots du MVP ; la nouvelle vision en fait le cœur du produit.
- Proposition de MVP bidirectionnel T1→T6, avec marketplace complète et
  négociation avancée reportées.
- Registre T1→T15 ; ADR-017 (statut À DÉCIDER).
- Aucun code modifié. Livrable : `docs/07-RECADRAGE-TERRITORIAL.md`.

## [P1d.7] — 01/12/2026 — Conception approfondie 04-06

- Création des trois documents de conception approfondie :
  - `04_CONCEPTION_ECOSYSTEME_ACTEURS_COMPTES_ET_ESPACES.md` ;
  - `05_MOTEUR_TERRITORIAL_PUBLICATIONS_COMMUNICATION_MISE_EN_RELATION.md` ;
  - `06_MARCHE_MATIERES_PRIX_TRANSACTIONS_LOGISTIQUE_TRACABILITE.md`.
- Audit des documents 00-03 et du code ; benchmark externe (WasteTrade,
  Rheaply, KOLEKT, NAKLO, WasteHUB) avec sources.
- Matrices acteurs, comptes, organisations, activités, droits, espaces,
  publications, matching, prix, lots, logistique, traçabilité.
- Aucun code modifié. Décisions et registres à valider.

## [S0.1] — 01/12/2026 — Identité visuelle et site public

- Palette écologique WasteConnect : vert forêt, terre, papier recyclé, déclinée
  depuis les tokens Genesis ; contrastes AA documentés.
- Page publique `/` : trois moteurs, fonctionnement, profils, territoire,
  confiance, offres sans prix, FAQ, CTA `/login`.
- Aucun faux bouton d'inscription, aucun tarif, aucun chiffre ou partenaire
  inventé.
- D0/G0 du site public : `docs/modules/public-site/`.
- Preuves : lint/typecheck/test/build verts, `curl /` 200, `/login` 200,
  `/gestion` anonyme 307.

## [C1] — 03/12/2026 — D0/G0 de l’application mobile client

- D0 proposé pour le flux client CDC §8 : accueil, demande en 5 étapes,
  suivi, proposition, historique, assistance, profil et lieux.
- G0 proposé : route `/espace-client`, `clientProcedure`, contrôle
  d’appartenance `client_users`, RLS, service de création partagé, table
  d’historique des statuts, API et tests.
- Périmètre distinct du prototype marketplace `/app`.
- **Aucun code client implémenté** : validation D0/G0 du porteur requise.
- Questions Q-046→Q-053 ouvertes.

## [S0.9] — 03/12/2026 — I18n des données de démonstration

- Les données de `lib/demo.ts` sont déplacées dans `fr.app.demo` :
  utilisateur, annonces, collecteurs, conversations, opérations.
- `lib/demo.ts` ne conserve que les types, les IDs, les métadonnées visuelles
  et les casts de données.
- La landing, l’UI `/app` et les données de démonstration sont désormais
  externalisées.
- Les pages back-office/login restent à migrer ; hors périmètre S0.3/S0.4.

## [S0.8] — 03/12/2026 — I18n de l’UI du prototype `/app`

- Tous les libellés d’interface du prototype `/app` passent par
  `fr.app` : navigation, accueil, besoin, explorer, détail, collecteurs,
  proposition, activités, messages, profil, carte, badges et actions.
- Les composants `DemoBanner`, `BottomNav`, `AppHeader`, `ListingCard`,
  `CollectorCard`, `MapPreview`, `MediaPlaceholder` et `ListingActions`
  utilisent le package i18n.
- Les toasts de prototype utilisent les libellés externalisés.
- Les **données de démonstration** de `lib/demo.ts` restent à migrer ; elles
  sont clairement fictives.
- Build/lint/typecheck/tests verts ; captures `/app` mises à jour.

## [S0.7] — 02/12/2026 — I18n, landing externalisée et toasts

- Création de `packages/i18n` (`@wasteconnect/i18n`, `fr.json`).
- Landing `/` externalisée : navigation, hero, solutions, territoire, étapes,
  à propos, profils, offres, FAQ, contact, footer et métadonnées passent par
  `fr.landing` / `fr.meta`.
- `CityBinIllustration` et `MobileNav` reçoivent/utilisent les libellés i18n.
- `sonner` activé dans le shell `/app` ; les formulaires besoin/proposition
  affichent un toast explicite « prototype non envoyé » en plus du bandeau.
- Le prototype `/app` reste à externaliser intégralement (textes de composants
  et données de démonstration).
- Build plus léger sur la landing : le Toaster n’est chargé que dans `/app`.

## [S0.6] — 02/12/2026 — Corrections post-audit

- Chiffres 25k+/1 200+/87 % retirés de la landing publique ; remplacés par
  trois piliers qualitatifs sans chiffre d’activité.
- Section **Territoire** ajoutée : zones déclarées, besoin → capacité,
  couverture progressive.
- `ADR-020` : direction planches 3/1/2, 5 onglets du prototype marketplace,
  `noindex`, stats retirées.
- D0/G0 dédiés au prototype `/app` (`docs/modules/app-mobile/`) ; D0/G0
  public-site amendés pour le lien `/app`, `MobileNav` et l’absence de chiffres.
- `03_SPECIFICATIONS_UX_UI.md` §17 aligné sur Inter/palette/cartes ; §4.2/4.4
  distinguent explicitement le prototype marketplace du flux client CDC.
- Tailles de texte migrées vers les tokens (`text-micro`, `text-2xs`,
  `text-3xs`) ; cibles tactiles principales portées à 44 px.
- CTA principal renommé « Découvrir la démo » ; i18n, toasts, audit AA complet,
  backend/guards/RLS et assets définitifs restent ouverts.

## [S0.5] — 02/12/2026 — Audit d’écart S0.3/S0.4

- Audit formel `docs/AUDIT-CONFORMITE-S0.3-S0.4.md` : 10 P0, 10 P1, 6 P2.
- Constats bloquants : chiffres fictifs sur la landing publique contraires au
  D0 ; absence de D0/G0 et de traçabilité pour `/app` ; contradiction avec
  `03_SPECIFICATIONS_UX_UI.md` (4 onglets, Manrope, « Cadastre vivant ») ;
  textes en dur et absence de `packages/i18n` ; G0 public-site obsolète.
- Constats majeurs : `/app` n’est pas le flux client CDC §8 ; section
  territoire/matching absente ; tailles arbitraires et cibles tactiles
  incomplètes ; pas de backend/guards/RLS sur les parcours de démonstration.
- Questions ouvertes Q-040→Q-045 ajoutées ; aucune correction produit ni
  changement de statut de module appliqué.

## [S0.4] — 02/12/2026 — Landing publique alignée sur la planche 3

- Header public : logo feuille, navigation Accueil / Solutions / À propos /
  Contact, **Démo mobile**, **Se connecter**, menu mobile accessible.
- Hero « Ensemble pour une ville plus propre et un avenir durable », deux CTA,
  checklist et illustration vectorielle locale (bac de collecte, ville,
  végétation) à la place de la photo non fournie.
- Trois indicateurs de la planche (25k+, 1 200+, 87 %) repris pour la fidélité
  visuelle, explicitement marqués **chiffres de démonstration non
  contractuels** ; retirés en S0.6 pour respecter le D0.
- Section « Une plateforme, plusieurs possibilités » avec quatre cartes menant
  vers les parcours `/app`.
- Sections Comment ça marche, À propos/confiance, Pour qui, Offres sans tarif,
  FAQ, Contact et footer.
- Aucun tarif, partenaire, chiffre réel ou canal de contact inventé.
- Menu mobile : fermeture au clic d'un lien, à Échap et au clic extérieur.
- Audit 360 / 390 / 1440 px sans débordement horizontal ; captures dans
  `docs/screenshots/landing-2026-12-02/`.

## [S0.3] — 02/12/2026 — Direction validée et prototype mobile 6 écrans

- Référence maître validée : planche 3 (marque/design system) + planche 1
  (parcours mobile) + planche 2 (desktop et parcours complets).
- Nouvelle palette accessible : vert marque `#0F9D58`, vert d'action `#0B7A43`,
  bleu `#2563EB`, orange décoratif `#F97316`, orange d'action `#C2410C`,
  texte `#374151`, fond `#F3F4F6`.
- Typographie **Inter** via `next/font`, logo **feuille vectorielle**, boutons
  pilule, cartes 12–24 px, navigation mobile 5 onglets.
- Prototype `/app` : accueil, « Quel est votre besoin ? », « Autour de vous »,
  détail d'annonce, « Trouver un collecteur », « Votre proposition », plus
  activités, messages et profil.
- Données fictives limitées à la démonstration et signalées en permanence par
  le bandeau « Démonstration — données fictives » ; `noindex`.
- Parcours interactifs testés : présélection du besoin, feedback prototype,
  recherche/filtres, sélection de collecteur, envoi simulé de proposition.
- Limites : photos/illustrations exactes non fournies, carte illustrative
  locale, messagerie et transactions non branchées, landing publique encore à
  migrer avant S0.4.

## [S0.2] — 02/12/2026 — Design system, prototype et audit visuel

- Direction artistique « Cadastre vivant » : fond chalk froid, encre forêt,
  accent forêt, terre rare ; Manrope + IBM Plex Mono ; carte territoriale.
- Design system : tokens couleurs/typographie/espacements/mouvement, composants
  Button, Badge, Field, Progress, Logo, SectionLabel, TerritoryMap.
- Prototype mobile `/prototype/onboarding` en 5 étapes, sans serveur, `noindex`,
  aucune donnée enregistrée.
- Audit visuel Chrome headless + CDP : mobile 390/390, desktop 1440/1425,
  aucun débordement horizontal ; captures dans `docs/screenshots/`.
- Skills installés et documentés : `frontend-design`, `design-system`,
  `mobile-native`, `animation-performance`.
- Aucun prix, partenaire, chiffre ou bouton d'inscription factice.

## État actuel

- Socle P1b/P1c/P1d livré et testé : auth, sessions, RLS, référentiels, clients,
  demandes et devis (back-office), RBAC DB-backed et multi-rôle.
- `CONFORMITE.md` : score indicatif **35/72**, sous le seuil cible 61/72
  (les modules métier sont suivis dans `PROGRESS.md`, pas dans la grille).
- **Clients alignés sur le CDC** : 7 types, téléphone obligatoire, contacts,
  lieux, historique et snapshot de demande.
- **RBAC conforme** : rôles et permissions lus en base, cumul de rôles, RLS des
  tables de liaison (P1d.4).
- **Processus CDC-first** : D0 + matrice de traçabilité + checklist obligatoires
  pour chaque module.
- **S0.1→S0.9** : page publique, design system, prototype d'onboarding,
  prototype mobile marketplace et landing alignée planches 1-3. Les corrections
  S0.6 ont retiré les chiffres de la landing, ajouté la section Territoire et
  créé les D0/G0 du prototype `/app`. S0.7→S0.9 ajoutent `packages/i18n`,
  externalisent la landing, l’UI et les données `/app`, et branchent `sonner`.
  L'audit S0-09 suit les écarts restants (CDC client, AA, backend).
- Prochaine étape : **Sprint 0.2 — D0 comptes/organisations/activités**, avant
  les modules territoriaux et les opérations avancées.

## Non fait / bloqué

- TOTP au login (module prêt, enrollment à brancher).
- Réinitialisation de mot de passe, rate limiting auth, audit applicatif des connexions.
- UI d'attribution des rôles multiples (ADM-02).
- Photos de demande, carnet d'adresses client, portail client.
- Collecteurs, missions/affectations, preuves, réception.
- Paiements, réclamations, notifications, rapports.
- Enregistrement Genesis (PR #2 à merger + base/jeton).
- Maquettes des trois espaces et validation client (Q-001→Q-020).
- Sauvegarde/restauration prouvée (C14).
- Déploiement Vercel (aucun).
