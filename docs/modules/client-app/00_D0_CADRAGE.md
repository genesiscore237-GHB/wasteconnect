# D0 — Application mobile client (CDC §8)

**Module** : Application mobile client

**Date** : 03/12/2026

**Statut** : **VALIDÉ — GO porteur du 03/12/2026**
(porte D0 franchie ; décisions Q-046 à Q-053 validées)

**Source maître** : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §8.1–8.5,
`03_SPECIFICATIONS_UX_UI.md` §4.2–4.10.

**Périmètre distinct** : le prototype `/app` de la planche 1 est un
**prototype marketplace** (`docs/modules/app-mobile/00_D0_CADRAGE.md`). Le
présent D0 concerne l’**application client CDC de collecte**, qui doit être
un espace authentifié distinct.

---

## 1. Extraits CDC (verbatim)

### §8 — Fonctionnalités de l'application mobile client

> L'application client doit offrir un parcours simple, adapté à un usage
> mobile.

#### §8.1 Accès et profil

> - création de compte ou activation par le processus retenu ;
> - connexion et récupération d'accès ;
> - profil et coordonnées ;
> - gestion des lieux de service ;
> - préférences de communication raisonnables ;
> - consultation des informations et conditions du service.
>
> Le mécanisme d'inscription, la vérification du numéro et les éventuelles
> règles de compte professionnel sont à confirmer selon l'environnement et
> les besoins.

#### §8.2 Accueil

> - accès évident à la demande de collecte ;
> - suivi de la demande en cours ;
> - historique récent ;
> - informations utiles sur les services disponibles dans la zone ;
> - alertes importantes.

#### §8.3 Demande de collecte

> - choix du lieu ;
> - sélection d'une catégorie autorisée ;
> - quantité estimée et précisions ;
> - créneau, si proposé ;
> - pièces ou photos, si requises ;
> - récapitulatif ;
> - soumission et référence de suivi.

#### §8.4 Suivi

> - statut compréhensible ;
> - dates et étapes utiles ;
> - informations sur la mission dans les limites de confidentialité ;
> - conditions et montant communiqué ;
> - état du paiement ;
> - indication distincte de la collecte et de la réception.
>
> Ne promets pas une géolocalisation en temps réel si cette capacité n'est
> pas effectivement développée et disponible.

#### §8.5 Historique et assistance

> - liste des demandes ;
> - détail d'une demande ;
> - reçus ou justificatifs disponibles ;
> - réclamation ou signalement ;
> - consultation de la réponse et du statut de traitement.

### UX §4.2–4.10 (extraits utiles)

- Navigation recommandée : Accueil, Mes demandes, Aide, Profil.
- Accueil : demande en cours, dernier statut, historique récent, alertes.
- Demande en étapes : lieu, déchets, date/disponibilité, vérification,
  soumission.
- Détail : référence, statut, historique, proposition, mission, collecte et
  réception distinctes, paiement.
- Proposition : montant, conditions, validité, accepter/refuser.
- Mes demandes : liste chronologique, filtres, état vide.
- Aide : demande concernée, motif, description, preuve, statut.
- Profil : coordonnées, lieux, préférences, informations légales, assistance.
- Aucune action ne doit être présentée comme réussie avant confirmation
  serveur ; les droits sont contrôlés côté serveur.

---

## 2. Objectif

Permettre à un client authentifié de :

- consulter la demande en cours et son dernier statut ;
- créer une demande de collecte en étapes courtes ;
- recevoir une référence après confirmation serveur ;
- consulter une proposition, l’accepter ou la refuser ;
- suivre les étapes, la collecte, la réception et l’état du paiement ;
- consulter l’historique ;
- ouvrir une demande d’assistance ;
- gérer ses coordonnées et ses lieux.

Le module ne doit jamais afficher une demande comme envoyée, une collecte
comme réalisée ou un paiement comme confirmé sans preuve serveur.

---

## 3. Périmètre

### Inclus

- Espace authentifié `/espace-client` (route proposée).
- Rôle `client` existant et liaison `client_users`.
- Accueil client, demande en cours, historique récent, alertes internes.
- Parcours de demande en 5 étapes (lieu, déchets, date, vérification,
  soumission).
- Référence de suivi après création serveur.
- Détail et suivi d’une demande.
- Proposition tarifaire : consultation, acceptation, refus.
- Liste « Mes demandes » avec filtres.
- Profil, coordonnées, lieux de service.
- Demande d’assistance/réclamation si le module est disponible ; sinon état
  explicite « à venir », sans faux formulaire.
- i18n via `@wasteconnect/i18n`.
- Guards serveur, RLS tenant et contrôle d’appartenance client.

### Exclu de ce D0

- Le prototype marketplace `/app` et ses annonces.
- La PWA collecteur.
- Le back-office.
- La création de compte publique si le processus n’est pas validé.
- Les photos de demande : `Q-033` les exclut du MVP (à confirmer).
- Les paiements réels / Mobile Money : seul l’état déclaré pourra être
  affiché, sans confirmation automatique.
- La géolocalisation temps réel.
- L’exécution des missions et la réception : dépendances des modules
  Missions/Preuves/Réception.
- Les notifications push/SMS externes : dépendance fournisseur (`Q-015`).

---

## 4. Acteurs et permissions

| Acteur | Rôle | Permissions existantes | Règle |
|---|---|---|---|
| Client | `client` | `requests.read`, `requests.create`, `client.profile.update`, `quotes.accept`, `payments.declare`, `complaints.write` | Ne voit que ses clients/demandes |
| Back-office | `admin`, `manager`, etc. | `requests.read.all`, `requests.qualify`, `quotes.write` | Hors périmètre de cet espace |
| Système | serveur | transitions, audit | Aucune décision côté client |

**Règle d’appartenance** : un utilisateur peut être lié à un ou plusieurs
clients via `client_users`. Toute lecture/écriture client doit vérifier
`client_users.user_id = session.user.id` et `client_users.client_id =
resource.client_id`, en plus du tenant et de la permission.

**Question ouverte** : faut-il un client actif unique par session ou un
sélecteur multi-client ? Recommandation : commencer mono-client par utilisateur
au pilote, avec contrainte de données ; ouvrir le multi-client après validation.

---

## 5. Données existantes

| Table | Usage | Écart |
|---|---|---|
| `clients` | Identité client, téléphone, e-mail, préférence | OK |
| `client_users` | Liaison utilisateur ↔ client | OK, pas d’UI |
| `addresses` | Lieux de service | Création insérée dans `requests.create` ; CRUD client à exposer |
| `service_zones` | Zone de service | OK |
| `waste_categories` | Catégories autorisées | OK |
| `requests` | Demande, statut, snapshots, quantité, créneau | OK |
| `request_categories` | Catégories de la demande | OK |
| `quotes` | Proposition, montant, validité, conditions, statut | OK, un seul devis courant |
| `missions` | Mission / suivi | Table présente, module non livré |
| `proofs` | Preuves de collecte | Table présente, module non livré |
| `receptions` | Réception | Table présente, module non livré |
| `payments` | Paiement déclaré | Table présente, router absent |
| `complaints` | Réclamation | Table présente, router absent |
| `notifications` | Alertes internes | Table présente, router absent |
| `audit_logs` | Historique des actions sensibles | OK, pas d’exposition client |

**Écarts de schéma à traiter avant G0** :

- Pas de table dédiée à l’historique des statuts de demande (le suivi
  chronologique ne peut pas être reconstruit de façon fiable depuis
  `audit_logs` sans exposition dédiée).
- Pas de table de photos de demande ; Q-033 exclut les photos au MVP.
- Pas de modèle de paiement client exposable sans le module Paiements.
- Pas de routeur client pour les réclamations.
- `requests.create` actuel est réservé au back-office
  (`requests.create.assisted`) et prend `clientId` en entrée ; il ne doit pas
  être réutilisé tel quel par le client.

---

## 6. Exigences normalisées

| ID | Exigence | Critère d’acceptation |
|---|---|---|
| CLI-APP-01 | Espace authentifié | `/espace-client` exige une session et une liaison `client_users` |
| CLI-APP-02 | Accueil | Demande en cours, dernier statut, historique récent, alertes |
| CLI-APP-03 | Accès demande | Action « Demander une collecte » visible sans navigation profonde |
| CLI-APP-04 | Demande — lieu | Lieu existant ou nouveau lieu avec zone/quartier/repère/accès |
| CLI-APP-05 | Demande — déchets | Catégories réellement actives ; quantité et unité ; précisions |
| CLI-APP-06 | Demande — date | Créneau proposé, marqué comme préférence non confirmée |
| CLI-APP-07 | Demande — vérification | Récapitulatif complet avant soumission |
| CLI-APP-08 | Demande — soumission | Référence affichée uniquement après réponse serveur |
| CLI-APP-09 | Suivi | Statut, dates, étapes, proposition, collecte/réception distinctes |
| CLI-APP-10 | Paiement | État déclaré affiché ; jamais « payé » sans confirmation serveur |
| CLI-APP-11 | Proposition | Montant, conditions, validité, accepter/refuser |
| CLI-APP-12 | Historique | Liste des demandes, filtres, état vide, détail |
| CLI-APP-13 | Assistance | Réclamation/signalement si module disponible ; sinon état explicite |
| CLI-APP-14 | Profil | Coordonnées, lieux, préférences, mentions légales |
| CLI-APP-15 | Permissions | Refus serveur testé pour un utilisateur non lié au client |
| CLI-APP-16 | RLS | Requêtes exécutées avec `app.tenant_id`, sans fuite inter-tenant |
| CLI-APP-17 | i18n | Aucun texte utilisateur en dur |
| CLI-APP-18 | Aucun faux succès | Aucun statut affiché avant confirmation serveur |
| CLI-APP-19 | Accessibilité | 44 px, focus, labels, contraste, clavier |
| CLI-APP-20 | Tests | D0/G0, tests unitaires, intégration, refus par rôle, E2E parcours |

---

## 7. Parcours cible

1. Client connecté → `/espace-client`.
2. Accueil : demande en cours ou état vide + action.
3. **Demander une collecte** → 5 étapes.
4. Soumission → serveur crée la demande, retourne référence.
5. Accueil/détail : statut, étapes, proposition éventuelle.
6. Proposition → accepter/refuser.
7. Collecte/réception → états issus des modules dépendants.
8. Paiement → état déclaré, jamais confirmé sans rapprochement.
9. Historique → liste/détail.
10. Aide → réclamation si disponible.

---

## 8. Mapping exigence → API → écran → test

| Exigence | API cible | Écran | Test |
|---|---|---|---|
| CLI-APP-01/15/16 | `client.session`, guards, RLS | shell | refus non lié |
| CLI-APP-02 | `client.requests.current`, `client.requests.recent` | Accueil | E2E état vide/rempli |
| CLI-APP-04/05/06/07 | `client.requests.draft` (local) + référentiels | Demande 1–4 | validation Zod |
| CLI-APP-08 | `client.requests.create` | Soumission | référence serveur |
| CLI-APP-09 | `client.requests.byId` | Détail | statuts |
| CLI-APP-11 | `client.quotes.respond` | Proposition | accepter/refuser |
| CLI-APP-12 | `client.requests.listMine` | Mes demandes | filtres/empty |
| CLI-APP-13 | `client.complaints.*` (si livré) | Aide | refus/empty |
| CLI-APP-14 | `client.profile`, `client.addresses.*` | Profil | CRUD lieux |
| CLI-APP-17 | `@wasteconnect/i18n` | tous | `rg` textes |
| CLI-APP-18 | aucune mutation optimiste | tous | pas de faux succès |

---

## 9. Dépendances et limites

- **Missions/Preuves/Réception** : nécessaires pour un suivi complet ; sans
  eux, l’écran affiche les étapes disponibles et « à venir ».
- **Paiements** : nécessaires pour l’état confirmé ; le client ne peut que
  déclarer.
- **Complaints** : table présente, routeur/UI à créer.
- **Notifications** : alertes internes à brancher ; push/SMS dépend Q-015.
- **Photos** : exclues tant que Q-033 n’est pas tranchée et qu’un stockage
  n’est pas validé.
- **Inscription** : processus à valider ; aucun formulaire public factice.
- **i18n** : package présent, à consommer pour tout le module.
- **Route** : `/espace-client` proposée ; ne pas réutiliser `/app` (prototype
  marketplace).
- **Géolocalisation** : aucune promesse temps réel.

---

## 10. Décisions ouvertes

| ID | Question | Recommandation |
|---|---|---|
| Q-046 | Un utilisateur = un client ou plusieurs ? | Mono-client au pilote, contrainte données |
| Q-047 | Inscription : auto, invitation, activation admin ? | Invitation/activation admin au pilote |
| Q-048 | Photos de demande au MVP ? | Non (Q-033) ; preuves de collecte prioritaires |
| Q-049 | Créneau = préférence ou confirmation ? | Préférence explicite, confirmation après affectation |
| Q-050 | Un ou plusieurs devis par demande ? | Un devis courant au MVP |
| Q-051 | Paiement client : déclaration seule ? | Oui, sans confirmation automatique |
| Q-052 | Assistance : réclamation complète ou contact simple ? | Réclamation simple si module prêt |
| Q-053 | Route publique | `/espace-client`, distincte du prototype `/app` |

---

## 11. Porte D0

- [x] Sections CDC citées verbatim.
- [x] Périmètre inclus/exclu.
- [x] Acteurs et permissions listés.
- [x] Données et écarts identifiés.
- [x] Exigences normalisées avec IDs.
- [x] Mapping API/écran/test.
- [x] Dépendances et limites.
- [x] Questions ouvertes.
- [ ] **Validation explicite du porteur.**
- [ ] G0 validé après D0.

**Statut** : **EN ANALYSE (D0)**. Aucun code de ce module avant validation D0.
