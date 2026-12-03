# DECISIONS.md — WasteConnect

> Journal des décisions d'architecture et d'arbitrage (ADR).
> Format : contexte → options → décision → conséquences.
> Toute dérogation à la charte doit figurer ici, avec validation humaine.
> Statuts : `DÉCIDÉ` · `DÉCIDÉ (provisoire)` · `À DÉCIDER` · `BLOQUÉ`.

---

## ADR-001 — CDC maître et annexe technique

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ

**Contexte** : deux cahiers des charges coexistent : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md`
(série 00→05) et `cdc.md` (version détaillée, orientée technique et phasage).

**Options** :
- A. Fusionner les deux documents en un seul.
- B. Désigner `01_…` comme CDC fonctionnel maître et conserver `cdc.md` comme annexe
  technique détaillée, subordonnée en cas de conflit.

**Décision** : B. `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` fait autorité sur le **quoi**
et le périmètre MVP. `cdc.md` apporte les détails techniques, les phases et les
scénarios ; en cas de divergence, le CDC maître prime et l'écart est inscrit ici.

**Conséquences** :
- Les exigences sont tracées dans `PROGRESS.md` avec des identifiants.
- Toute divergence future entre les deux documents doit être arbitrée dans ce fichier.
- Une fusion complète pourra être faite plus tard, sans urgence.

---

## ADR-002 — Identité du projet

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ (provisoire — validation client requise)

**Contexte** : le dossier initial s'appelait `Waste-connect` (majuscule + tiret), ce qui
violait la charte §2 (“minuscule, un seul mot”).

**Décision** :
| Champ | Valeur |
|---|---|
| Dossier | `wasteconnect` |
| Code solution | `wasteconnect` |
| Verticale | `dechets` (nouvelle) |
| Scope npm | `@wasteconnect/*` |
| Customer / Tenant | `CUS-WASTECONNECT` / `ENT-WASTECONNECT` (provisoire) |
| Nom commercial | “WasteConnect” (à confirmer) |

**Conséquences** :
- Le dossier a été renommé.
- Une PR sur `genesis-core` est nécessaire pour ajouter la verticale et la solution.
- Le nom commercial et le code de verticale restent à valider par le porteur.

---

## ADR-003 — Profil de déploiement SaaS

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ

**Contexte** : le CDC impose une connexion Internet pour les trois espaces et exclut
explicitement le mode métier hors ligne. La charte propose deux profils : SaaS (Vercel +
Supabase/Neon) et Edge (auto-hébergé avec outbox).

**Options** :
- A. SaaS : Vercel + PostgreSQL managé.
- B. Edge : auto-hébergement + PostgreSQL portable + outbox.

**Décision** : A. Le projet est **SaaS**. Aucun module M-SYNC, aucune file outbox
métier, aucun service Windows.

**Conséquences** :
- Déploiement Vercel Preview puis Production, Vercel Pro avant facturation.
- Gestion des pertes de connexion côté UI + idempotence des mutations.
- Les scripts Edge du template ne sont pas activés.

---

## ADR-004 — Tenancy : mono-opérateur pilote, schéma prêt au multi-tenant

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ (provisoire — validation client requise)

**Contexte** : WasteConnect est une plateforme avec des clients (ménages, organisations),
des collecteurs et des prestataires. Deux modèles sont possibles : un opérateur unique
pilote la plateforme, ou la plateforme est vendue à plusieurs sociétés de collecte.

**Options** :
- A. **Mono-opérateur** : un seul tenant Genesis `ENT-WASTECONNECT` ; les clients,
  collecteurs et organisations sont des données métier.
- B. **Multi-opérateur** : chaque société de collecte est un tenant Genesis ; multi-tenant
  complet avec RLS dès le départ.

**Décision** : A pour le pilote, **mais schéma conçu avec `tenant_id` et RLS
deny-by-default dès la première migration**, afin de pouvoir passer au multi-opérateur
sans réécriture. Un seul tenant Genesis est enregistré au démarrage.

**Conséquences** :
- Toutes les tables métier portent `tenant_id`.
- Les guards serveur filtrent systématiquement par tenant.
- Le passage à B sera une décision commerciale, pas une refonte technique.

---

## ADR-005 — Application mobile client : PWA Next.js, wrapper Capacitor si nécessaire

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ (provisoire — validation client requise)

**Contexte** : le CDC exige une **vraie application mobile client** et interdit de
substituer silencieusement une simple page web responsive. La charte impose Next.js 15
App Router “sans exception” pour l'interface web. La PWA collecteur est explicitement
demandée.

**Options** :
- A. **Next.js 15 PWA** pour les trois espaces ; wrapper **Capacitor** si publication
  sur les stores obligatoire.
- B. **React Native / Expo** pour le client + Next.js pour le back-office et la PWA.
- C. Flutter pour le client.

**Décision** : A par défaut. L'application client est une PWA installable (manifest,
icône, plein écran, caméra, GPS, notifications push), avec la même base de code et les
mêmes contrats que le reste. Si le client exige une présence sur l'App Store / Play
Store, un wrapper Capacitor est ajouté (ADR séparé), sans changer le métier.

**Conséquences** :
- Un seul stack UI, un seul design system, un seul déploiement.
- Les fonctionnalités natives (caméra, GPS, push) sont traitées via les API web et,
  si besoin, via Capacitor.
- L'option B reste possible mais exige un ADR et une deuxième chaîne de build.

---

## ADR-006 — Plan et facturation : grille Genesis uniquement

**Date** : 30/11/2026 · **Statut** : À DÉCIDER (humain)

**Contexte** : la charte interdit toute grille tarifaire locale. Les plans officiels
sont `essentiel` (20 000 FCFA/mois), `connecte` (45 000), `premium` (75 000), avec
installation et sièges supplémentaires. Le modèle WasteConnect comporte aussi des
tarifs de collecte, une rémunération des collecteurs et des paiements Mobile Money.

**Décision provisoire** :
- L'**abonnement logiciel** WasteConnect vient exclusivement de `PLAN_DEFINITIONS`.
- Les **tarifs métier** (prix d'une collecte, rémunération, frais) sont des **données
  paramétrables de l'application**, pas une deuxième grille logicielle.
- Le mapping exact (plan de départ, nombre de sièges, modules inclus) reste à valider.

**Conséquences** :
- Aucun prix officiel ne doit être inventé.
- Si les plans actuels ne couvrent pas le modèle, une évolution de `PLAN_DEFINITIONS`
  est nécessaire (PR Genesis + validation humaine).

---

## ADR-007 — Verticale Genesis `dechets`

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ (provisoire — PR à valider)

**Contexte** : `genesis-core/packages/contracts` ne connaît que `libraire`, `garage`,
`eglise`. WasteConnect ne rentre dans aucune de ces verticales.

**Décision** :
- Ajouter `dechets` à `VERTICALS`, `VERTICAL_LABELS`, `VERTICAL_PRODUCTS`,
  `VERTICAL_MODULES`, `VERTICAL_SOLUTION_CODE`.
- Ajouter `wasteconnect` à `SOLUTION_CATALOG` (URLs Vercel à confirmer).
- Préparer la PR dans `genesis-core` ; ne pas pousser sur `main` sans validation.

**Conséquences** :
- La console Genesis doit accepter la nouvelle verticale (formulaire de création).
- Le mapping “1 verticale → 1 solution” de la charte est à assouplir : `genesis-core`
  supporte déjà plusieurs solutions par verticale (`solutionsForVertical`).

---

## ADR-008 — Ordre de construction

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ

**Décision** : construire dans l'ordre du CDC :
1. Socle invariant (auth, RBAC, tenant, params, audit, fichiers, santé, Genesis).
2. Back-office web (Phase 1).
3. PWA collecteur (Phase 2).
4. Application mobile client (Phase 3).
5. Consolidation et pilote (Phase 4).
6. Évolutions (Phase 5).

**Conséquences** :
- Le back-office sert de plateau de validation des règles métier avant les interfaces mobiles.
- Chaque phase se termine par une porte GO/NO-GO et une mise à jour de `PROGRESS.md`.

---

## ADR-009 — Pas de mode hors ligne métier

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ

**Décision** : aucun mode hors ligne métier, aucune file de synchronisation, aucun
module M-SYNC. En cas de perte de connexion : état explicite, pas de faux succès,
idempotence, conservation temporaire des saisies non sensibles si possible.

**Conséquences** :
- La PWA collecteur reste installable mais nécessite le réseau pour agir.
- Les écritures sont confirmées par le serveur avant affichage de succès.

---

## ADR-010 — Grille de conformité : 24 critères

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ (provisoire — alignement charte à faire)

**Contexte** : la charte §10 définit 18 critères (max 54) avec un seuil “Conforme ≥ 46/54”.
Le template et `lipabmont` utilisent 24 critères (max 72) en conservant le seuil 46/54.

**Décision** : utiliser la grille **24 critères** du template pour le suivi interne.
Le seuil cible est provisoirement **61/72** (≈ 85 %), en attendant l'alignement officiel
de la charte. Le verdict actuel est “Écart”, ce qui est normal en P0.

**Conséquences** :
- `CONFORMITE.md` liste C1→C24.
- La charte devra être mise à jour (18→24) ou distinguer 18 critères de base + 6 bonus.

---

## ADR-011 — Bootstrap depuis le template, sans copier les produits historiques

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ

**Contexte** : le `saas-template` est le point de départ obligatoire, mais il contient
aujourd'hui les documents, la CI et les manifestes, sans le code des modules invariants.
Les produits `libracore-platform`, `atelierone` et `church-os` ont des écarts P0 de
sécurité et d'isolation.

**Décision** :
- Utiliser `saas-template` pour la structure, les docs, la CI et les conventions.
- Implémenter les modules invariants dans ce projet, en s'inspirant de `lipabmont`
  pour les patterns, **sans copier** l'auth/RBAC/tenant des produits historiques.
- Ne jamais copier de secret, de migration ou de code métier d'un autre client.

**Conséquences** :
- Le template devra être complété ultérieurement pour éviter les divergences.
- `lipabmont` reste la référence de patterns, pas une dépendance de code.

---

## ADR-013 — Modèle client aligné sur le CDC

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ

**Contexte** : l'audit du CDC (`cdc.md` §3.10 et §5.9, `02_REFERENTIEL_METIER.md`
§4.2, `03_SPECIFICATIONS_UX_UI.md` §6.7) montre que la première implémentation
P1d était trop simplifiée : deux types seulement, téléphone optionnel, pas de
contacts multiples, pas de carnet d'adresses, pas d'historique par client et pas
de snapshot des informations dans la demande.

**Décision** :
- Types modélisés : `particulier`, `ménage`, `commerce`, `entreprise`,
  `organisation`, `institution` (CDC §5.9) + `immeuble` (référentiel §4.2).
- Champs obligatoires : nom ou raison sociale, **téléphone** ; e-mail facultatif ;
  préférence de notification (`email`, `sms`, `whatsapp`, `none`).
- Contacts : contact principal à la création + contacts multiples dans la fiche.
- Lieux : adresses multiples par client, avec zone de service, repère,
  instructions d'accès et contact sur place.
- Fiche client : identité, contacts, adresses, historique des demandes, statut.
- Liste clients : recherche + filtres type/statut/zone + nombre de demandes +
  dernière activité.
- **Snapshot** : la demande conserve le nom/téléphone/e-mail du client et
  l'adresse opérationnelle au moment de sa création (Réf. §4.2).
- `clients.type = organization` reste le compte de service ; l'évolution
  multi-utilisateurs passera par `client_users` et un éventuel objet
  `organizations` distinct (voir Q-032).

**Conséquences** :
- Migration `0003_client_compliance.sql`.
- Les modifications ultérieures du profil ne réécrivent pas l'historique.
- Les scripts hors tRPC doivent utiliser `withTenant` pour respecter la RLS.

---

## ADR-014 — Contexte tenant RLS par transaction

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ

**Contexte** : les requêtes tRPC s'exécutaient sans `app.tenant_id`; en local le
superutilisateur contournait la RLS, mais un rôle applicatif réel aurait bloqué
l'authentification et les lectures.

**Décision** :
- `protectedProcedure` ouvre une transaction, pose `app.tenant_id` depuis le JWT
  signé, puis valide la session en base dans cette transaction.
- `authenticateCredentials` résout le tenant par code (table `tenants` sans RLS),
  puis pose `app.tenant_id` avant toute lecture de `users`/`sessions`.
- Les scripts de test utilisent `withTenant` pour toute table tenant.
- Le rôle applicatif ne doit **jamais** avoir `BYPASSRLS`.

**Conséquences** :
- La CI exécute auth, RBAC, référentiels, demandes et immutabilité avec un rôle
  non-superuser, en plus du test d'isolation RLS.
- Toute nouvelle procédure tRPC protégée hérite automatiquement du contexte.

---

## ADR-012 — Secrets, données personnelles et conservation

**Date** : 30/11/2026 · **Statut** : DÉCIDÉ

**Décision** :
- Aucun secret dans Git ; `.env.example` uniquement.
- Photos, preuves, pièces jointes : stockage objet privé + URLs signées.
- Données GPS : collecte limitée à la finalité opérationnelle, avec politique de
  conservation à valider (voir `QUESTIONS.md` Q-026).
- Journal d'audit en ajout seul ; aucune suppression physique métier.

**Conséquences** :
- Le stockage des preuves doit être chiffré au repos et accessible par permission.
- Les exports et suppressions doivent passer par une procédure d'archivage.

---

## ADR-016 — Recadrage SaaS : cadre de conception

**Date** : 01/12/2026 · **Statut** : À DÉCIDER

**Contexte** : le CDC initial décrit une plateforme d'opérations de collecte.
La vision du porteur ajoute une couche SaaS commerciale : découverte publique,
profils, organisations, vérification, offres, abonnements, paiements d'accès,
moteur de droits et espaces de travail. Cette couche n'est pas couverte par le
CDC actuel et contredit partiellement ADR-004 (mono-opérateur) et ADR-006
(plans Genesis uniquement).

**Décision proposée** :
- Enregistrer le recadrage dans `docs/06-RECADRAGE-SAAS.md` comme avenant au
  CDC maître.
- Conserver les règles opérationnelles du CDC 01/02/03.
- Faire valider les décisions D1→D16 avant toute implémentation SaaS.
- Réviser ADR-004 et ADR-006 après validation.

**Conséquences** :
- Aucun code de la couche SaaS avant validation de l'avenant.
- Les documents 00→05 devront être alignés après arbitrage.
- Les modules opérationnels existants sont conservés mais re-scopés par
  organisation/profil.

---

## ADR-017 — Moteur territorial de mise en relation

**Date** : 01/12/2026 · **Statut** : À DÉCIDER

**Contexte** : le CDC initial exclut la marketplace, la négociation et les lots
du MVP. La vision du porteur fait de WasteConnect un réseau territorial de
besoins et de solutions, avec publications, matching, propositions, accords et
transactions matières/transport. Cette vision contredit `01_CDC §6.2` et
`cdc.md §2.2`.

**Décision proposée** :
- Enregistrer le moteur territorial dans `docs/07-RECADRAGE-TERRITORIAL.md`.
- Inclure au MVP la mise en relation structurée bidirectionnelle (T1→T6), avec
  propositions simples et paiements manuels.
- Reporter la marketplace complète, les stocks/lots complexes, la négociation
  avancée et les types T7→T9.
- Valider les décisions T1→T15 avant toute implémentation.

**Conséquences** :
- Révision de `01_CDC §6.2`, `cdc.md §2.2` et `cdc.md §15`.
- Nouvelles entités : publications, matches, intérêts, propositions, accords,
  matières, lots, transports, capacités, prix.
- Aucun code territorial avant validation de l'avenant.

---

## ADR-018 — Série de conception approfondie 04-06

**Date** : 01/12/2026 · **Statut** : À DÉCIDER

**Contexte** : les documents 00-03 ne couvrent pas assez précisément
l'écosystème, les comptes/espaces, le moteur territorial et le marché des
matières. Le porteur demande trois documents complémentaires.

**Décision proposée** :
- Adopter comme référence de conception :
  - `04_CONCEPTION_ECOSYSTEME_ACTEURS_COMPTES_ET_ESPACES.md` ;
  - `05_MOTEUR_TERRITORIAL_PUBLICATIONS_COMMUNICATION_MISE_EN_RELATION.md` ;
  - `06_MARCHE_MATIERES_PRIX_TRANSACTIONS_LOGISTIQUE_TRACABILITE.md`.
- Conserver les documents 00-03 et les avenants 06/07 comme références
  complémentaires.
- Valider les registres de décisions de chaque document avant implémentation.

**Conséquences** :
- Aucun code avant validation.
- Les documents 01/02/03/05 devront être alignés après arbitrage.
- Les trois documents deviennent la base des D0/G0 futurs.

---

## ADR-019 — Identité visuelle écologique

**Date** : 01/12/2026 · **Statut** : REMPLACÉ par ADR-020 (02/12/2026)

**Contexte** : les tokens Genesis sont bleu/orange. WasteConnect doit exprimer
un contexte écologique et territorial sans inventer une charte concurrente.

**Décision** :
- Conserver la structure des tokens Genesis (fond, surfaces, texte, lignes,
  statuts, typographie).
- Décliner les accents en vert forêt (`#1F5A3D`), terre (`#C2410C`) et fond
  chalk (`#F1F3EE`) dans `packages/ui/src/tokens.css`.
- Utiliser Manrope et IBM Plex Mono via `next/font`, auto-hébergées au build.
- Vérifier les contrastes AA et documenter la palette dans
  `docs/09-IDENTITE-VISUELLE.md`.
- Aucune couleur en dur dans les composants ; aucune ressource externe.
- Construire un design system de composants et un prototype mobile
  `/prototype/onboarding` pour tester la direction.

**Conséquences** :
- La page publique et le back-office utilisent la même base.
- Le logo, les photographies et les tests sur appareil réel restent à valider.
- Toute évolution de la palette doit passer par les tokens.

---

## ADR-020 — Direction planche 3 et prototype marketplace `/app`

**Date** : 02/12/2026 — **Statut** : DÉCIDÉ (GO porteur du 02/12/2026)

**Contexte** : la direction « Cadastre vivant » (ADR-019) et
`03_SPECIFICATIONS_UX_UI.md` §17 ne correspondent plus aux planches validées.
La planche 1 décrit un parcours marketplace mobile à 5 onglets, alors que le
CDC §8 décrit l’application client de collecte. Les deux périmètres doivent
rester distincts.

**Décision** :
- Adopter la direction **planche 3 + planche 1 + planche 2** : Inter, palette
  verte accessible, logo feuille, cartes, boutons pilule.
- Mettre à jour `03_SPECIFICATIONS_UX_UI.md` §17 et `docs/09-IDENTITE-VISUELLE.md`.
- Le prototype `/app` est un **prototype marketplace** à 5 onglets, `noindex`,
  sans backend, documenté par
  `docs/modules/app-mobile/00_D0_CADRAGE.md`. Il ne remplace pas le flux client
  CDC §8, qui reste la cible de production avec ses 4 onglets recommandés.
- Ne pas reprendre les chiffres 25k+/1 200+/87 % sur la landing publique ;
  aucun chiffre d’activité tant que le pilote n’a pas produit de résultats
  validés.
- Conserver le lien « Démo mobile » vers `/app`, à condition qu’il soit
  libellé comme prototype et couvert par son D0/G0.
- `MobileNav` est le seul état client de la landing, limité au menu.
- Le canal de contact public reste à publier ; aucune adresse inventée.

**Conséquences** :
- `03` et `09` doivent être alignés ; la contradiction 4/5 onglets est résolue
  par la distinction prototype marketplace / application client CDC.
- Les chiffres de la planche 3 ne sont pas des résultats produits.
- `/app` peut rester accessible en démonstration, mais reste `noindex` et hors
  production.
- Toute évolution vers l’application client CDC exige un D0 distinct.

---

## ADR-021 — Router tRPC `clientApp` et service de création partagé

**Date** : 03/12/2026 — **Statut** : DÉCIDÉ (GO porteur du 03/12/2026)

**Contexte** : le D0/G0 de l’application client prévoit un router `client`, mais
ce nom entre en collision avec une propriété interne de tRPC. La création de
demande doit rester identique entre le back-office assisté et l’espace client.

**Décision** :
- Exposer les procédures sous `clientApp` (`api.clientApp.*`) ; les règles
  d’accès, permissions et ownership restent celles du G0.
- Extraire la création dans `apps/web/src/server/services/requests.ts`, utilisé
  par `requests.create` (back-office) et `clientApp.requests.create`.
- Dériver `clientId` exclusivement de `client_users` dans `clientProcedure` ;
  aucune valeur `clientId` fournie par le client n’est acceptée.
- Refuser une session liée à zéro ou plusieurs clients actifs (mono-client).
- Écrire `request_status_history` dans la même transaction que la transition.

**Conséquences** :
- Le router `client` ne doit pas être réintroduit.
- Les tests d’intégration `check-requests.ts` couvrent l’espace client,
  l’ownership inter-client et les réclamations.
- `request_status_history` est append-only et protégé par RLS.
