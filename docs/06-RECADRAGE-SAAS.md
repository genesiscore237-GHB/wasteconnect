# 06 — Avenant au CDC : recadrage SaaS de WasteConnect

> **Statut** : avenant au CDC maître — **à valider par le porteur**.
> **Date** : 01/12/2026.
> **Source** : instruction du porteur du 01/12/2026, complétée par l'audit de l'agent.
> **Portée** : vision produit, typologie des utilisateurs, organisations, offres,
> abonnements, paiements, moteur de droits, espaces de travail, parcours public,
> ordre d'implémentation, tests et décisions à arbitrer.
> **Règle d'application** : aucun code de la couche SaaS avant validation de cet
> avenant. Le CDC `01_...` reste la base opérationnelle de la collecte ; cet
> avenant devient la référence de la couche SaaS après validation. En cas de
> conflit non tranché, la décision humaine prévaut.
>
> **Relation avec l'avenant territorial** : `docs/07-RECADRAGE-TERRITORIAL.md`
> définit le réseau de besoins/offres, les zones, le matching, les propositions,
> les accords et les transactions matières/transport. La mise en relation
> structurée bidirectionnelle est incluse dans le MVP ; la marketplace complète
> (stocks, lots complexes, négociation avancée) reste une évolution.

**Légende des marqueurs** :

- **[PORTEUR]** : exigence ou vision exprimée par le porteur.
- **[AGENT]** : constat, analyse ou recommandation de l'agent.
- **[À ARBITRER]** : décision non prise, à inscrire dans `QUESTIONS.md`/`DECISIONS.md`.
- **[EXISTANT]** : élément déjà présent dans le code ou les documents.

---

## 1. Mandat du porteur

### 1.1 Logique produit à retenir [PORTEUR]

La conception antérieure a principalement traité WasteConnect comme une
application de gestion des opérations de collecte. Cette compréhension est
insuffisante. La logique produit à formaliser est la suivante :

1. Une personne découvre WasteConnect depuis un espace public.
2. Elle comprend rapidement le fonctionnement de la plateforme et les services
   qu'elle peut lui apporter.
3. Elle identifie la catégorie correspondant à sa situation.
4. Elle crée son compte avec un parcours adapté à son profil.
5. Elle fournit les informations et justificatifs éventuellement nécessaires.
6. La plateforme lui présente les conditions d'accès, les offres, les
   fonctionnalités, les tarifs et les durées applicables à son profil.
7. Elle règle les frais qui lui sont demandés.
8. Après confirmation du paiement et satisfaction des conditions de
   vérification, son accès est activé.
9. Elle accède à son espace de travail et utilise les fonctionnalités autorisées
   pour son profil.
10. Elle peut suivre son abonnement, ses paiements, sa période de validité et
    renouveler son accès.
11. À expiration ou en cas de suspension, les restrictions applicables sont
    automatiquement mises en œuvre.

**Nuance explicite du porteur** : tous les profils ne doivent pas
nécessairement payer les mêmes frais, souscrire une formule identique ou payer
individuellement. Le modèle doit être étudié par catégorie d'utilisateur. Les
utilisateurs internes de WasteConnect ne sont pas des clients abonnés.

### 1.2 Exigences de méthode [PORTEUR]

- Reprendre en profondeur la conception, pas seulement ajouter un module
  d'abonnement.
- Vérifier la cohérence entre vision, modèle économique, profils, espaces,
  droits, paiements et opérations.
- Auditer les documents existants sans les considérer comme corrects par
  défaut.
- Ne pas supprimer les éléments opérationnels utiles (collecte, collecteurs,
  missions, destinations, réceptions, preuves, incidents).
- Ne pas créer artificiellement un portail par acteur.
- Ne pas inventer de tarif, partenaire, intégration ou règle réglementaire.
- Ne pas coder avant validation de la conception.

### 1.3 Livrables attendus [PORTEUR]

- Audit des documents 00 à 05 et du CDC initial.
- Typologie complète des utilisateurs.
- Modèle économique et offres.
- Séparation des flux financiers.
- Moteur de droits et d'accès.
- Espaces de travail et fonctionnalités par profil.
- Parcours d'inscription, de paiement et d'activation.
- Cycle de vie des abonnements.
- Cartographie des profils, matrice des droits, matrice profils/offres/fonctions.
- Registre des décisions restant à valider.
- Feuille de route avec dépendances et critères d'acceptation.
- Rapport final de recadrage avant toute implémentation.

---

## 2. Diagnostic de la conception antérieure

### 2.1 Ce qui est solide et à conserver [AGENT]

- Les trois espaces (client, collecteur, back-office) et le moteur métier
  central.
- La séparation stricte : demande ≠ mission ≠ collecte ≠ réception ≠ paiement
  ≠ valorisation.
- Les cycles de vie, les cas limites, les preuves, les incidents et les
  réclamations.
- La traçabilité, l'audit append-only, la RLS par tenant, le RBAC serveur.
- Les principes UX : mobile d'abord, états loading/vide/erreur, pas de faux
  succès, pas de hors-ligne métier.
- Le socle P1 déjà livré : auth, sessions, RBAC multi-rôle, RLS runtime,
  clients, demandes, devis, 82 tests, CI verte.

### 2.2 Ce qui est incomplet

La conception actuelle est une plateforme d'opérations, pas une plateforme SaaS
commerciale multi-profils. Il manque :

- site public de découverte ;
- parcours d'inscription par profil ;
- vérification des comptes et justificatifs ;
- organisations, appartenances et rôles par organisation ;
- offres commerciales, formules et quotas ;
- abonnements, échéances, renouvellement, grâce et suspension ;
- paiements d'accès distincts des paiements de collecte ;
- moteur d'entitlements ;
- administration commerciale centrale ;
- espaces de travail par organisation ;
- activation et routage après paiement ;
- matrice profils / offres / fonctionnalités.

### 2.3 Écart entre la vision du porteur et l'existant

| Étape de la vision | Existant au 01/12/2026 |
|---|---|
| Découverte publique | Aucun site public |
| Comprendre le fonctionnement | Aucune page de présentation |
| Identifier sa catégorie | Pas de typologie publique |
| Créer son compte par profil | Connexion back-office seulement ; inscription client prévue P3 |
| Fournir informations/justificatifs | Pas de vérification |
| Voir conditions/offres/tarifs/durées | Pas de catalogue d'offres |
| Payer les frais d'accès | Pas de paiement d'accès |
| Activation après paiement/vérification | Pas de moteur d'activation |
| Accéder à son espace | Back-office staff uniquement |
| Suivre abonnement/paiements/renouveler | Pas d'abonnement |
| Expiration/suspension automatique | Pas de gate de validité |

### 2.4 Contradictions principales

| # | Ancienne conception | Nouvelle vision | Impact |
|---|---|---|---|
| C1 | Plateforme d'opérations de collecte | Plateforme SaaS commerciale multi-profils | Refonte du CDC, des acteurs, des parcours |
| C2 | ADR-004 : mono-opérateur pilote | Multi-organisations, multi-profils, éventuellement multi-opérateurs | Modèle tenant/org à revoir |
| C3 | ADR-006 : plans Genesis uniquement | Offres, formules, quotas, abonnements par profil | Genesis actuel : 3 plans B2B, mêmes modules, par tenant |
| C4 | Le client paie sa collecte | Le client paierait son accès | Deux flux à séparer, modèle à arbitrer |
| C5 | Collecteur = donnée métier | Collecteur = utilisateur avec compte, vérification, offre | Compte + organisation + droits |
| C6 | Pas de politique d'abonnement | Moteur d'abonnement complet | Nouveau domaine métier |
| C7 | Mobile Money exclu du MVP | Paiement d'accès par Mobile Money | Décision + intégration à vérifier |
| C8 | Back-office d'abord | Onboarding et accès d'abord | Ordre de construction à inverser |
| C9 | RLS par tenant | RLS + scoping par organisation | Policies et contexte à étendre |
| C10 | RBAC sur `users.role` + rôles | Rôles par organisation, multi-appartenance | Modèle de membership |
| C11 | `payments` = paiements de collecte | 3 flux financiers distincts | Tables et ledgers séparés |
| C12 | 6 profils | 13 profils, dont entreprises, dépôts, recycleurs, partenaires | Typologie à construire |

### 2.5 Concepts métier absents

`Account`, `Profile`, `Organization`, `Membership`, `VerificationCase`,
`Offer`, `OfferVersion`, `Subscription`, `Entitlement`, `Quota`, `Invoice`,
`AccessPayment`, `ServicePayment`, `PartnerPayout`, `LedgerEntry`,
`GracePeriod`, `Renewal`, `Suspension`, `Refund`.

### 2.6 Audit document par document

| Document | À conserver | Incomplet | Contradictoire | Conséquence |
|---|---|---|---|---|
| `00_INSTRUCTIONS_IMPLEMENTATION.md` | Méthode, 3 espaces, pas de hors-ligne, tests | Profils, orgs, offres, abonnements, ordre | « Back-office d'abord » | Réécrire la méthode et l'ordre |
| `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` | Vision opérationnelle, acteurs de base, parcours collecte, MVP | Public, onboarding, orgs, vérification, offres, abonnements, paiements d'accès | Le client paie la collecte, pas l'accès ; 6 acteurs seulement | Ajouter chapitres SaaS, profils, orgs, offres, accès |
| `02_REFERENTIEL_METIER.md` | Séparation des objets, statuts, cas limites, audit | Compte/profil/org/membership, vérification, abonnement, entitlement, facture | Matrice de droits limitée à 4 rôles ; « organisation » évoquée sans modèle | Ajouter entités, statuts, règles |
| `03_SPECIFICATIONS_UX_UI.md` | 3 espaces, états, accessibilité, recette | Site public, onboarding, offre, paiement, activation, abonnement, admin org, paywall | Menu back-office sans offres/orgs/abonnements | Nouveaux parcours et écrans |
| `cdc.md` | Détail technique, cycles, moteur | Offres/abonnements (seulement « Offre » en évolution) | 3 profils internes, pas d'org ; phases opérations-first | Mettre à jour ou subordonner |
| `04_AUDIT_ENVIRONNEMENT_EXISTANT.md` | Constat initial | Ne reflète plus le code P1d.4 | — | Nouvel audit |
| `05_PLAN_IMPLEMENTATION.md` | Phases P0→P5 | Ordre commercial, orgs, abonnements | P1 back-office avant onboarding | Nouvelle feuille de route |
| `DECISIONS.md` | ADR techniques | ADR org/offres/accès/paiements | ADR-004 et ADR-006 à réviser | Nouveaux ADR |
| `QUESTIONS.md` | 34 questions | Questions commerciales | — | Q-035 et suivantes |
| `PROGRESS.md` / `CONFORMITE.md` | Matrice ops | Critères SaaS | — | Nouvelles lignes |

### 2.7 Audit du code existant

- 33 tables, dont `tenants`, `users`, `roles`, `permissions`, `user_roles`,
  `clients`, `client_users`, `collectors`, `requests`, `quotes`, `missions`,
  `payments`.
- Aucune table `organizations`, `memberships`, `verification_cases`, `offers`,
  `subscriptions`, `entitlements`, `invoices`, `access_payments`.
- `payments` concerne les prestations de collecte, pas l'accès.
- `client_users` et `collectors.user_id` existent, mais il n'y a pas de modèle
  d'organisation ni de rôle par organisation.
- RBAC : `users.role` + `user_roles`, au niveau utilisateur, pas par
  organisation.
- RLS : par tenant, pas par organisation.
- Aucun site public, onboarding, paywall, vérification ou abonnement.
- Genesis : contexte/SSO en 503/501, gates non branchées,
  `GENESIS_ENFORCE_* = 0`.
- Les plans Genesis actuels sont 3 offres B2B par tenant (Essentiel 20 000,
  Connecté 45 000, Premium 75 000 FCFA/mois), avec les mêmes modules et des
  sièges. Ils ne couvrent pas des offres par profil ni des abonnements de
  clients finaux.

### 2.8 Conclusion du diagnostic

L'ancienne conception est une bonne base opérationnelle, mais elle ne répond
pas à la vision d'une plateforme SaaS commerciale multi-profils. Le chemin
back-office → PWA collecteur → app client est incomplet : il manque la couche
identité/organisation/vérification/offres/abonnements/paiements d'accès, qui
doit venir avant les modules métier.

---

## 3. Vision produit corrigée

**WasteConnect est une plateforme SaaS multi-sided de collecte et de
valorisation des déchets** : le public découvre le service, chaque acteur
rejoint la plateforme selon son profil, fournit ses justificatifs, souscrit ou
paie selon le modèle qui lui correspond, puis travaille dans un espace de
travail cloisonné, avec des droits serveur liés à son identité, son
organisation, son rôle, sa vérification et son statut commercial.

### 3.1 Les trois couches

```text
1. DÉCOUVERTE PUBLIQUE
   Site public → fonctionnement → profils → offres → FAQ → inscription

2. ACCÈS COMMERCIAL
   Profil → compte → organisation → vérification → offre → paiement → activation

3. OPÉRATIONS
   Espace client / PWA collecteur / back-office org / back-office central
   → demandes, missions, preuves, réception, paiements de prestation, rapports
```

### 3.2 Principes

- Un compte n'est pas un profil : l'identité d'accès est distincte du rôle
  métier.
- Un utilisateur peut appartenir à plusieurs organisations avec des rôles
  différents.
- L'accès est calculé côté serveur à partir de plusieurs dimensions, pas d'un
  seul champ.
- Les flux financiers sont séparés : accès, prestation, partenaires.
- Aucun tarif inventé : les prix sont configurables et les décisions non prises
  sont tracées.
- Pas de portail par acteur : des espaces partagés avec des menus et permissions
  adaptés.
- Le métier des déchets reste central : la couche SaaS encadre les opérations,
  elle ne les remplace pas.

### 3.3 Limites de périmètre

WasteConnect n'est pas :

- une marketplace complète de matières au MVP ;
- une banque ou un établissement de paiement ;
- un service public de collecte ;
- un portail institutionnel complet ;
- une application hors-ligne.

---

## 4. Typologie complète des utilisateurs

### 4.1 Côté demande

| Profil | Finalité | Accès / inscription | Informations et vérifications | Modèle commercial | Offre / limites | Espace et opérations | Droits et cycle de vie |
|---|---|---|---|---|---|---|---|
| **Particulier / ménage** | Faire collecter ses déchets | Inscription autonome depuis le site public | Nom, téléphone, e-mail facultatif, adresse/zone, préférence de notification ; vérification légère | Gratuit + paiement à la collecte | Offre gratuite ; collecte ponctuelle ; récurrente optionnelle | App client : demandes, devis, suivi, paiements de collecte, réclamations | Ses données ; pas de back-office ; compte actif/suspendu |
| **Entreprise / commerce / institution** | Gérer plusieurs sites et utilisateurs | Inscription autonome ou invitation ; création d'organisation | Raison sociale, représentant, identifiant légal, facturation, sites ; justificatifs | Gratuit ou offre professionnelle + paiement à la collecte | Offre pro : sièges, sites, rapports, priorité ; limites par offre | App client + espace organisation : membres, sites, factures, activité | Rôles owner/admin/membre ; renouvellement, grâce, suspension |

### 4.2 Côté offre

| Profil | Finalité | Accès / inscription | Informations et vérifications | Modèle commercial | Offre / limites | Espace et opérations | Droits et cycle de vie |
|---|---|---|---|---|---|---|---|
| **Collecteur indépendant** | Exécuter des missions | Inscription + validation | Identité, photo, zones, catégories, capacité, véhicule, documents | Gratuit + commission par mission | Offre gratuite ; commission ; pas d'abonnement d'entrée | PWA collecteur : missions, acceptation, intervention, preuves, incidents, revenus | Ses missions ; vérification, suspension, radiation |
| **Entreprise de collecte / précollecteur** | Gérer des équipes et des missions | Inscription organisation + validation | Documents société, assurances, autorisations, équipes, véhicules | Abonnement organisation + commission éventuelle | Offre org : sièges, sites, dispatch, rapports | Back-office org + PWA pour les agents | Admin/manager/agent ; renouvellement, sièges, suspension |
| **Transporteur** | Transporter des flux | Invitation / contrat | Société, véhicules, documents | Paiement à la mission / contrat | Contrat ; pas d'abonnement autonome | Espace web restreint : missions de transport | Missions assignées ; expiration du contrat |
| **Gestionnaire de dépôt / centre de réception** | Réceptionner et tracer | Invitation / validation | Site, autorisation, capacité | Gratuit / contrat au MVP | Réception ; offre premium plus tard | Espace web : réceptions, réserves, quantités | Réception uniquement ; contrat, suspension |
| **Recycleur / valorisateur** | Valoriser les matières | Invitation / contrat | Site, autorisation, capacité, matières | Gratuit / contrat, premium plus tard | Réception, lots, valorisation | Espace web : lots, valorisation, historique | Ses lots ; contrat, évolution |
| **Organisation partenaire** | Coordination, financement, appui | Invitation / contrat | Convention, contact, périmètre | Contractuel / sponsorisé | Espace partenaire | Espace web restreint : rapports, activité | Lecture/rapport ; contrat |

### 4.3 Côté interne

| Profil | Finalité | Accès | Modèle | Espace et droits |
|---|---|---|---|---|
| **Agent d'exploitation** | Traiter demandes, missions, incidents | Compte interne créé par admin | Gratuit | Back-office ops, périmètre défini |
| **Responsable d'organisation** | Piloter son organisation | Compte org | Inclus dans l'offre org | Back-office org : membres, sites, activité, abonnement |
| **Administrateur d'organisation** | Gérer les membres et paramètres de l'org | Compte org | Inclus | Back-office org : rôles internes, factures, limites |
| **Administrateur général WasteConnect** | Gérer la plateforme commerciale | Compte central | Gratuit | Admin centrale : orgs, offres, abonnements, paiements d'accès, référentiels, supervision |
| **Super administrateur technique** | Opérations techniques exceptionnelles | Compte de rupture | Gratuit | Accès restreint, journalisé, sans usage métier courant |

### 4.4 Règles de typologie

- Les profils ne sont pas des portails : cinq supports suffisent.
- Un utilisateur peut cumuler plusieurs profils et appartenir à plusieurs
  organisations.
- Les utilisateurs internes ne paient jamais et ne sont pas des clients
  abonnés.
- Le super administrateur technique n'est pas un profil métier courant ; c'est
  un accès de rupture, journalisé et limité.

### 4.5 Obligations financières et historique

Les obligations financières, l'historique de paiements, les règles d'expiration,
de renouvellement, de suspension, de réactivation et de résiliation sont
détaillés par modèle commercial aux sections 6 et 7. Chaque profil doit pouvoir
consulter :

- son statut de compte et de vérification ;
- son offre et sa période de validité ;
- ses factures et paiements d'accès ;
- ses paiements de prestation ;
- ses éventuels reversements ou commissions ;
- l'historique de ses changements d'offre et de statut.

---

## 5. Organisations et espaces de travail

### 5.1 Hiérarchie recommandée

```text
Tenant (opérateur / instance Genesis)
  └── Organization (client entreprise, société de collecte, dépôt, recycleur, partenaire)
        ├── Membership (utilisateur ↔ organisation ↔ rôle)
        ├── Sites / établissements
        ├── Activités (demandes, missions, réceptions)
        └── Abonnement / factures / limites
```

- **Tenant** : unité d'exploitation et de facturation Genesis. Un seul tenant au
  pilote (ADR-004), extensible.
- **Organization** : entité métier avec type, statut, vérification, propriétaire,
  facturation.
- **Membership** : un utilisateur peut appartenir à plusieurs organisations avec
  un rôle différent dans chacune.
- **Profil** : nature métier de l'utilisateur (client, collecteur, agent,
  admin…). Un utilisateur peut cumuler des profils.
- **Rôle** : ensemble de permissions, dans une organisation.
- **Permission** : action autorisée.
- **Vérification** : statut indépendant du compte et de l'abonnement.
- **Abonnement** : statut commercial, individuel ou d'organisation.
- **Entitlement** : fonctionnalités et quotas accordés par l'offre.

### 5.2 Types d'organisations

| Type | Exemples | Usage |
|---|---|---|
| `client` | Entreprise, commerce, institution | Demander des collectes, gérer des sites |
| `collector` | Société de collecte, précollecteur | Gérer des équipes et des missions |
| `depot` | Centre de réception | Réceptionner et tracer |
| `recycler` | Valorisation | Traiter des lots |
| `partner` | ONG, institution, partenaire | Coordination, rapports |
| `internal` | WasteConnect | Administration centrale |

### 5.3 Multi-organisation

- Un utilisateur peut être membre de plusieurs organisations.
- Un contexte d'organisation active est stocké en session ; l'utilisateur peut
  changer d'organisation.
- Les données sont filtrées par `tenant_id` et `organization_id`.
- Les rôles sont attachés au membership, pas au seul utilisateur.
- Un utilisateur interne WasteConnect n'est pas membre d'une organisation
  cliente ; il a un rôle interne.
- Les changements d'organisation active sont journalisés.

### 5.4 Espaces de travail

| Espace | Utilisateurs | Contenu |
|---|---|---|
| **Site public** | Tous | Découverte, fonctionnement, profils, offres, FAQ, inscription |
| **App client** | Particuliers, membres d'organisations clientes | Demandes, devis, suivi, paiements de collecte, réclamations, abonnement |
| **PWA collecteur** | Collecteurs indépendants ou agents d'une société | Missions, acceptation, intervention, preuves, incidents, revenus |
| **Web régie** | Organisations clientes, collecteurs, dépôts, recycleurs, transporteurs, partenaires | Tableau de bord, membres, sites, activité, réception, factures, abonnement |
| **Web central** | Admin WasteConnect, ops, support | Organisations, offres, abonnements, paiements d'accès, vérifications, référentiels, supervision, KPI |

### 5.5 Trois niveaux d'administration

1. **Administration commerciale centrale** : organisations, offres,
   abonnements, paiements d'accès, vérifications, rôles globaux, KPI
   commerciaux.
2. **Exploitation centrale** : clients, collecteurs, demandes, missions,
   réceptions, réclamations, paiements de prestation, rapports opérationnels.
3. **Administration d'organisation** : membres, rôles internes, sites, activité,
   abonnement et limites de l'organisation.

Chaque niveau a ses permissions ; aucun niveau ne doit hériter
automatiquement de tous les pouvoirs.

---

## 6. Modèle commercial et abonnements

### 6.1 Recommandation [AGENT] : hybride B2B2C, pas de paywall universel

| Profil | Modèle recommandé | Qui paie | Justification |
|---|---|---|---|
| Particulier / ménage | Gratuit + paiement à la collecte | Le client paie la prestation | Le CDC prévoit le paiement de la collecte ; un abonnement d'accès serait une barrière à l'adoption |
| Entreprise / commerce / institution | Gratuit ou offre professionnelle + paiement à la collecte | L'organisation | Les fonctions avancées justifient un abonnement, pas l'accès de base |
| Collecteur indépendant | Gratuit + commission par mission | Le collecteur ou la plateforme selon le flux | Éviter un droit d'entrée qui exclut les petits collecteurs |
| Entreprise de collecte / précollecteur | Abonnement organisation + commission éventuelle | L'entreprise | Besoin de multi-utilisateurs et de pilotage |
| Transporteur | Contrat / invitation, paiement à la mission | Le donneur d'ordre | Pas de besoin d'abonnement autonome |
| Gestionnaire de dépôt | Gratuit / contrat au MVP, premium plus tard | Le dépôt ou l'opérateur | Le portail autonome n'est pas confirmé au MVP |
| Recycleur / valorisateur | Gratuit / contrat, premium plus tard | Le recycleur ou le partenaire | La valorisation est une évolution |
| Organisation partenaire | Contractuel, gratuit ou sponsorisé | Le partenaire | Pas de self-service par défaut |
| Agents / responsables / admins internes | Gratuit | WasteConnect | Les internes ne sont pas des clients |

### 6.2 Pourquoi pas un abonnement d'accès pour tous

- Le CDC dit que le client paie sa collecte, pas l'accès.
- Le marché camerounais du pilote supporte mal un abonnement d'entrée pour un
  service de collecte.
- Les plans Genesis sont B2B, par tenant, pas par client final.
- Un paywall universel exigerait un nouveau domaine commercial lourd, alors que
  la valeur se crée sur les transactions de collecte et les abonnements
  professionnels.

### 6.3 Sources de revenus recommandées

1. Abonnements professionnels (entreprises, collecteurs organisés,
   dépôts/recycleurs).
2. Commission ou frais de service par collecte/mission.
3. Options premium (rapports, multi-sites, priorité, analytics).
4. Partenariats contractuels.
5. Plus tard : marketplace complète de matières, stocks/lots complexes,
   valorisation (le matching structuré est traité dans `docs/07`).

### 6.4 Concepts et cycle de vie

- **Offer** : offre commerciale ciblant un type de profil.
- **OfferVersion** : version tarifaire et fonctionnelle, historisée.
- **Subscription** : engagement d'un utilisateur ou d'une organisation sur une
  offre, pour une période.
- **Entitlement** : fonctionnalités et quotas accordés.
- **Invoice** : facture d'accès.
- **AccessPayment** : paiement d'accès.
- **GracePeriod** : période de tolérance après échéance.
- **Renewal** : renouvellement automatique ou manuel.
- **Suspension** : restriction après défaut de paiement ou décision admin.

```text
Draft → Trialing → Active → PastDue → Grace → Suspended → Cancelled/Expired
                                      └── Réactivation possible
```

### 6.5 Règles

- Une offre définit : audience, période, prix, devise, essai, grâce,
  fonctionnalités, quotas, sièges, sites.
- Un abonnement peut être individuel (collecteur) ou d'organisation
  (entreprise).
- Les membres d'une organisation héritent des droits de l'abonnement, mais
  gardent leurs rôles.
- Changement de formule : prorata ou date de prochaine période (à décider).
- Renouvellement : manuel au MVP, automatique ensuite si un moyen de paiement
  récurrent est vérifié.
- Suspension : accès en lecture seule ou blocage selon la politique (à décider).
- Remboursements/annulations : politique à définir ; toujours historisés.
- L'admin central crée/modifie/active/désactive les offres sans code.

### 6.6 Intégration Genesis [À ARBITRER]

- Genesis fournit l'abonnement logiciel du tenant (plan, sièges, modules).
- Les offres par profil/organisation sont un catalogue commercial
  WasteConnect.
- Trois options :
  - **C1** : Genesis porte aussi ces offres (extension `PLAN_DEFINITIONS`).
  - **C2** : WasteConnect porte un catalogue local, avec ADR de dérogation.
  - **C3** : hybride — Genesis pour le plan logiciel de l'opérateur, catalogue
    local pour les offres de profils/organisations.
- Recommandation de l'agent : **C3**, avec ADR explicite.

### 6.7 Entités proposées

- `offers`, `offer_versions`, `subscriptions`, `subscription_items`,
  `entitlements`.
- `access_invoices`, `access_payments`, `access_payment_events`.
- `verification_cases`, `verification_documents`.
- `organizations`, `memberships`, `organization_sites`.

---

## 7. Flux financiers

### 7.1 Trois flux strictement séparés

| Flux | Débiteur → bénéficiaire | Objet | Preuve | Statuts |
|---|---|---|---|---|
| **A. Accès plateforme** | Utilisateur/organisation → WasteConnect | Abonnement, formule, période | Facture + paiement | En attente, déclaré, confirmé, échoué, remboursé, annulé |
| **B. Prestation de collecte** | Client → opérateur/collecteur | Collecte, devis, facture | Devis + paiement + reçu | Attendu, déclaré, à vérifier, confirmé, rejeté, contesté, remboursé |
| **C. Flux partenaires** | WasteConnect/opérateur → collecteur, dépôt, partenaire | Commission, rémunération, reversement | Relevé + paiement | Calculé, approuvé, payé, contesté, annulé |

### 7.2 Règles communes

- Un paiement déclaré n'est jamais confirmé automatiquement.
- Chaque paiement a : montant, devise, mode, date, référence, auteur,
  bénéficiaire, objet.
- Rapprochement manuel au MVP, avec identité du vérificateur.
- Idempotence : pas de double soumission, pas de double comptage.
- Remboursements/annulations : écritures historisées, jamais de suppression.
- Reçus et exports par flux, jamais mélangés.
- Aucune intégration Mobile Money inventée : au MVP, saisie manuelle ; ensuite,
  MTN MoMo / Orange Money via un agrégateur vérifié, après étude de faisabilité.

### 7.3 Tables recommandées

- `access_invoices`, `access_payments`, `access_payment_events`.
- `service_quotes`, `service_invoices`, `service_payments` (ou renommer
  l'actuel `payments`).
- `partner_payouts`, `partner_payout_items`.
- `ledger_entries` en lecture seule pour la consolidation, avec `flow_type`
  strict.
- `verification_cases`, `verification_documents`.

---

## 8. Moteur de droits et contrôle d'accès

### 8.1 Décision d'accès

```text
can(user, org, action, resource) =
  authenticated
  AND account_active
  AND verification_ok (si le profil l'exige)
  AND membership_active(user, org)
  AND role_permission(membership.role, action)
  AND subscription_active_or_grace(org/user)
  AND offer_includes(feature)
  AND within_quota
  AND not_admin_restricted
```

### 8.2 Dimensions à ne jamais confondre

| Dimension | Question | Stockage |
|---|---|---|
| Authentification | Qui es-tu ? | `users`, `sessions` |
| Profil | Quel type d'acteur ? | `profiles` |
| Organisation | Pour quelle entité ? | `organizations`, `memberships` |
| Rôle | Quel rôle dans cette org ? | `roles`, `memberships` |
| Permission | Quelle action ? | `permissions` |
| Vérification | Es-tu vérifié ? | `verification_cases` |
| Abonnement | As-tu payé ? | `subscriptions` |
| Offre | À quoi as-tu droit ? | `offers`, `entitlements` |
| Restrictions | Es-tu suspendu/lecture seule ? | `subscriptions`, `accounts` |

### 8.3 Règles

- Contrôle serveur à chaque procédure ; l'UI n'est qu'un reflet.
- Deny-by-default.
- Un utilisateur multi-org a un contexte actif ; le serveur vérifie
  l'appartenance à chaque requête.
- Un changement d'offre/abonnement prend effet sans reconnexion (ou après
  rafraîchissement de session).
- Les super admins techniques ont un accès de rupture, journalisé, sans usage
  métier courant.
- Les tests doivent couvrir : non vérifié, paiement en attente, expiré,
  suspendu, hors quota, mauvaise org, rôle insuffisant, multi-rôle.

### 8.4 Matrice de tests d'accès

| Cas | Résultat attendu |
|---|---|
| Inscription réussie | Compte créé, vérification en attente |
| Informations incomplètes | Blocage, message explicite |
| Vérification refusée | Accès refusé ou limité, motif affiché |
| Paiement en attente | Accès non activé, état explicite |
| Paiement confirmé | Activation |
| Paiement échoué | Accès refusé, relance possible |
| Activation | Espace de travail accessible |
| Expiration | Lecture seule ou blocage selon politique |
| Renouvellement | Prolongation, historique |
| Suspension administrative | Blocage/lecture seule, motif |
| Réactivation | Rétablissement, journal |
| Fonctionnalité non incluse | Refus serveur, proposition d'offre |
| Données d'une autre organisation | Refus, aucun fuite |
| Plusieurs utilisateurs dans une org | Droits par rôle |
| Cumul de rôles | Union des permissions, périmètre correct |
| Doublons de paiement | Idempotence, pas de double comptage |
| Transaction contestée | Statut contesté, historique |
| Rapprochement | Confirmation par vérificateur, trace |

---

## 9. Parcours public et onboarding

### 9.1 Site public

- Présentation claire de WasteConnect.
- Fonctionnement en quelques étapes.
- Profils concernés.
- Offres et conditions d'accès.
- FAQ.
- Inscription.
- Contact.

### 9.2 Parcours progressif

```text
Découverte → choix du profil → formulaire adapté → vérification
→ offre → récapitulatif → paiement → confirmation
→ activation → orientation vers l'espace → onboarding guidé
```

### 9.3 Exigences UX

- Court, rassurant, simple.
- Adapté aux téléphones Android modestes.
- Formulaires progressifs, sauvegarde des saisies.
- Messages d'erreur explicites.
- Aucun faux succès.
- Aucune promesse de fonctionnalité non disponible.
- Affichage clair du statut : en attente, vérification, paiement, actif,
  expiré, suspendu.

---

## 10. Métier des déchets conservé

Les fonctionnalités opérationnelles restent importantes et doivent s'inscrire
dans la nouvelle architecture :

- Demandes de collecte ponctuelles et récurrentes.
- Clients et lieux de service.
- Collecteurs et prestataires.
- Affectations et missions.
- Suivi des interventions.
- Preuves.
- Réception en destination.
- Incidents et réclamations.
- Paiements de prestation.
- Rapports et statistiques.

Distinctions à conserver :

- collecte réalisée ≠ réception confirmée ≠ valorisation documentée ;
- paiement déclaré ≠ paiement confirmé ;
- quantité estimée ≠ mesurée ≠ réceptionnée ≠ valorisée.

Chaque profil n'accède qu'aux fonctions utiles à sa mission.

---

## 11. Ordre d'implémentation recommandé

| Phase | Contenu | Dépendances | Critères d'acceptation |
|---|---|---|---|
| 0. Validation | Décisions D1→D16, révision docs, ADR | Aucune | Docs validés, questions tranchées |
| 1. Identité et organisations | Comptes, profils, organisations, memberships, vérification | 0 | Un utilisateur peut créer un compte, une org, inviter des membres |
| 2. RBAC org | Rôles par org, permissions, contexte actif, RLS org | 1 | Refus par rôle/org testés |
| 3. Offres et abonnements | Catalogue, versions, souscriptions, entitlements | 2 | Admin crée une offre ; un compte souscrit |
| 4. Paiements d'accès | Factures, paiements, rapprochement, grâce, suspension | 3 | Paiement confirmé → activation ; échec → restriction |
| 5. Moteur d'accès | Guards, read-only, quotas, expiration | 4 | Matrice de tests complète |
| 6. Public et onboarding | Site, parcours par profil, activation, routage espace | 5 | Parcours complet testé |
| 7. Admin centrale | Organisations, offres, abonnements, paiements, vérifications | 6 | Admin peut tout piloter sans code |
| 8. Espaces métier | App client, PWA collecteur, web org, ops | 7 | Parcours nominal par profil |
| 9. Paiements de prestation | Devis, factures, paiements, partenaires | 8 | Flux A/B/C séparés |
| 10. Rapports | KPI, exports, consolidation | 9 | Indicateurs cohérents |

### 11.1 Tranche MVP recommandée

- Site public + 3 parcours : ménage, collecteur indépendant, société de
  collecte.
- Admin centrale : organisations, offres, abonnements, paiements d'accès,
  vérifications.
- App client : demande, devis, paiement de collecte.
- PWA collecteur : missions, preuves.
- Web org : membres, sites, abonnement.
- Paiement manuel uniquement ; Mobile Money plus tard.
- Reporter : transporteurs, dépôts autonomes, recycleurs, marketplace,
  multi-pays.

### 11.2 Ce qu'on fait du code existant

- Conserver : auth, sessions, RBAC (à étendre), RLS, audit, clients, demandes,
  devis.
- Migrer : `clients` → `organizations` de type client ; `collectors` → users +
  profils ; `payments` → `service_payments`.
- Ajouter : organisations, memberships, vérifications, offres, abonnements,
  entitlements, factures, paiements d'accès.
- Ne pas poursuivre P1e tel quel avant la refonte org/profil.

---

## 12. Exigences de qualité et tests

Pour chaque profil, tester :

- inscription réussie ;
- informations incomplètes ;
- vérification refusée ;
- paiement en attente ;
- paiement confirmé ;
- paiement échoué ;
- activation ;
- expiration ;
- renouvellement ;
- suspension administrative ;
- réactivation ;
- accès à une fonctionnalité non incluse ;
- tentative d'accès aux données d'une autre organisation ;
- plusieurs utilisateurs dans une même organisation ;
- cumul de plusieurs rôles.

Pour les opérations financières, tester également :

- doublons ;
- transactions contestées ;
- rapprochements ;
- remboursements ;
- annulations.

Aucune fonctionnalité ne doit être déclarée terminée sans tests exécutés et
preuves vérifiables.

---

## 13. Registre des décisions à arbitrer

| # | Décision | Recommandation de l'agent | Bloquant ? | Statut |
|---|---|---|---|---|
| D1 | Modèle commercial global | Hybride B2B2C + commissions | Oui | À ARBITRER |
| D2 | Les clients paient-ils l'accès ? | Non : gratuit + paiement à la collecte | Oui | À ARBITRER |
| D3 | Les collecteurs paient-ils ? | Non : commission par mission | Oui | À ARBITRER |
| D4 | Les sociétés de collecte paient-elles ? | Abonnement organisation | Oui | À ARBITRER |
| D5 | Dépôts/recycleurs au MVP ? | Gratuit/contrat, portail plus tard | Non | À ARBITRER |
| D6 | Mono-tenant ou multi-tenant ? | Un tenant pilote, organizations internes | Oui | À ARBITRER |
| D7 | Genesis ou catalogue local pour les offres ? | Genesis pour le logiciel, local pour les offres de profils | Oui | À ARBITRER |
| D8 | Vérification par profil | Client léger, collecteur/entreprise renforcé | Oui | À ARBITRER |
| D9 | Durées, essai, grâce, remboursement | À définir, configurables | Oui | À ARBITRER |
| D10 | Mobile Money | Manuel au MVP, agrégateur vérifié ensuite | Oui | À ARBITRER |
| D11 | Inscription libre ou invitation | Libre pour clients/collecteurs, invitation pour dépôts/partenaires | Oui | À ARBITRER |
| D12 | Propriété des organisations | Un propriétaire + admins | Oui | À ARBITRER |
| D13 | Portée des données | `tenant_id` + `organization_id` + RLS | Oui | À ARBITRER |
| D14 | Commissions/reversements | À définir avec les partenaires | Oui | À ARBITRER |
| D15 | Tranche MVP | 3 profils + admin centrale + paiement manuel | Oui | À ARBITRER |
| D16 | Contrats juridiques | À formaliser avant pilote | Oui | À ARBITRER |

---

## 14. Impacts documentaires

| Document | Correction |
|---|---|
| `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` | Ajouter la vision SaaS, les 13 profils, le site public, l'onboarding, les organisations, les offres, les abonnements, les 3 flux financiers, le moteur d'accès, les espaces. |
| `02_REFERENTIEL_METIER.md` | Ajouter compte/profil/org/membership/vérification/offre/abonnement/entitlement/facture ; statuts et règles ; matrice de droits par org. |
| `03_SPECIFICATIONS_UX_UI.md` | Ajouter site public, onboarding, vérification, choix d'offre, paiement, activation, gestion d'abonnement, admin org, états paywall/lecture seule, multi-org. |
| `00_INSTRUCTIONS_IMPLEMENTATION.md` | Mettre à jour la méthode et l'ordre : identité/orgs/offres avant modules métier. |
| `04_AUDIT_ENVIRONNEMENT_EXISTANT.md` | Remplacer par l'audit du code P1d.4 et l'écart avec la nouvelle vision. |
| `05_PLAN_IMPLEMENTATION.md` | Nouvelle feuille de route avec dépendances et critères d'acceptation. |
| `DECISIONS.md` | Réviser ADR-004/006 ; ajouter ADR org, offres, paiements, entitlements. |
| `QUESTIONS.md` | Ajouter Q-035 et suivantes (décisions D1→D16). |
| `PROGRESS.md` / `CONFORMITE.md` | Nouvelles lignes/critères SaaS. |
| `README.md` | Repositionner le produit. |
| `cdc.md` | Mettre à jour §5.2, §6, §10, §15 ; le garder comme annexe subordonnée. |

**Format compact recommandé** : conserver cet avenant `06` comme document de
référence de la couche SaaS, et faire des renvois depuis 01/02/03 pour éviter la
duplication.

---

## 15. Règles de conduite pour la suite

- Ne commence aucune modification du code avant validation de la conception et
  audit de l'environnement existant.
- Ne présume pas que tous les profils paient.
- Ne confonds jamais abonnement à WasteConnect et paiement d'une collecte.
- Ne confonds jamais rôle, profil, organisation, abonnement et permission.
- Ne suppose pas qu'un utilisateur interne est un client commercial.
- Ne développe pas un module sans avoir défini ses utilisateurs et ses droits.
- Ne crée pas de fonctionnalités uniquement pour enrichir artificiellement le
  produit.
- Ne prends aucune décision commerciale importante sans la signaler.
- Ne supprime pas les éléments pertinents des travaux antérieurs sans
  justification.
- N'invente ni tarif, ni partenaire, ni intégration, ni règle réglementaire.
- Ne déclare jamais une fonctionnalité conforme sans preuve.

---

## 16. Statut et prochaine étape

**Enregistré le 01/12/2026.** Cet avenant capture la vision du porteur, l'audit
de l'agent, les recommandations, les décisions à arbitrer et l'ordre
d'implémentation proposé.

**Non validé à ce stade.** Aucun code de la couche SaaS ne doit être écrit avant
validation des décisions D1→D16, en particulier D1, D2, D3, D4, D6, D7, D8, D9,
D10, D11, D13 et D15.

**Prochaine étape** : le porteur valide ou modifie les décisions, puis les
documents 00→05 sont mis à jour pour refléter la conception validée.
