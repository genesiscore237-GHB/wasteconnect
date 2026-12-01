# 04 — Conception de l'écosystème, des acteurs, des comptes et des espaces de travail

> **Série « Conception approfondie » 04-06 — 01/12/2026.**
> Ce document complète les documents 00, 01, 02 et 03. Il définit qui utilise
> WasteConnect, avec quels comptes, activités, organisations, vérifications,
> abonnements, droits et espaces de travail.
> Les fichiers `04_AUDIT_ENVIRONNEMENT_EXISTANT.md` et
> `05_PLAN_IMPLEMENTATION.md` appartiennent à la série « pilotage initial » et
> restent valides ; ils ne sont pas remplacés par ce document.
> **Statut : à valider.** Aucun code avant validation.

---

## 1. Objectif et périmètre

### 1.1 Objectif

Décrire l'écosystème humain et organisationnel de WasteConnect, puis définir
les mécanismes de compte, d'activité, d'organisation, de vérification,
d'abonnement, de droits et d'espace de travail nécessaires pour que chaque
acteur puisse utiliser la plateforme sans confusion, sans mélange de données et
sans faux droits.

### 1.2 Périmètre

Inclus :

- cartographie des acteurs et sous-profils ;
- personne, compte, profil, activité, organisation, établissement, rôle,
  permission, abonnement, contrat, espace de travail ;
- multi-activités et multi-organisations ;
- cycle de création de compte et d'activation ;
- vérifications et documents ;
- offres, abonnements et droits d'accès ;
- espaces de travail et administration ;
- cas limites, statuts, transitions, permissions et tests.

Exclus :

- le moteur territorial et les publications (document 05) ;
- le marché des matières, les prix, la logistique et la traçabilité
  (document 06) ;
- les règles opérationnelles détaillées de collecte, mission, réception et
  preuve (documents 01/02) ;
- les tarifs réels, qui restent à valider.

### 1.3 Relation avec les documents existants

- `01_CDC` : vision, acteurs de base, parcours, MVP.
- `02_REFERENTIEL` : règles métier, statuts, cycles.
- `03_UX` : écrans et comportements.
- `docs/06-RECADRAGE-SAAS.md` : avenant commercial (offres, abonnements,
  paiements d'accès).
- `docs/07-RECADRAGE-TERRITORIAL.md` : avenant territorial (publications,
  matching, matières, transport).
- Le présent document est la référence pour **comptes, activités,
  organisations, vérifications, droits et espaces**. La matrice de couverture
  de l'existant est en annexe B.

---

## 2. Principes métier

1. **Une personne n'est pas un compte.** Le compte est l'identité d'accès ; la
   personne est l'identité réelle.
2. **Un compte n'est pas un profil.** Un compte peut porter plusieurs profils
   métier.
3. **Un profil n'est pas une activité.** Le profil est la nature de l'acteur ;
   l'activité est ce qu'il fait concrètement (collecter, vendre, acheter,
   transporter, recevoir, transformer).
4. **Une organisation n'est pas un utilisateur.** Elle a des membres, des
   sites, des rôles, des abonnements et des responsabilités.
5. **Un abonnement n'est pas une autorisation réglementaire.** Payer ne donne
   pas le droit d'exercer une activité réglementée.
6. **Une vérification n'est pas un abonnement.** Un compte vérifié sans
   abonnement n'a pas les droits payants ; un abonnement actif sans
   vérification ne donne pas les droits réglementés.
7. **Un utilisateur interne n'est pas un client commercial.** Les agents
   WasteConnect ne paient pas et ne sont pas des abonnés.
8. **Les droits sont calculés côté serveur.** Masquer un menu ne protège rien.
9. **Deny-by-default.** Sans droit explicite, l'action est refusée.
10. **Aucun tarif inventé.** Les prix et conditions non validés restent
    configurables et inscrits au registre des décisions.
11. **Parcours progressif.** On ne demande pas toutes les informations dès la
    première minute ; on les demande quand l'activité l'exige.
12. **Historique conservé.** La suspension, l'expiration ou la résiliation ne
    suppriment pas les données et opérations passées.

---

## 3. Acteurs concernés

### 3.1 Familles d'acteurs

| Famille | Acteurs |
|---|---|
| Demande | Particuliers/ménages, commerces, restaurants, hôtels, entreprises, industries, établissements, institutions, collectivités |
| Collecte et logistique | Précollecteurs, collecteurs indépendants, entreprises de collecte, transporteurs, manutentionnaires, trieurs |
| Marché et valorisation | Agrégateurs, vendeurs de matières, acheteurs, recycleurs, transformateurs, centres de regroupement, centres de réception, opérateurs de traitement |
| Partenaires | Partenaires institutionnels, ONG, programmes, collectivités partenaires |
| Interne | Admin central, exploitation, finance, vérification, modération, support, analyste |

### 3.2 Tableau maître des acteurs

Légende phase : **MVP** = pilote initial, **V2** = après validation, **V3** =
évolution.

| Catégorie / sous-profils | Identité et finalité | Besoins et offres | Informations et documents | Vérification | Modèle commercial | Droits et fonctions | Espace | Interactions | Phase |
|---|---|---|---|---|---|---|---|---|---|
| **Particulier / ménage** | Personne qui produit des déchets et demande un service | Besoin de collecte, vente de matières triées | Nom, téléphone, e-mail facultatif, adresse/zone, préférences | Légère | Gratuit + paiement à la collecte | Publier, rechercher, suivre, payer, réclamer | App client | Collecteurs, acheteurs | MVP |
| **Commerce** | Petit établissement produisant des déchets réguliers | Collecte récurrente, vente de cartons/plastiques | Raison sociale, contact, site, activité, volumes | Légère à moyenne | Gratuit/pro + collecte | Publier, multi-sites, suivi | App client + web | Collecteurs, acheteurs | MVP |
| **Restaurant** | Établissement avec déchets organiques et emballages | Collecte fréquente, huiles usagées si autorisées | Établissement, contact, site, volumes, catégories | Moyenne | Gratuit/pro + collecte | Publier, suivre, vendre | App client + web | Collecteurs, acheteurs | MVP |
| **Hôtel** | Établissement multi-services | Collecte, tri, matières | Établissement, sites, volumes, catégories | Moyenne | Pro + collecte | Multi-sites, rapports | Web + app | Collecteurs, acheteurs | V2 |
| **Entreprise** | Organisation avec activités multiples | Collecte, achat/vente de matières, transport | Société, représentant, ID légal, sites, facturation | Renforcée | Pro/org + collecte | Multi-utilisateurs, publications, rapports | Web régie + app | Tous | MVP |
| **Industrie** | Site industriel avec flux importants | Collecte, approvisionnement, traitement | Société, sites, autorisations, volumes | Renforcée | Contrat/org | Publications, contrats, rapports | Web régie | Collecteurs, transformateurs | V2 |
| **Établissement** | École, clinique non dangereuse, administration, etc. | Collecte, achats, reporting | Établissement, représentant, sites | Moyenne | Contrat/gratuit | Publications, rapports | Web + app | Collecteurs, acheteurs | V2 |
| **Institution** | Organisme public ou parapublic | Collecte, achats, coordination | Institution, représentant, sites, marchés | Renforcée | Contrat | Publications, rapports, transparence | Web régie | Tous | V2 |
| **Collectivité** | Mairie, commune, district | Service territorial, coordination | Collectivité, périmètre, sites | Renforcée | Contrat | Publications, KPI territoriaux | Web régie | Tous | V2 |
| **Précollecteur** | Collecteur de proximité, souvent informel ou micro-entreprise | Missions, vente de matières | Identité, zones, catégories, capacité, véhicule, documents | Renforcée | Gratuit + commission | Missions, propositions, preuves | PWA | Producteurs, agrégateurs | MVP |
| **Collecteur indépendant** | Professionnel équipé | Missions, zones, capacités | Identité, zones, catégories, capacité, véhicule | Renforcée | Gratuit + commission | Missions, propositions, preuves | PWA | Producteurs | MVP |
| **Entreprise de collecte** | Société avec équipes et flotte | Contrats, missions, dispatch | Société, assurances, autorisations, équipes, véhicules | Renforcée | Abonnement org + commission | Équipes, dispatch, rapports | Web régie + PWA | Clients, transporteurs | MVP |
| **Transporteur** | Flotte, artisan ou broker | Transport de matières | Société, véhicules, capacités, documents | Renforcée | Paiement à la mission | Transport, preuves | Web + PWA | Collecteurs, acheteurs | MVP |
| **Manutentionnaire** | Chargement/déchargement, manutention | Services de manutention | Identité, équipements, zones | Moyenne | Paiement à la mission | Interventions | Web/PWA | Collecteurs, dépôts | V2 |
| **Trieur** | Tri, contrôle qualité | Services de tri | Site, procédés, capacités | Renforcée | Contrat/commission | Réception, tri, qualité | Web | Collecteurs, acheteurs | V2 |
| **Agrégateur** | Achète, stocke, regroupe, revend | Lots, stocks, achats/ventes | Société, sites, capacités, finances | Renforcée | Abonnement/commission | Lots, prix, rapports | Web régie | Vendeurs, acheteurs | V2 |
| **Vendeur de matières** | Détenteur de matières | Lots à vendre | Identité/société, matière, quantité, lieu | Selon profil | Gratuit/commission | Publier, négocier, vendre | App/web | Acheteurs | MVP |
| **Acheteur de matières** | Recherche des matières | Besoins d'achat | Société, matières, volumes, zones | Renforcée | Gratuit/contrat/abonnement | Rechercher, proposer, acheter | Web régie | Vendeurs | MVP |
| **Recycleur** | Transforme les matières | Achat, réception, traitement | Site, autorisation, capacité, matières | Renforcée | Contrat/abonnement | Réception, traitement, traçabilité | Web régie | Collecteurs, agrégateurs | V2 |
| **Transformateur** | Transformation industrielle/artisanale | Approvisionnement, réception | Site, procédés, matières, autorisations | Renforcée | Contrat/abonnement | Réception, transformation | Web régie | Fournisseurs | V2 |
| **Centre de regroupement** | Regroupe des petits volumes | Réception, stockage, regroupement | Site, capacité, matières | Renforcée | Contrat/commission | Réception, stock, transfert | Web | Collecteurs, agrégateurs | V2 |
| **Centre de réception** | Réceptionne et contrôle | Réception, pesée, qualité | Site, autorisation, capacité | Renforcée | Contrat | Réception, contrôle | Web | Collecteurs, transporteurs | V2 |
| **Opérateur de traitement** | Traite ou élimine | Traitement, conformité | Site, autorisation, procédés | Renforcée | Contrat | Réception, traitement, preuve | Web | Tous | V2 |
| **Partenaire institutionnel** | ONG, programme, bailleur | Coordination, financement, appui | Convention, périmètre | Renforcée | Contractuel | Rapports, lecture | Web restreint | Tous | V2 |
| **Interne WasteConnect** | Admin, ops, finance, vérification, modération, support, analyste | Piloter la plateforme | Rôle, périmètre | Interne | Gratuit | Selon permission | Web central | Tous | MVP |

### 3.3 Sous-profils et règles spécifiques

- **Ménage** : pas de documents d'entreprise ; vérification légère ; peut
  vendre des matières triées.
- **Commerce/restaurant** : volumes récurrents ; multi-sites possible ;
  facturation simple.
- **Entreprise** : multi-utilisateurs, multi-sites, rôles internes, rapports.
- **Institution/collectivité** : règles d'achat public, transparence,
  conventions ; ne pas présumer d'un processus standard.
- **Précollecteur** : vérification renforcée ; zones et capacités ; commission.
- **Entreprise de collecte** : société, assurances, autorisations, équipes.
- **Transporteur** : véhicules, capacités, corridors ; preuve de transport.
- **Dépôt/centre** : autorisation, capacité, matières acceptées ; réception.
- **Agrégateur** : stockage, lots, qualité, traçabilité ; risque de mélange.
- **Acheteur/recycleur/transformateur** : qualité, régularité, volumes.
- **Interne** : séparation des pouvoirs (commercial, ops, finance, vérification,
  modération).

### 3.4 Ce qui n'est pas activé au MVP

Le MVP ne doit pas ouvrir artificiellement toutes les catégories. Recommandation :
ménage, commerce, entreprise, précollecteur, collecteur indépendant, entreprise
de collecte, transporteur, vendeur, acheteur, interne. Les autres catégories
sont conçues mais activées après validation des partenaires, catégories et
capacités réelles.

---

## 4. Concepts et données métier

### 4.1 Définitions

| Concept | Définition | Exemple |
|---|---|---|
| **Personne** | Identité réelle | Alice, gérante d'un restaurant |
| **Compte** | Identité d'accès | alice@exemple.cm |
| **Profil** | Nature métier | Producteur, collecteur, acheteur |
| **Activité** | Ce que l'acteur fait concrètement | Collecter des cartons à Biyem-Assi |
| **Organisation** | Entité collective | Restaurant Le Palmier, société de collecte |
| **Site** | Lieu physique | Restaurant, dépôt, entrepôt |
| **Membership** | Lien utilisateur-organisation-rôle | Alice = propriétaire |
| **Rôle** | Ensemble de permissions | Admin org, agent, lecteur |
| **Permission** | Action autorisée | Publier un besoin |
| **Vérification** | Contrôle de documents/identité | Entreprise vérifiée |
| **Abonnement** | Droit d'accès commercial | Offre pro mensuelle |
| **Contrat** | Relation contractuelle spécifique | Transport, réception |
| **Espace** | Contexte UI | App client, web régie, admin |

### 4.2 Relations

```text
Personne 1─1 Compte
Compte 1─N Profils
Compte 1─N Activités
Organisation 1─N Sites
Organisation 1─N Memberships
Membership N─1 Compte
Membership N─1 Rôle
Organisation 1─N Abonnements/Contrats
Activité 1─N Zones/Capacités/Documents
```

### 4.3 Champs minimaux

- **Compte** : id, email/téléphone, mot de passe/OTP, statut, langue, date,
  dernier accès.
- **Profil** : type, statut, date, source.
- **Activité** : type, statut, organisation, zones, capacités, catégories,
  conditions, documents, date.
- **Organisation** : type, nom, identifiant légal, statut, propriétaire,
  facturation, sites.
- **Site** : nom, adresse/zone, coordonnées, contact, statut.
- **Membership** : user, org, rôle, statut, date, invité par.
- **Vérification** : sujet, type, documents, statut, reviewer, décision,
  expiration, motif.
- **Abonnement** : sujet, offre, version, statut, période, sièges/sites,
  renouvellement, grâce.
- **Contrat** : parties, objet, période, conditions, statut.
- **Permission** : code, label, scope.

### 4.4 Règles de données

- Unicité email/téléphone par tenant.
- Un compte peut avoir plusieurs profils/activités.
- Une organisation a un propriétaire ; les rôles sont des memberships.
- Un site appartient à une organisation.
- Une activité peut être liée à une organisation ou à un compte individuel.
- Les documents de vérification sont privés et accessibles aux vérificateurs.
- Les abonnements et contrats sont historisés ; pas de suppression physique.
- Les changements de rôle, propriétaire, statut et vérification sont audités.

---

## 5. Fonctionnalités détaillées

### 5.1 Création de compte progressive

- Étape 1 : e-mail/téléphone + mot de passe ou OTP.
- Étape 2 : type de situation (particulier, commerce, entreprise,
  organisation, collecteur, acheteur, etc.).
- Étape 3 : activité(s) à activer.
- Étape 4 : informations minimales de l'activité.
- Étape 5 : organisation éventuelle.
- Étape 6 : vérification éventuelle.
- Étape 7 : offre/abonnement éventuel.
- Étape 8 : activation et orientation.

Les informations non indispensables sont demandées plus tard, au moment de
l'activation de l'activité ou de la publication.

### 5.2 Profils et activités

- Un utilisateur choisit un ou plusieurs profils.
- Chaque activité a ses propres informations, zones, capacités, documents,
  conditions et permissions.
- L'utilisateur peut activer/désactiver une activité sans supprimer les autres.
- Le contexte actif détermine l'espace, les menus, les données et les droits.
- Une activité peut être soumise à vérification avant activation.

### 5.3 Organisations

- Création par un propriétaire.
- Invitation de membres par e-mail/téléphone.
- Rôles internes : propriétaire, admin, manager, agent, lecteur.
- Sites/établissements multiples.
- Transfert de propriété.
- Départ/révocation d'un membre.
- Un utilisateur peut appartenir à plusieurs organisations.
- Les données sont filtrées par organisation active.

### 5.4 Vérifications

- Types : identité, entreprise, activité réglementée, site, capacité,
  autorisation.
- Dépôt de documents.
- Revue par un vérificateur.
- Décision : approuvé, refusé, complément demandé, expiré.
- Motif obligatoire en cas de refus.
- Date d'expiration possible.
- Une vérification expirée ou refusée retire les droits associés.
- Les documents sont privés et audités.

### 5.5 Offres et abonnements

- Catalogue d'offres par catégorie/activité (détail commercial dans l'avenant
  SaaS `docs/06-RECADRAGE-SAAS.md`).
- Abonnement individuel, organisation, établissement.
- Essai, gratuit, payant, quotas.
- Paiement manuel au MVP ; confirmation par un opérateur.
- Activation uniquement après paiement confirmé.
- Renouvellement, grâce, suspension, réactivation, résiliation.
- Expiration : lecture seule ou blocage selon politique à valider.
- Les données historiques restent accessibles aux admins.

### 5.6 Droits et permissions

- Authentification.
- Statut du compte.
- Vérification.
- Membership/organisation.
- Rôle/permission.
- Abonnement/contrat.
- Entitlements (fonctionnalités/quotas).
- Restrictions administratives.

La décision `can()` combine ces dimensions côté serveur.

### 5.7 Espaces de travail

- Site public.
- App client (PWA).
- PWA collecteur.
- Web régie (organisations, transporteurs, dépôts, agrégateurs, acheteurs,
  transformateurs, partenaires).
- Web central (interne).

Justification : éviter un portail par acteur ; réutiliser le web régie avec des
modules et permissions adaptés.

### 5.8 Administration

- Comptes, organisations, activités, membres.
- Vérifications et documents.
- Offres, abonnements, paiements d'accès.
- Rôles et permissions.
- Publications et modération (doc 05).
- Référentiels, zones, catégories.
- Incidents, réclamations, litiges.
- KPI, audit, paramètres.
- Niveaux : admin central, ops, finance, vérification, modération, support,
  analyste.

---

## 6. Parcours utilisateurs

### 6.1 Parcours de découverte et d'inscription

```text
Site public → comprendre → choisir sa situation → créer un compte
→ sélectionner ses activités → renseigner le minimum → créer/rejoindre une org
→ vérification éventuelle → offre → paiement → activation → espace → onboarding
```

### 6.2 Variantes

- **Particulier** : compte immédiat, vérification légère, offre gratuite,
  accès app client.
- **Commerce** : compte + site, vérification simple, offre gratuite/pro.
- **Entreprise** : compte + organisation + sites + membres, vérification
  renforcée, offre org.
- **Collecteur** : compte + activité + zones/catégories/capacité + documents,
  vérification, commission, accès PWA.
- **Entreprise de collecte** : organisation + équipes + sites + documents,
  vérification, abonnement org, web + PWA.
- **Transporteur** : compte/org + véhicules + capacités, vérification, contrat,
  web + PWA.
- **Dépôt** : org + site + autorisation + capacité, vérification, contrat, web.
- **Acheteur** : compte/org + matières + volumes, vérification, web.
- **Partenaire** : invitation + convention, web restreint.

### 6.3 Invitations et organisations

- Invitation par le propriétaire/admin.
- Acceptation, refus, expiration.
- Attribution d'un rôle.
- Révocation.
- Transfert de propriété.
- Départ d'un collaborateur : accès révoqué, historique conservé.

### 6.4 Multi-organisation et multi-activité

- Sélecteur d'organisation/activité.
- Le changement de contexte recharge les droits et les données.
- Les actions sont journalisées avec le contexte.
- Un utilisateur ne voit jamais les données d'une organisation non active.

---

## 7. Règles de gestion

### 7.1 Identité et compte

- Un compte = un e-mail/téléphone unique par tenant.
- Un compte peut être suspendu, réactivé, fermé.
- La fermeture ne supprime pas les opérations passées.
- Les doublons de compte sont détectés et traités manuellement.
- Les comptes internes sont créés par un admin.

### 7.2 Organisation

- Une organisation a un propriétaire unique.
- Le propriétaire peut transférer la propriété.
- Les rôles sont attachés au membership.
- Un membre ne peut pas avoir deux rôles incompatibles dans la même org.
- Un site appartient à une seule organisation.
- Une organisation peut avoir plusieurs abonnements/contrats.

### 7.3 Vérification

- Une activité réglementée ne peut pas être activée sans vérification.
- Un document expiré déclenche une demande de renouvellement.
- Un refus doit avoir un motif.
- Une vérification ne donne pas accès aux fonctions payantes.
- Un abonnement ne donne pas une autorisation réglementaire.

### 7.4 Abonnement et accès

- Activation après paiement confirmé.
- Un paiement déclaré n'est pas confirmé.
- L'expiration ne supprime pas l'historique.
- La suspension peut être administrative ou commerciale.
- La réactivation restaure les droits selon l'offre.
- Les changements d'offre sont historisés.
- Les quotas sont vérifiés côté serveur.

### 7.5 Sécurité et confidentialité

- Coordonnées personnelles visibles seulement selon permissions.
- Documents privés.
- Journal d'audit append-only.
- Aucune autorisation côté client.
- Refus explicite et testé par rôle.

---

## 8. Statuts et transitions

### 8.1 Compte

`pending → active → suspended → closed` ; `suspended → active`.
Un compte `pending` ne peut pas publier.

### 8.2 Vérification

`not_started → pending → verified` ; `pending → rejected` ;
`verified → expired` ; `rejected/expired → pending` (resoumission).

### 8.3 Organisation

`draft → pending → active → suspended → closed` ;
`suspended → active` ; `active → closed`.

### 8.4 Membership

`invited → active → suspended → removed` ; `invited → declined` ;
`suspended → active`.

### 8.5 Activité

`draft → pending → active → paused → suspended → closed` ;
`pending → rejected` ; `suspended → active`.

### 8.6 Abonnement

`draft → trialing → active → past_due → grace → suspended → cancelled/expired` ;
`past_due/grace → active` ; `suspended → active`.

Chaque transition a un acteur autorisé, un motif éventuel et une trace d'audit.

---

## 9. Permissions

### 9.1 Portées

- **Soi** : son profil, ses données.
- **Organisation** : membres, sites, activités.
- **Site** : données du site.
- **Activité** : publications/opérations de l'activité.
- **Zone** : selon couverture.
- **Global** : administration centrale.

### 9.2 Rôles internes

| Rôle | Portée | Exemples de droits |
|---|---|---|
| Admin central | Global | Utilisateurs, orgs, offres, abonnements, référentiels, KPI |
| Ops | Opérations | Demandes, missions, réceptions, incidents |
| Finance | Finances | Paiements d'accès, paiements de prestation, rapprochement |
| Vérification | Dossiers | Vérifier/refuser des comptes, activités, documents |
| Modération | Publications | Examiner, suspendre, demander correction |
| Support | Support | Consulter, aider, escalader |
| Analyste | Lecture | Rapports, exports autorisés |

### 9.3 Rôles d'organisation

| Rôle | Droits |
|---|---|
| Propriétaire | Tout sur l'org, transfert, abonnement |
| Admin | Membres, sites, rôles, paramètres |
| Manager | Activités, publications, opérations |
| Agent | Opérations assignées |
| Lecteur | Lecture seule |

### 9.4 Règles

- Un rôle ne donne pas automatiquement toutes les fonctionnalités payantes.
- Un abonnement ne donne pas automatiquement une autorisation réglementaire.
- Un utilisateur multi-activités cumule les permissions de l'activité active.
- Les permissions sont vérifiées côté serveur à chaque procédure.

---

## 10. Exceptions et cas limites

- Informations incomplètes : brouillon, pas d'activation.
- Vérification refusée : motif, resoumission, droits retirés.
- Paiement en attente : accès non activé, état explicite.
- Paiement échoué : relance, pas d'activation.
- Abonnement expiré : lecture seule ou blocage (à valider), historique conservé.
- Suspension administrative : motif, recours, réactivation.
- Multi-rôles : union dans le contexte actif, pas de fuite.
- Multi-organisations : changement de contexte, données filtrées.
- Doublon de compte : fusion manuelle, audit.
- Départ du propriétaire : transfert obligatoire avant fermeture.
- Départ d'un collaborateur : révocation immédiate.
- Activité non autorisée : refus, pas de contournement par abonnement.
- Catégorie réglementée : vérification renforcée.
- Demande de suppression : anonymisation/archivage selon règles, pas de perte
  d'historique métier.

---

## 11. Relations avec les autres modules

| Module | Relation |
|---|---|
| 05 Publications/matching | Les comptes/activités publient, recherchent, répondent |
| 06 Marché matières | Les comptes/activités vendent, achètent, transportent, réceptionnent |
| Opérations | Les activités exécutent missions, collectes, réceptions |
| Paiements | Abonnements, prestations, matières, transport |
| Notifications | Événements de compte, vérification, abonnement, publication |
| Audit | Toutes les transitions sensibles |
| Admin | Gestion des comptes, orgs, offres, vérifications, modération |

---

## 12. Périmètre MVP

### 12.1 Inclus

- Comptes, profils, activités.
- Organisations, membres, sites.
- Vérification légère/renforcée.
- Offres/abonnements manuels.
- Droits serveur.
- 3 espaces : app client, PWA collecteur, web régie ; admin central.
- 8-10 catégories prioritaires.

### 12.2 Différé

- Toutes les catégories.
- Vérification automatisée/KYC.
- Paiement récurrent automatique.
- Multi-pays.
- Portail partenaire complet.
- Délégation avancée.

---

## 13. Évolutions futures

- KYC/KYB automatisé.
- SSO entreprises.
- API partenaires.
- Multi-pays/devises.
- Portail institutionnel.
- Réputation vérifiée.
- Contrats-cadres.
- Facturation automatique.
- Application mobile native si nécessaire.

---

## 14. Critères d'acceptation

1. Un utilisateur peut créer un compte, choisir deux activités et basculer
   entre elles sans dupliquer son compte.
2. Un utilisateur peut appartenir à deux organisations et ne voir que les
   données de l'organisation active.
3. Un propriétaire peut inviter un membre, lui donner un rôle, le révoquer.
4. Une activité réglementée sans vérification est refusée.
5. Un paiement déclaré ne donne pas accès ; un paiement confirmé active.
6. Un abonnement expiré ne supprime pas l'historique.
7. Un utilisateur interne ne paie pas et n'est pas traité comme client.
8. Les refus sont côté serveur et testés.
9. Les changements sensibles sont audités.
10. Aucun tarif n'est codé en dur.

---

## 15. Scénarios de tests

| # | Scénario | Attendu |
|---|---|---|
| T01 | Inscription ménage | Compte actif, app client |
| T02 | Inscription entreprise | Org créée, vérification en attente |
| T03 | Vérification refusée | Motif, resoumission, droits retirés |
| T04 | Paiement en attente | Accès non activé |
| T05 | Paiement confirmé | Activation |
| T06 | Expiration | Restriction, historique conservé |
| T07 | Renouvellement | Droits rétablis |
| T08 | Suspension admin | Blocage/lecture seule, motif |
| T09 | Réactivation | Droits rétablis |
| T10 | Multi-activités | Contextes séparés, droits corrects |
| T11 | Multi-organisations | Données filtrées |
| T12 | Invitation/retrait | Accès révoqué |
| T13 | Transfert de propriété | Ancien propriétaire perd le contrôle |
| T14 | Fonction payante sans offre | Refus serveur |
| T15 | Abonnement sans vérification réglementaire | Refus de l'activité |
| T16 | Compte interne | Pas de facturation client |
| T17 | Doublon de compte | Détection/traitement |
| T18 | Documents privés | Pas d'accès non autorisé |

---

## 16. Décisions restant à valider

| # | Décision | Recommandation | Bloquant |
|---|---|---|---|
| D1 | Catégories activées au MVP | 8-10 prioritaires | Oui |
| D2 | Niveaux de vérification par catégorie | Léger/moyen/renforcé | Oui |
| D3 | Abonnement individuel/org/site | Selon catégorie | Oui |
| D4 | Essai/grâce/expiration | Configurables | Oui |
| D5 | Lecture seule ou blocage à l'expiration | À décider | Oui |
| D6 | Propriété des organisations | Propriétaire unique + transfert | Oui |
| D7 | Multi-organisations | Autorisé | Oui |
| D8 | Rôles internes | 7 rôles proposés | Oui |
| D9 | Documents exigés | À valider par catégorie | Oui |
| D10 | Tarifs | Aucun prix inventé | Oui |
| D11 | Politique de suppression | Archivage/anonymisation | Oui |
| D12 | KYC/KYB | Manuel au MVP | Non |
| D13 | Portail partenaire | V2 | Non |
| D14 | Multi-pays | V3 | Non |

---

## Annexe A — Benchmark et bonnes pratiques

**Méthode** : recherche publique sur les sites et pages officielles, en
décembre 2026. Les éléments sont marqués **[OBSERVÉ]** lorsqu'ils sont
directement décrits par la source, **[INTERPRÉTATION]** lorsqu'ils résultent
d'une analyse, **[RECOMMANDATION]** lorsqu'ils sont proposés pour WasteConnect.
Aucune fonctionnalité n'est attribuée à un acteur sans source.

| Plateforme | Mécanismes observés | Pertinence pour WasteConnect | Recommandation |
|---|---|---|---|
| **WasteTrade** (wastetrade.com) | Listings de matières avec grade, quantité, localisation, conditionnement, spécifications, photos, conditions commerciales ; **Wanted Listings** ; offres/bids ; acheteurs/sellers vérifiés ; logistique, conformité, paiements sécurisés ; passeport numérique produit et traçabilité ; empreinte carbone. **[OBSERVÉ]** | Forte pour le marché matières et la confiance | Reprendre : fiches structurées, wanted listings, vérification, traçabilité. Ne pas copier le modèle international/compliance tel quel. |
| **Rheaply** (rheaply.com) | Inventaire d'actifs, storefronts, vente/don/réutilisation interne et externe, reporting sustainability, carbone évité. **[OBSERVÉ]** | Utile pour organisations multi-sites et reporting | Reprendre : inventaire, storefront, reporting ; adapter aux matières et au contexte local. |
| **KOLEKT** (kolekt.com) | App multi-matériaux, collecteurs informels, traçabilité, paiements, certificats de récupération, stock, tableaux de bord, points, faible Technicité. **[OBSERVÉ]** | Très forte pour l'inclusion des précollecteurs et la traçabilité | Reprendre : simplicité, paiements aux collecteurs, preuves, stock ; ne pas promettre la certification sans preuve. |
| **NAKLO** (naklomarketplace.com) | Plateforme de matériaux circulaires : acheter, vendre, donner, demander ; buyers, suppliers, collectors, logistics, warehouse partners ; demandes, listings, order flows, traçabilité. **[OBSERVÉ]** | Forte pour le modèle multi-acteurs et les flux | Reprendre : rôles multiples, demandes/offres, logistique, entrepôts ; adapter au Cameroun. |
| **WasteHUB** | Nom porté par plusieurs entités (skip hire à Londres, information au Royaume-Uni/NZ, logiciel AMCS, etc.) ; pas de jeu de fonctionnalités unique vérifiable. **[OBSERVÉ/AMBIGU]** | Faible comme référence unique | Ne pas s'appuyer sur une seule entité ; retenir l'idée de gestion multi-sites et de conformité, à vérifier. |
| **Plateformes de logistique/marketplaces de services** | Matching, devis, disponibilité, notation, paiement, suivi. **[INTERPRÉTATION]** | Utile pour transport et prestations | Reprendre : matching explicable, propositions, suivi, preuve ; pas de réseau social. |

### A.1 Ce que WasteConnect retient

1. **Vérification des acteurs** avant transactions sensibles.
2. **Publications structurées** (offres, besoins, wanted listings).
3. **Double sens** : vendeurs publient, acheteurs publient leurs besoins.
4. **Traçabilité par lot** et preuves.
5. **Logistique intégrée** ou coordonnée.
6. **Paiements sécurisés** et rapprochement.
7. **Simplicité pour les petits acteurs** (mobile léger, paiement manuel).
8. **Reporting** et indicateurs territoriaux.
9. **Multi-activités** et multi-organisations.
10. **Modération** et conformité.

### A.2 Ce que WasteConnect ne copie pas

- Marketplace internationale complexe avec conformité transfrontalière.
- Certification automatique de valorisation sans preuve locale.
- Réseau social généraliste.
- Tarification globale unique.
- Fonctionnalités qui exigent des partenaires non validés.

### A.3 Limites du benchmark

- Les pages publiques ne décrivent pas toutes les règles internes.
- Les prix et conditions commerciales ne sont pas comparables.
- Le contexte camerounais (informel, connectivité, paiement) diffère.
- Toute reprise doit être validée par le porteur et testée sur le pilote.

### A.4 Sources consultées (décembre 2026)

- WasteTrade : https://www.wastetrade.com ; https://www.wastetrade.com/id/news/wastetrade-launching-new-and-improved-waste-marketplace
- Rheaply : https://www.ellenmacarthurfoundation.org/circular-examples/rheaply ; https://rheaply.com/cities/wa/seattle ; https://rheaply.com/press/materials-marketplace
- KOLEKT : https://kolekt.com ; https://kolekt.com/aboutkolekt ; https://www.circularactionhub.org/kolekt-waste-management-app-hits-10-thousand-transactions ; https://spnews.com/kolekt-waste-app
- NAKLO : https://www.naklomarketplace.com ; https://www.naklomarketplace.com/termos ; https://naklotech.co.za
- WasteHUB : https://wastehub.com ; https://www.wastehub.co.nz ; https://www.amcsgroup.com (entités homonymes, non retenues comme référence unique)

---

## Annexe B — Matrice de couverture de l'existant

États : **EC** = existant et conforme ; **EI** = existant mais incomplet ;
**AB** = absent ; **CT** = contradictoire ; **AC** = à clarifier ;
**EV** = évolution future.

| # | Domaine / exigence | État | Besoin métier et problème résolu | Utilisateurs | Impact / risque | MVP |
|---|---|---|---|---|---|---|
| 1 | Authentification, sessions, révocation | EC | Sécuriser l'accès | Tous | Faible | Oui |
| 2 | RBAC serveur | EI | Contrôler les actions | Internes, orgs | Rôles non org-scopés | Oui |
| 3 | Organisations, membres, sites | AB | Activités collectives, multi-utilisateurs | Entreprises, institutions | Pas de multi-org fiable | Oui |
| 4 | Multi-activités | AB | Un acteur peut produire, vendre, collecter, transporter | Tous | Profils figés, comptes dupliqués | Oui |
| 5 | Vérification des comptes/activités | AB | Confiance, conformité | Collecteurs, entreprises | Faux profils, activités non autorisées | Oui |
| 6 | Offres, abonnements, entitlements | AB/AC | Financer et limiter l'accès | Organisations, pros | Pas de monétisation, droits flous | Oui |
| 7 | Site public et onboarding | AB | Découverte, inscription, activation | Tous | Adoption faible | Oui |
| 8 | Espaces client/collecteur | AB | Opérations terrain | Clients, collecteurs | Back-office seulement | Oui |
| 9 | Publications besoins/offres | AB | Mise en relation | Tous | Pas de réseau | Oui |
| 10 | Territoires et zones d'activité | EI | Couverture, matching | Tous | Zones limitées aux services | Oui |
| 11 | Matching et explicabilité | AB | Rapprocher offre/demande | Tous | Pas de moteur | Oui |
| 12 | Intérêts, propositions, accords | AB | Échanges structurés | Tous | Pas de transactions | Oui |
| 13 | Messagerie contextualisée | AB | Échanger sans réseau social | Tous | Coordination difficile | Oui |
| 14 | Notifications ciblées | EI | Alertes utiles | Tous | Table notifications sans moteur | Oui |
| 15 | Catégories et grades de matières | EI | Qualifier les matières | Vendeurs/acheteurs | Catégories trop générales | Oui |
| 16 | Lots, stocks, réservations | AB | Éviter doubles ventes | Vendeurs/agrégateurs | Stock non fiable | Oui |
| 17 | Prix matières et références | AB | Négocier et comparer | Marché | Prix non traçables | Oui |
| 18 | Transport et logistique | AB | Enlèvement/livraison | Transporteurs | Pas de chaîne physique | Oui |
| 19 | Pesée et réception | EI | Quantité réelle, qualité | Dépôts/acheteurs | Écarts non gérés | Oui |
| 20 | Paiements de prestation | EI | Encaisser, rapprocher | Clients/opérateurs | Table sans UI complète | Oui |
| 21 | Paiements d'accès | AB | Abonnements | Pros/orgs | Pas de revenus SaaS | Oui |
| 22 | Traçabilité des matières | EI | Preuve d'origine/traitement | Marché | Pas de chaîne de custody | Oui |
| 23 | Modération | AB | Contenus conformes | Admin | Spam/fausses offres | Oui |
| 24 | Administration commerciale | AB | Offres, abonnements, paiements | Admin | Pas de pilotage | Oui |
| 25 | KPI territoriaux et commerciaux | AB | Piloter demande/offre | Admin | Pas de mesure | Oui |
| 26 | RLS par tenant | EC | Isolation | Tous | Org non isolée | Oui |
| 27 | RLS par organisation | AB | Isolation multi-org | Organisations | Fuite inter-org | Oui |
| 28 | Audit append-only | EC | Traçabilité | Admin | Faible | Oui |
| 29 | Tests unitaires/intégration | EI | Qualité | Équipe | Pas de tests marché | Oui |
| 30 | Documentation CDC | CT | Spécification | Équipe | Marketplace exclue | Oui |

### B.1 Lacunes prioritaires

1. **Organisations/multi-activités** : sans elles, les comptes restent
   mono-profil et les données ne peuvent pas être cloisonnées. Conséquence sur
   les droits, les publications, les paiements et les espaces.
2. **Vérification** : sans elle, un abonnement peut donner l'impression d'une
   autorisation réglementaire. Risque de faux profils et de non-conformité.
3. **Offres/abonnements/entitlements** : sans eux, l'accès payant et les quotas
   ne sont pas contrôlables. Risque de revenus non perçus et de droits flous.
4. **Site public/onboarding** : sans lui, l'adoption dépend d'un administrateur.
   Risque de croissance lente et d'expérience confuse.
5. **Publications/matching** : sans eux, WasteConnect reste un back-office.
   C'est la lacune la plus structurante pour la vision territoriale.
6. **Marché des matières/lots/prix** : sans eux, la valorisation n'est pas
   commercialisée. Risque de fausses promesses et de perte de valeur.
7. **Logistique/pesée/traçabilité** : sans eux, les transactions ne sont pas
   prouvables. Risque de litiges et de rapports non fiables.
8. **Modération/admin commerciale** : sans elles, la plateforme n'est pas
   gouvernable. Risque de spam, fraude et absence de pilotage.

Chaque lacune doit être traitée dans l'ordre des dépendances du document 04,
puis 05, puis 06. Aucune ne doit être déclarée conforme sans tests exécutés.

---

**Fin du document 04.**
