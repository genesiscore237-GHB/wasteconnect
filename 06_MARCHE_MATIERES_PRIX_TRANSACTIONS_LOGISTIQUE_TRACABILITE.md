# 06 — Marché des matières : prix, transactions, logistique et traçabilité

> **Série « Conception approfondie » 04-06 — 01/12/2026.**
> Ce document définit la circulation commerciale et physique des matières dans
> WasteConnect : catalogue, lots, publications, recherche acheteur, prix,
> négociation, accords, transport, pesée, réception, paiements et traçabilité.
> **Statut : à valider.** Aucun code avant validation.

---

## 1. Objectif et périmètre

### 1.1 Objectif

Permettre à un détenteur de matières de publier un lot, à un acheteur de le
découvrir et de proposer un prix, aux parties de négocier et de conclure un
accord, puis d'organiser l'enlèvement, le transport, la pesée, la réception, le
paiement et la traçabilité du lot.

### 1.2 Périmètre

Inclus :

- catalogue des matières et grades ;
- lots et stocks ;
- publications de matières ;
- demandes d'achat ;
- prix et négociation ;
- accords ;
- logistique ;
- pesée et réception ;
- paiements ;
- traçabilité ;
- back-office et KPI.

Exclus :

- les abonnements SaaS et les paiements d'accès (avenant SaaS
  `docs/06-RECADRAGE-SAAS.md`) ;
- les comptes/activités/organisations (document 04) ;
- le moteur de publications/matching générique (document 05), qui fournit le
  cadre de publication et de mise en relation.

### 1.3 Principe

```text
Matière ≠ service
Prix indicatif ≠ prix proposé ≠ prix accepté ≠ prix réel ≠ prix payé
Quantité estimée ≠ quantité pesée ≠ quantité reçue ≠ quantité valorisée
Publication ≠ intérêt ≠ proposition ≠ accord ≠ enlèvement ≠ réception ≠ paiement
```

---

## 2. Principes métier

1. **Un lot a une identité propre** : origine, propriétaire, matière, qualité,
   quantité, conditionnement, localisation, statut.
2. **Pas de double vente** : une quantité réservée/vendue ne peut pas être
   revendue.
3. **Prix traçables** : chaque état de prix est conservé.
4. **Accord immutable** : les conditions acceptées ne sont pas modifiées
   silencieusement.
5. **Pesée contradictoire** : la quantité réelle prime sur l'estimation, avec
   preuve.
6. **Transport distinct de la propriété** : le transporteur n'est pas
   propriétaire de la matière.
7. **Traçabilité honnête** : ne pas déclarer « recyclé » sans preuve de
   traitement/valorisation.
8. **Paiement manuel au MVP** : déclaration, preuve, vérification,
   rapprochement.
9. **Aucun prix inventé** : les références sont configurables et les décisions
   non prises sont tracées.
10. **Catégories activées prudemment** : uniquement les matières dont la
    gestion, les acheteurs et les destinations sont validés.

---

## 3. Acteurs concernés

| Acteur | Rôle dans le marché |
|---|---|
| Particulier/ménage | Vend de petites quantités triées |
| Commerce/entreprise | Vend des lots, achète des matières |
| Collecteur/précollecteur | Vend les matières récupérées, achète/regroupe |
| Agrégateur | Achète, stocke, regroupe, revend |
| Acheteur/recycleur | Recherche, propose, achète, réceptionne |
| Transformateur | Achète pour transformation |
| Transporteur | Enlève/livre, preuve de transport |
| Dépôt/centre | Réceptionne, pèse, contrôle, stocke |
| Admin | Références, catégories, modération, litiges, KPI |

---

## 4. Concepts et données métier

### 4.1 Catalogue des matières

| Famille | Sous-familles / exemples | Unités | Qualité/grades |
|---|---|---|---|
| Plastiques | PET, PEHD, PP, films, PVC | kg, t | Couleur, transparence, taux de contamination |
| Papiers/cartons | Carton, papier blanc, journaux, mixte | kg, t | Sec/humide, taux d'encre, mélange |
| Métaux | Aluminium, acier, cuivre, laiton | kg, t | Alliage, propreté, densité |
| Verre | Clair, coloré, mixte | kg, t | Couleur, contamination |
| Textiles | Coton, synthétique, mélange | kg, t | État, propreté, tri |
| Bois | Palettes, copeaux, sciure | kg, t, m³ | Traitement, humidité |
| Organiques | Déchets verts, restes alimentaires | kg, t | Contamination, maturité |
| Équipements en fin de vie | Électronique, batteries (si autorisé) | unité, kg | État, dangerosité |
| Autres | Huiles, métaux spéciaux, etc. | selon | selon |

Le catalogue est **configurable**. Les catégories dangereuses/réglementées ne
sont activées qu'après validation des autorisations, destinations et
opérateurs.

### 4.2 Objets

| Objet | Rôle | Champs clés |
|---|---|---|
| **MaterialCategory** | Famille de matière | code, nom, parent, statut, unités |
| **MaterialGrade** | Qualité/grade | catégorie, code, description, critères |
| **QualitySpec** | Spécification | grade, contamination, humidité, taille, etc. |
| **Lot** | Quantité identifiée | id, propriétaire, origine, matière, grade, quantité, unité, conditionnement, localisation, statut |
| **LotMovement** | Mouvement | lot, type (collecte, transfert, regroupement, fractionnement), quantité, date, acteur |
| **Listing** | Publication | lot, prix/conditions, visibilité, statut, expiration |
| **BuyerNeed** | Demande d'achat | matière, grade, quantité min/max, fréquence, zones, prix cible |
| **Reservation** | Réservation | lot, acheteur, quantité, statut, expiration |
| **PriceReference** | Référence | matière, grade, zone, unité, prix, période, source |
| **PriceProposal** | Proposition | lot/need, émetteur, quantité, prix, conditions, statut |
| **Agreement** | Accord | parties, lot/service, quantité, prix, qualité, lieu, dates, transport, pesée, paiement, responsabilités |
| **Shipment** | Transport | accord, transporteur, origine, destination, quantité, véhicule, statut |
| **Weighing** | Pesée | lot/shipment, quantité, unité, méthode, preuve, statut |
| **Reception** | Réception | site, lot, quantité, qualité, accepté/refusé, motif |
| **Transformation** | Traitement | lot, procédé, quantité, preuve, statut |
| **Proof** | Preuve | type, fichier, date, auteur, source |
| **Dispute** | Litige | objet, parties, motif, statut, résolution |

### 4.3 Champs d'un lot

- identifiant unique ;
- propriétaire (compte/org) ;
- origine (site, collecte, fournisseur) ;
- matière, grade, qualité ;
- quantité et unité ;
- conditionnement (vrac, sacs, balles, palettes) ;
- localisation ;
- disponibilité ;
- photos ;
- statut ;
- historique des mouvements ;
- prix/conditions ;
- preuves.

---

## 5. Fonctionnalités détaillées

### 5.1 Gestion des lots

- Création manuelle ou depuis une collecte.
- Quantité initiale, mouvements, quantité restante.
- Réservations et ventes partielles.
- Regroupement de lots (même matière/qualité).
- Fractionnement d'un lot.
- Blocage qualité/litige.
- Historique complet.

Règles :

- quantité restante = quantité initiale - réservée - vendue - perdue/refusée.
- une réservation expire.
- une vente partielle diminue la quantité disponible.
- un lot vendu ne peut pas être revendu.
- un lot regroupé conserve la trace des lots d'origine.

### 5.2 Publication d'un lot

- choix du lot ;
- matière/grade/qualité ;
- quantité disponible ;
- prix : fixe, indicatif, négociable, sur demande ;
- vente partielle autorisée ou non ;
- conditions d'enlèvement/livraison ;
- photos ;
- visibilité ;
- expiration ;
- publication.

### 5.3 Recherche acheteur

- matière, grade, qualité ;
- quantité min/max ;
- fréquence ;
- zones d'approvisionnement ;
- livraison/enlèvement ;
- prix cible ;
- exigences de contrôle ;
- date.

L'acheteur reçoit des propositions et peut comparer : prix, qualité, distance,
délai, historique.

### 5.4 Prix

| État | Définition | Qui le crée |
|---|---|---|
| **Référence** | Valeur indicative administrée | Admin |
| **Demandé** | Prix souhaité par le vendeur | Vendeur |
| **Proposé** | Prix soumis par l'acheteur | Acheteur |
| **Contre-proposé** | Réponse au prix proposé | Vendeur/acheteur |
| **Accepté** | Prix validé par les parties | Accord |
| **Réel** | Prix après pesée/contrôle | Constat |
| **Facturé** | Montant de la facture | Vendeur |
| **Payé** | Montant encaissé | Paiement |

Règles :

- une référence n'est pas une obligation ;
- un prix accepté est conservé dans l'accord ;
- un écart de poids/qualité peut ajuster le prix selon les conditions prévues ;
- un ajustement est historisé ;
- aucun prix n'est codé en dur.

### 5.5 Négociation et accord

- proposition, contre-proposition, acceptation, refus, retrait, expiration ;
- conditions : quantité, prix, qualité, lieu, date, transport, pesée, paiement,
  responsabilités ;
- accord généré à partir des conditions acceptées ;
- modification substantielle = nouvel accord ;
- historique des versions.

### 5.6 Logistique

- enlèvement par le vendeur, l'acheteur ou un transporteur ;
- livraison au site de l'acheteur ou à un dépôt ;
- transport tiers ;
- regroupement ;
- livraison fractionnée ;
- preuve d'enlèvement ;
- preuve de livraison ;
- incidents (retard, casse, perte, contamination).

La responsabilité du transport est distincte de la propriété de la matière.

### 5.7 Pesée et réception

États de quantité :

- déclarée ;
- estimée ;
- proposée ;
- réservée ;
- pesée ;
- livrée ;
- reçue ;
- acceptée ;
- refusée ;
- valorisée (avec preuve).

Règles :

- la pesée contradictoire est la référence ;
- un écart doit être motivé ;
- un refus partiel est possible ;
- une contestation est historisée ;
- une quantité estimée n'est jamais présentée comme pesée.

### 5.8 Paiements

- paiement manuel ;
- preuve de paiement ;
- vérification/rapprochement ;
- paiement partiel ;
- solde ;
- remboursement ;
- contestation ;
- historique.

Flux :

- acheteur → vendeur (matière) ;
- bénéficiaire → transporteur (transport) ;
- éventuelle commission plateforme (à valider).

### 5.9 Traçabilité

Chaîne :

```text
Origine → détenteur → collecte → transfert → regroupement → transport
→ réception → contrôle → traitement → valorisation attestée
```

Chaque étape a une preuve, un acteur, une date, une quantité. Un lot conserve
son historique même après vente/transformation.

Ne pas déclarer « recyclé » sans preuve de traitement/valorisation.

### 5.10 Back-office

- catégories, grades, qualités ;
- références de prix ;
- modération des lots ;
- litiges ;
- KPI : volumes, prix, écarts, délais, taux de refus, acheteurs actifs,
  matières sans débouché.

---

## 6. Parcours utilisateurs

### 6.1 Vendeur publie un lot

```text
Créer le lot → matière/qualité/quantité → photos → prix/conditions
→ publier → recevoir des intérêts → propositions → négocier → accord
→ enlèvement → pesée → paiement → clôture
```

### 6.2 Acheteur recherche

```text
Publier un besoin → recevoir des propositions → comparer → demander des
précisions → négocier → accord → réception → pesée → paiement → clôture
```

### 6.3 Transport

```text
Accord → choisir transporteur → enlèvement → transport → livraison
→ preuve → réception → paiement
```

### 6.4 Réception et litige

```text
Réception → contrôle qualité/quantité → acceptation/refus partiel
→ motif → litige → résolution
```

---

## 7. Règles de gestion

- Un lot appartient à un seul propriétaire à un instant donné.
- Une quantité ne peut pas être vendue deux fois.
- Une réservation non confirmée expire.
- Un accord ne peut pas être modifié silencieusement.
- Un prix accepté est conservé.
- Un écart de poids/qualité suit les conditions de l'accord.
- Un refus doit avoir un motif.
- Un litige a un responsable et un historique.
- Les preuves sont obligatoires aux étapes définies.
- Les catégories réglementées exigent des autorisations.
- Les paiements déclarés ne sont pas confirmés.
- Les données historiques ne sont pas supprimées.

---

## 8. Statuts et transitions

### 8.1 Lot

`draft → available → reserved → partially_sold → sold` ;
`available → withdrawn` ; `available → expired` ; `available → blocked` ;
`blocked → available` ; `reserved → available` (expiration).

### 8.2 Réservation

`pending → confirmed → completed` ; `pending → expired` ;
`pending/confirmed → cancelled`.

### 8.3 Proposition

`draft → sent → viewed → countered → accepted` ; `sent → refused` ;
`sent → withdrawn` ; `sent → expired`.

### 8.4 Accord

`draft → pending_acceptance → active → completed` ;
`active → cancelled` ; `active → disputed` ; `disputed → resolved`.

### 8.5 Expédition

`planned → loaded → in_transit → delivered` ; `planned → cancelled` ;
`in_transit → failed` ; `delivered → disputed`.

### 8.6 Pesée

`pending → measured → validated` ; `measured → contested` ;
`contested → validated/refused`.

### 8.7 Réception

`pending → accepted` ; `pending → partially_accepted` ;
`pending → refused` ; `accepted → disputed`.

### 8.8 Paiement

`pending → declared → confirmed` ; `declared → rejected` ;
`confirmed → partially_paid` ; `confirmed → refunded` ;
`declared/confirmed → disputed`.

### 8.9 Traçabilité

`declared → verified → certified` (si preuve) ; `declared → incomplete` ;
`verified → disputed`.

---

## 9. Permissions

| Action | Vendeur | Acheteur | Transporteur | Dépôt | Admin |
|---|---|---|---|---|---|
| Créer un lot | O | N | N | S | S |
| Publier un lot | O | N | N | S | S |
| Rechercher | O | O | S | S | O |
| Proposer un prix | S | O | N | N | S |
| Accepter/refuser | O | O | N | N | S |
| Planifier transport | O | O | O | S | S |
| Peser | S | S | N | O | S |
| Réceptionner | N | O | N | O | S |
| Confirmer paiement | N | N | N | N | O |
| Modérer | N | N | N | N | O |

Portées : lot, organisation, site, zone. Vérification serveur.

---

## 10. Exceptions et cas limites

- Qualité non conforme : refus/ajustement.
- Poids différent : recalcul selon accord.
- Contamination : refus partiel/total.
- Double vente : blocage.
- Réservation expirée : lot remis à disposition.
- Paiement falsifié : signalement, litige.
- Transport perdu/retardé : incident, responsabilité.
- Preuve manquante : blocage de l'étape suivante.
- Prix contesté : négociation/litige.
- Catégorie interdite : blocage.
- Lot fractionné : traçabilité des sous-lots.
- Regroupement : traçabilité des origines.
- Acheteur inexistant : lot visible, pas de fausse vente.
- Vendeur inexistant : besoin visible, pas de fausse offre.

---

## 11. Relations avec les autres modules

| Module | Relation |
|---|---|
| 04 Comptes/orgs | Propriétaires, acheteurs, transporteurs, dépôts |
| 05 Publications/matching | Listings, besoins, intérêts, propositions |
| Opérations | Collecte, enlèvement, réception |
| Paiements | Matière, transport, commission |
| Notifications | Nouveau lot, proposition, accord, pesée, paiement |
| Audit | Toutes les transitions |
| Admin | Références, catégories, modération, litiges |

---

## 12. Périmètre MVP

### 12.1 Inclus

- 2-3 catégories validées (ex. cartons, PET, métaux) **si acheteurs réels**.
- Lots simples.
- Publication et recherche.
- Propositions/contre-propositions.
- Accord.
- Enlèvement/livraison simple.
- Pesée/réception.
- Paiement manuel.
- Traçabilité de base.
- Admin/modération.

### 12.2 Différé

- Grades avancés.
- Prix automatiques.
- Escrow.
- Certifications.
- Marketplace complète.
- Stocks multi-entrepôts.
- Transformation industrielle.
- Commissions automatiques.

### 12.3 Condition d'activation

La vente/achat de matières n'est activée au MVP que si :

- les catégories sont validées ;
- les acheteurs sont identifiés ;
- les conditions de qualité/réception sont définies ;
- les destinations/autorisations sont vérifiées ;
- les prix ne sont pas inventés.

Sinon, la conception reste complète mais l'activation est différée.

---

## 13. Évolutions futures

- Grades normalisés.
- Indices de prix.
- Enchères.
- Contrats-cadres.
- Certification de valorisation.
- Passeport numérique de matière.
- Intégrations pesage/ERP.
- Marketplace multi-pays.
- IA de qualité/prix.

---

## 14. Critères d'acceptation

1. Un lot a un propriétaire, une origine, une matière, une quantité et un statut.
2. Une quantité vendue/réservée ne peut pas être revendue.
3. Un prix accepté est conservé dans l'accord.
4. Un écart de poids/qualité ajuste le prix selon les conditions.
5. Une réception refusée a un motif.
6. Un paiement déclaré n'est pas confirmé.
7. Une preuve est requise aux étapes définies.
8. Un lot conserve son historique après vente.
9. Aucune mention « recyclé » sans preuve.
10. Les actions sont auditées.
11. Les catégories réglementées sont bloquées sans autorisation.
12. Les données historiques ne sont pas supprimées.

---

## 15. Scénarios de tests

| # | Scénario | Attendu |
|---|---|---|
| M1 | Vendeur publie 500 kg cartons | Lot visible, propositions |
| M2 | Acheteur propose un prix bas | Vendeur accepte/refuse/négocie |
| M3 | Accord accepté | Conditions figées |
| M4 | Poids réel 480 kg | Prix final ajusté |
| M5 | Qualité non conforme | Refus/ajustement |
| M6 | Double vente | Blocage |
| M7 | Réservation expirée | Lot remis |
| M8 | Paiement déclaré | Non confirmé |
| M9 | Paiement confirmé | Clôture |
| M10 | Preuve manquante | Étape bloquée |
| M11 | Transport perdu | Incident/litige |
| M12 | Lot fractionné | Traçabilité |
| M13 | Lot regroupé | Origines conservées |
| M14 | Catégorie interdite | Blocage |
| M15 | Mention recyclé sans preuve | Refus |

---

## 16. Décisions restant à valider

| # | Décision | Recommandation | Bloquant |
|---|---|---|---|
| M1 | Catégories activées au MVP | 2-3 avec acheteurs réels | Oui |
| M2 | Grades/qualités | Définis avec acheteurs | Oui |
| M3 | Unités | kg/t selon matière | Oui |
| M4 | Prix de référence | Configurables, pas inventés | Oui |
| M5 | Négociation | Simple au MVP | Oui |
| M6 | Transport | Vendeur/acheteur/tiers | Oui |
| M7 | Pesée | Contradictoire, preuve | Oui |
| M8 | Réception | Acceptation/refus partiel | Oui |
| M9 | Paiement | Manuel au MVP | Oui |
| M10 | Traçabilité | Preuves par étape | Oui |
| M11 | Certification | V2, avec preuve | Non |
| M12 | Commission | À décider | Oui |
| M13 | Escrow | V2 | Non |
| M14 | Multi-entrepôts | V2 | Non |
| M15 | Passeport numérique | V3 | Non |

---

**Fin du document 06.**
