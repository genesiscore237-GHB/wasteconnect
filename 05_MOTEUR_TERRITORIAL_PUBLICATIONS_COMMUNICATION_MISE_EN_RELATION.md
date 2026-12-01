# 05 — Moteur territorial : publications, communication et mise en relation

> **Série « Conception approfondie » 04-06 — 01/12/2026.**
> Ce document définit le cœur du réseau territorial de WasteConnect : comment un
> acteur publie un besoin ou une offre, comment la plateforme identifie les
> acteurs compatibles, comment ils échangent, proposent, négocient, concluent et
> suivent une opération.
> **Statut : à valider.** Aucun code avant validation.

---

## 1. Objectif et périmètre

### 1.1 Objectif

Concevoir un moteur de mise en relation territoriale qui fonctionne dans les
deux sens :

- celui qui a un besoin trouve des acteurs capables d'y répondre ;
- celui qui a une capacité, un service ou une matière trouve des acteurs
  intéressés.

Le moteur doit être structuré, explicable, modérable et exploitable par des
acteurs aux moyens numériques hétérogènes.

### 1.2 Périmètre

Inclus :

- catalogues de besoins et d'offres ;
- publications structurées ;
- zones et couverture territoriale ;
- recherche, filtres et matching ;
- intérêts, propositions, contre-propositions et accords ;
- messagerie contextuelle et notifications ;
- modération ;
- cycles de vie ;
- permissions, exceptions et tests.

Exclus :

- le détail des comptes/activités/organisations (document 04) ;
- le marché des matières, les prix, la logistique et la traçabilité
  (document 06) ;
- l'exécution opérationnelle détaillée des missions (documents 01/02).

### 1.3 Principe fondamental

```text
Publication ≠ intérêt ≠ proposition ≠ accord ≠ opération ≠ paiement
```

Chaque objet a son propre statut, ses règles et son historique. Aucun statut
générique ne doit mélanger ces étapes.

---

## 2. Principes métier

1. **Deux sens** : besoins et offres sont également publiables et
   recherchables.
2. **Zone first** : la zone est un objet structurant, pas un simple champ.
3. **Compatibilité explicable** : le moteur doit pouvoir expliquer pourquoi une
   publication est proposée.
4. **Pas de fausse promesse** : une correspondance n'est pas une garantie
   d'exécution.
5. **Pas de dépendance systématique à l'admin** : les acteurs se trouvent et
   échangent ; l'admin gouverne, vérifie et modère.
6. **Pas un réseau social** : chaque message est lié à une publication, une
   proposition, un accord ou une opération.
7. **Confidentialité** : les coordonnées et informations sensibles ne sont
   visibles qu'aux acteurs autorisés.
8. **Expiration** : toute publication a une durée de vie et un état explicite.
9. **Modération** : les contenus peuvent être signalés, suspendus ou retirés
   avec motif et historique.
10. **Pas de faux conforme** : aucune publication ne doit être présentée comme
    vérifiée si elle ne l'est pas.

---

## 3. Acteurs concernés

| Famille | Publie des besoins | Publie des offres | Répond |
|---|---|---|---|
| Ménages/particuliers | Collecte, évacuation, achat | Matières triées | Prestataires, acheteurs |
| Commerces/restaurants/hôtels | Collecte, transport, achat | Matières | Collecteurs, acheteurs |
| Entreprises/institutions | Collecte, transport, achat, traitement | Matières, capacités | Collecteurs, transporteurs, acheteurs |
| Précollecteurs/collecteurs | Recherche de missions | Services, capacités, matières | Producteurs, acheteurs |
| Transporteurs | Recherche de transport | Capacités, véhicules | Expéditeurs, récepteurs |
| Dépôts/centres | Recherche de matières | Capacités de réception/stockage | Collecteurs, vendeurs |
| Agrégateurs | Achat/vente | Lots, stockage | Vendeurs, acheteurs |
| Acheteurs/recycleurs | Approvisionnement | Capacités de traitement | Vendeurs, agrégateurs |
| Transformateurs | Approvisionnement | Capacités de traitement | Fournisseurs |
| Internes | Modération, référentiels | — | Tous |

---

## 4. Concepts et données métier

### 4.1 Objets

| Objet | Rôle | Champs clés |
|---|---|---|
| **Publication** | Conteneur d'un besoin ou d'une offre | id, type, auteur, org, activité, zone, titre, description, statut, visibilité, dates |
| **Besoin** | Publication d'une demande | type de besoin, matière/service, quantité, fréquence, conditions, prix |
| **Offre** | Publication d'une capacité | type d'offre, matière/service, capacité, zone, disponibilité, conditions, prix |
| **Zone** | Territoire | pays, région, ville, commune, quartier, secteur, géolocalisation |
| **Couverture** | Zone d'activité d'un acteur | acteur, type (collecte/achat/transport/réception), zone, statut |
| **Match** | Correspondance calculée | publication, acteur, score, raisons, filtres, date |
| **Intérêt** | Manifestation d'intérêt | publication, acteur, message, statut |
| **Proposition** | Offre commerciale | émetteur, destinataire, quantité, prix, conditions, statut |
| **Contre-proposition** | Réponse à une proposition | proposition, montant, conditions, statut |
| **Conversation** | Fil contextualisé | publication/proposition/accord/opération, participants, messages |
| **Accord** | Conditions acceptées | parties, objet, quantité, prix, lieu, dates, responsabilités, statut |
| **Opération** | Exécution | accord, type, étapes, preuves, statut |
| **Notification** | Alerte | destinataire, événement, canal, statut |
| **Modération** | Contrôle | publication, motif, décision, acteur, date |

### 4.2 Champs de publication par type

Tous les champs ne sont pas obligatoires pour tous les types. Les champs
obligatoires sont définis par le type et le formulaire progressif.

Champs communs :

- auteur, organisation, activité ;
- type de publication ;
- zone/localisation ;
- titre, description ;
- catégorie/matière/service ;
- quantité/unité/capacité ;
- disponibilité/dates ;
- prix/conditions ;
- photos ;
- visibilité ;
- date d'expiration ;
- statut.

Champs spécifiques :

- **T1/T2 collecte** : fréquence, créneau, accès, type de véhicule, capacité,
  catégories acceptées, autorisation.
- **T3/T4 matières** : matière, grade, qualité, taux de tri, conditionnement,
  quantité min/max, pesée, lieu de stockage.
- **T5 prestataire** : type de prestation, compétence, zone, capacité.
- **T6 transport** : véhicule, capacité, corridor, date, matière, poids/volume.
- **T7/T8 réception/traitement** : site, matières acceptées, capacité,
  autorisation, conditions de refus.
- **T9 autres** : champs définis par type.

---

## 5. Fonctionnalités détaillées

### 5.1 Catalogue des besoins

| Type | Publieur | Exemples | Champs obligatoires | Cycle |
|---|---|---|---|---|
| B1 Demande de collecte | Producteur | Collecte hebdomadaire de déchets ménagers | Zone, catégorie, quantité, fréquence | Publié → match → propositions → accord → mission → clôturé |
| B2 Demande d'évacuation | Producteur | Évacuation d'un stock | Zone, matière, quantité, date | Publié → match → propositions → accord → enlèvement → clôturé |
| B3 Recherche de collecteur | Producteur | Collecteur pour 3 sites | Zone, catégories, capacité, fréquence | Publié → prestataires → accord → mission |
| B4 Recherche de transporteur | Expéditeur | Transport Yaoundé→Douala | Lieu, destination, matière, quantité, date | Publié → transporteurs → accord → transport |
| B5 Recherche de prestataire | Toute organisation | Tri, manutention, traitement | Type, zone, capacité, date | Publié → prestataires → accord |
| B6 Recherche de centre de réception | Collecteur/producteur | Dépôt pour 2 t de cartons | Matière, quantité, zone, date | Publié → centres → accord → réception |
| B7 Recherche d'acheteur | Vendeur | Acheteur pour 500 kg PET | Matière, qualité, quantité, zone | Publié → acheteurs → propositions → accord |
| B8 Recherche de fournisseur | Acheteur | Fournisseur régulier de cartons | Matière, qualité, volume, fréquence | Publié → fournisseurs → propositions → accord |
| B9 Demande d'achat de matière | Acheteur | 10 t PET/mois | Matière, qualité, quantité, zone | Publié → offres → accord → approvisionnement |
| B10 Besoin d'approvisionnement régulier | Acheteur | Contrat mensuel de plastique | Matière, volume, fréquence, durée | Publié → fournisseurs → accord-cadre |
| B11 Recherche de capacité de stockage | Détenteur | Stockage 3 semaines | Matière, quantité, zone, durée | Publié → dépôts → accord |
| B12 Demande de traitement | Détenteur | Traitement/valorisation | Matière, quantité, qualité, zone | Publié → opérateurs → accord → réception |

### 5.2 Catalogue des offres

| Type | Publieur | Exemples | Champs obligatoires | Cycle |
|---|---|---|---|---|
| O1 Service de collecte | Collecteur | Collecte de déchets de marché | Zones, catégories, capacité, tarif | Publié → visible → intérêts → accord → mission |
| O2 Service de transport | Transporteur | Transport de matières | Véhicule, capacité, zones, tarif | Publié → intérêts → accord → transport |
| O3 Disponibilité de véhicule | Transporteur | Camion disponible jeudi | Véhicule, capacité, date, corridor | Publié → intérêts → accord |
| O4 Capacité de stockage | Dépôt/agrégateur | 5 t de stockage | Site, capacité, matières, conditions | Publié → intérêts → accord |
| O5 Capacité de réception | Centre | Réception de 10 t/jour | Site, matières, capacité, autorisation | Publié → intérêts → accord → réception |
| O6 Service de tri | Trieur | Tri de cartons/plastiques | Site, matières, capacité, conditions | Publié → intérêts → accord |
| O7 Capacité de traitement | Opérateur | Recyclage PET | Site, matières, capacité, autorisation | Publié → intérêts → accord → traitement |
| O8 Lot de matières disponibles | Vendeur | 500 kg cartons | Matière, qualité, quantité, lieu, prix | Publié → intérêts → propositions → accord → enlèvement |
| O9 Matière triée à vendre | Vendeur | PET transparent | Matière, grade, quantité, prix | Publié → acheteurs → accord |
| O10 Offre d'approvisionnement | Fournisseur | 2 t/mois de cartons | Matière, volume, fréquence, conditions | Publié → acheteurs → accord-cadre |
| O11 Capacité de livraison | Transporteur | Livraison Yaoundé | Zone, véhicule, capacité, tarif | Publié → intérêts → accord |
| O12 Service spécialisé | Prestataire | Manutention, dépollution autorisée | Type, zone, capacité, autorisation | Publié → intérêts → accord |

### 5.3 Formulaire progressif

- Étape 1 : type de publication.
- Étape 2 : zone et localisation.
- Étape 3 : matière/service et quantité.
- Étape 4 : qualité/capacité/fréquence.
- Étape 5 : prix/conditions.
- Étape 6 : photos et précisions.
- Étape 7 : visibilité et expiration.
- Étape 8 : récapitulatif et publication.

Les champs sont adaptés au type. Un brouillon est possible. La publication peut
être suspendue/reprise.

### 5.4 Modèle territorial

```text
Pays → Région → Ville → Arrondissement/Commune → Quartier → Secteur → Localisation
```

- **Localisation du profil** : adresse de l'acteur.
- **Zones d'activité** : zones où il collecte, achète, transporte, reçoit.
- **Zone de la publication** : zone du besoin/offre.
- **Zones voisines** : paramétrables, utilisées pour élargir la recherche.
- **Couverture vérifiée** : une zone déclarée n'est pas une capacité vérifiée.

Un acteur peut suivre plusieurs zones, recevoir des alertes et rechercher
manuellement dans une autre zone.

### 5.5 Moteur de recherche et de compatibilité

**Filtres éliminatoires** :

- type de publication compatible ;
- zone couverte ou voisine autorisée ;
- catégorie/matière acceptée ;
- capacité suffisante ;
- autorisation/vérification valide ;
- disponibilité ;
- statut de compte/abonnement ;
- restriction administrative.

**Critères de classement** (pondérations configurables) :

- distance ;
- prix ;
- disponibilité ;
- réactivité ;
- historique ;
- capacité restante ;
- préférences ;
- ancienneté/qualité.

**Explicabilité** : chaque match retourne les raisons (filtres passés, score,
zone utilisée, critères). Aucun match n'est une garantie.

**Hors couverture** : la publication reste visible avec un statut explicite ;
aucune affectation automatique.

### 5.6 Recherche et découverte

- Recherche par mot-clé.
- Filtres : type, zone, matière, quantité, prix, disponibilité, date.
- Tri : pertinence, distance, date, prix.
- Cartes/listes.
- Zones favorites.
- Alertes.
- Pagination.
- État vide explicite.

### 5.7 Réponses et propositions

- **Intérêt** : message simple, pas d'engagement.
- **Demande d'information** : question contextualisée.
- **Proposition** : quantité, prix, date, conditions.
- **Contre-proposition** : réponse à une proposition.
- **Acceptation/refus** : acte explicite.
- **Retrait/expiration** : statut et historique.

Une proposition acceptée ne crée pas automatiquement une opération : un accord
doit être formalisé.

### 5.8 Messagerie contextualisée

- Fil lié à une publication.
- Fil lié à une proposition.
- Fil lié à un accord.
- Fil lié à une opération.
- Participants limités aux parties autorisées.
- Pièces jointes contrôlées.
- Historique conservé.
- Les informations importantes peuvent être converties en proposition/accord
  structuré.

### 5.9 Notifications

| Événement | Destinataire | Canal |
|---|---|---|
| Nouveau besoin compatible | Acteurs de la zone | In-app/email |
| Nouvelle offre compatible | Chercheurs | In-app/email |
| Nouvelle proposition | Auteur | In-app/email |
| Contre-proposition | Émetteur | In-app/email |
| Accord accepté | Parties | In-app/email |
| Publication bientôt expirée | Auteur | In-app |
| Opération à venir | Parties | In-app |
| Incident/litige | Parties + support | In-app/email |
| Publication suspendue | Auteur | In-app/email |

Préférences par zone, catégorie, type d'activité. Pas de spam.

### 5.10 Modération

- Signalement par les utilisateurs.
- Revue par modérateur.
- Demande de correction.
- Suspension/retrait avec motif.
- Suspension de compte en cas de récidive.
- Historique et recours.
- Catégories réglementées : contrôle renforcé.

### 5.11 Cycles de vie

Voir section 8.

---

## 6. Parcours utilisateurs

### 6.1 Publier un besoin

```text
Choisir le type → zone → matière/service → quantité → conditions
→ photos → visibilité → publier → recevoir des matches → réponses
→ propositions → accord → opération
```

### 6.2 Publier une offre

```text
Choisir le type → zones → capacité → disponibilité → conditions
→ publier → être visible → recevoir des intérêts → propositions → accord
```

### 6.3 Rechercher et répondre

```text
Rechercher → filtrer → consulter → manifester intérêt → discuter
→ proposer → négocier → accepter → accord
```

### 6.4 Suivre et clôturer

```text
Accord → opération → étapes → preuves → réception → paiement → clôture
```

### 6.5 Modérer

```text
Signalement → revue → décision → notification → historique → recours
```

---

## 7. Règles de gestion

### 7.1 Publication

- Auteur et organisation obligatoires.
- Zone obligatoire.
- Type obligatoire.
- Champs obligatoires par type.
- Date d'expiration par défaut (configurable).
- Une publication expirée ne reçoit plus de propositions.
- Une publication pourvue ne reçoit plus de propositions.
- Une publication suspendue n'est plus visible.
- Les doublons sont détectés/signalés.

### 7.2 Visibilité

- Publique à tous les acteurs vérifiés.
- Restreinte à une zone.
- Restreinte à un type d'acteur.
- Privée (invitation).
- Les coordonnées ne sont visibles qu'après intérêt/accord, selon le type.

### 7.3 Compatibilité

- Une offre ne peut pas répondre à un besoin incompatible.
- Une capacité déclarée n'est pas une capacité garantie.
- Une zone déclarée n'est pas une couverture vérifiée.
- Une autorisation absente bloque les catégories réglementées.
- Un compte suspendu/expiré ne peut pas publier.

### 7.4 Propositions

- Une proposition a une durée de validité.
- Une contre-proposition remplace la précédente.
- Une acceptation est explicite.
- Un accord reprend les conditions acceptées.
- Une modification substantielle exige un nouvel accord.
- Les messages ne remplacent pas les champs structurés.

### 7.5 Confidentialité

- Coordonnées personnelles masquées par défaut.
- Documents privés.
- Messages accessibles aux participants.
- Admin : accès justifié et audité.
- Export limité.

---

## 8. Statuts et transitions

### 8.1 Publication

`draft → pending_review → active → paused → matched → fulfilled`
`active → expired` ; `active → withdrawn` ; `pending_review → rejected` ;
`active → suspended` ; `suspended → active`.

### 8.2 Intérêt

`expressed → withdrawn` ; `expressed → expired` ; `expressed → converted`
(vers proposition).

### 8.3 Proposition

`draft → sent → viewed → countered → accepted` ; `sent → refused` ;
`sent → withdrawn` ; `sent → expired`.

### 8.4 Conversation

`open → closed → archived`.

### 8.5 Accord

`draft → pending_acceptance → active → completed` ;
`active → cancelled` ; `active → disputed` ; `disputed → resolved`.

### 8.6 Opération

`planned → in_progress → completed` ; `planned → cancelled` ;
`in_progress → failed` ; `completed → disputed` ; `disputed → resolved`.

### 8.7 Modération

`reported → reviewing → resolved` ; `reviewing → suspended` ;
`reviewing → rejected` ; `suspended → restored`.

Chaque transition a un acteur, une date, un motif et une trace.

---

## 9. Permissions

| Action | Producteur | Collecteur | Transporteur | Dépôt | Acheteur | Admin |
|---|---|---|---|---|---|---|
| Publier un besoin | O | O | O | O | O | S |
| Publier une offre | S | O | O | O | S | S |
| Rechercher | O | O | O | O | O | O |
| Voir les coordonnées | S | S | S | S | S | S |
| Manifester intérêt | O | O | O | O | O | S |
| Proposer un prix | O | O | O | S | O | S |
| Contre-proposer | O | O | O | S | O | S |
| Accepter/refuser | O | O | O | S | O | S |
| Modérer | N | N | N | N | N | O |
| Suspendre un compte | N | N | N | N | N | O |

Portées : soi, organisation, activité, zone, global. Vérification serveur.

---

## 10. Exceptions et cas limites

- Aucun acteur compatible : publication visible, statut « sans réponse ».
- Zone non couverte : pas d'affectation, validation admin possible.
- Catégorie non autorisée : publication bloquée ou signalée.
- Publication expirée : plus de propositions, renouvellement possible.
- Doublon : signalement/fusion.
- Fausse publication : modération, suspension, historique.
- Prix trop bas/élevé : négociation, pas de blocage arbitraire.
- Quantité partielle : proposition partielle, accord partiel.
- Annulation : motif, historique, litige éventuel.
- Conflit de calendrier : contre-proposition de date.
- Capacité dépassée : refus/alternative.
- Acteur suspendu : publications masquées.
- Fuite de coordonnées : signalement, correction, audit.
- Litige : statut, responsable, résolution.

---

## 11. Relations avec les autres modules

| Module | Relation |
|---|---|
| 04 Comptes/orgs | Auteur, activité, droits, vérification |
| 06 Marché matières | Lots, prix, logistique, pesée, traçabilité |
| Opérations | Missions, collectes, réceptions, preuves |
| Paiements | Paiement de prestation, matière, transport |
| Notifications | Événements de publication, proposition, accord |
| Modération | Contenus, comptes, catégories |
| Audit | Toutes les transitions |

---

## 12. Périmètre MVP

### 12.1 Inclus

- B1, B3, B7, B8, B9, B12 (collecte, prestataire, acheteur, fournisseur,
  achat, traitement).
- O1, O2, O3, O5, O8, O9 (collecte, transport, véhicule, réception, lot,
  matière).
- Zones, matching, intérêts, propositions simples, messagerie, notifications.
- Modération.
- App client, PWA collecteur, web régie, admin central.

### 12.2 Différé

- Négociation avancée multi-tours.
- T7/T8/T9 complets.
- Intelligence artificielle de matching.
- Multi-pays.
- Marketplace complète avec stocks/lots complexes.
- Automatisation des commissions.

### 12.3 Règle MVP

Le MVP doit démontrer un **véritable échange bidirectionnel** : un besoin trouve
des offreurs, une offre trouve des demandeurs, une proposition peut être
acceptée, une opération peut être suivie. Il ne doit pas être un simple
formulaire de demande.

---

## 13. Évolutions futures

- Matching prédictif.
- Recommandations par historique.
- Contrats-cadres.
- Enchères.
- Appels d'offres.
- Multi-langue.
- API partenaires.
- Cartographie avancée.
- Réputation vérifiée.

---

## 14. Critères d'acceptation

1. Un producteur publie un besoin avec zone, catégorie, quantité, fréquence.
2. Seuls les acteurs compatibles (zone, catégorie, capacité, vérification)
   reçoivent le match.
3. Un collecteur peut manifester son intérêt et proposer un prix.
4. Le producteur peut accepter, refuser ou contre-proposer.
5. Un accord reprend les conditions acceptées.
6. Une publication expirée ne reçoit plus de propositions.
7. Une publication hors zone n'est pas affectée automatiquement.
8. Un acteur non vérifié ne peut pas répondre à une catégorie réglementée.
9. Les coordonnées ne sont pas visibles avant autorisation.
10. Un modérateur peut suspendre une publication avec motif.
11. Les statuts sont distincts (publication, intérêt, proposition, accord,
    opération).
12. Les actions sont auditées.

---

## 15. Scénarios de tests

| # | Scénario | Attendu |
|---|---|---|
| S1 | Ménage cherche un collecteur | Prestataires compatibles visibles, demande possible |
| S2 | Collecteur cherche des missions | Besoins compatibles visibles |
| S3 | Entreprise vend 500 kg de cartons | Lot publié, propositions d'acheteurs |
| S4 | Usine cherche du PET | Besoin d'achat publié, fournisseurs compatibles |
| S5 | Transporteur a un camion | Capacité publiée, opportunités |
| S6 | Collecteur travaille dans 3 quartiers | Demandes des 3 zones |
| S7 | Acheteur propose un prix inférieur | Vendeur accepte/refuse/négocie |
| S8 | Matière moins lourde que prévu | Prix final recalculé |
| S9 | Aucun prestataire | Besoin visible, pas de fausse affectation |
| S10 | Zone non autorisée | Blocage/validation |
| S11 | Publication expirée | Plus de propositions |
| S12 | Doublon de publication | Détection/signalement |
| S13 | Coordonnées masquées | Pas de fuite |
| S14 | Modération | Suspension avec motif |
| S15 | Compte suspendu | Publications masquées |

---

## 16. Décisions restant à valider

| # | Décision | Recommandation | Bloquant |
|---|---|---|---|
| T1 | Types de publications au MVP | B1/B3/B7/B8/B9/B12 + O1/O2/O3/O5/O8/O9 | Oui |
| T2 | Hiérarchie territoriale | Pays→région→ville→commune→quartier→secteur | Oui |
| T3 | Zones voisines | Paramétrables, pas automatiques | Oui |
| T4 | Pondérations de matching | Configurables, explicables | Oui |
| T5 | Visibilité des coordonnées | Après intérêt/accord | Oui |
| T6 | Négociation | Simple au MVP | Oui |
| T7 | Messagerie | Contextuelle uniquement | Oui |
| T8 | Modération | Obligatoire | Oui |
| T9 | Expiration par défaut | À définir | Oui |
| T10 | Catégories réglementées | Liste à valider | Oui |
| T11 | Publication sans réponse | Rester visible, relance | Non |
| T12 | Réputation | V2 | Non |
| T13 | Multi-pays | V3 | Non |

---

**Fin du document 05.**
