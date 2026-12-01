# 07 — Avenant au CDC : moteur territorial de mise en relation

> **Statut** : avenant au CDC maître — **à valider par le porteur**.
> **Date** : 01/12/2026.
> **Source** : instruction du porteur du 01/12/2026, complétée par l'audit de l'agent.
> **Portée** : besoins et offres territoriales, types de mise en relation,
> zones, matching, propositions, accords, transactions, prix, espaces de
> travail, back-office de pilotage, MVP.
> **Relations** : complète `docs/06-RECADRAGE-SAAS.md` (couche commerciale,
> comptes, organisations, abonnements, paiements d'accès). Le présent avenant
> traite le **moteur territorial de mise en relation**.
> **Règle** : aucun code avant validation. Le CDC 01/02/03 reste la base
> opérationnelle ; cet avenant devient la référence du moteur territorial après
> validation.

**Légende** : **[PORTEUR]** exigence du porteur ; **[AGENT]** constat ou
recommandation ; **[À ARBITRER]** décision non prise ; **[EXISTANT]** déjà
présent.

---

## 1. Mandat et principe directeur

### 1.1 Principe [PORTEUR]

WasteConnect ne doit pas être seulement une application de gestion des demandes
de collecte. Elle doit être une **plateforme territoriale de mise en relation**
entre des personnes qui expriment des besoins et des acteurs capables d'y
répondre.

```text
Un acteur exprime un besoin
        ↓
WasteConnect identifie les acteurs pertinents
        ↓
Les acteurs intéressés répondent, proposent, négocient
        ↓
Les parties concluent une opération
        ↓
L'opération est suivie, prouvée, payée, clôturée
```

### 1.2 Deux fonctions fondamentales [PORTEUR]

- **Exprimer un besoin** : collecte, transport, achat de matières, recherche
  d'un prestataire, recherche d'un débouché, capacité de stockage/traitement.
- **Proposer une solution** : services de collecte, capacités de transport,
  matières à vendre, capacités de réception/traitement, offres d'achat.

Une publication n'est pas une transaction. Une manifestation d'intérêt n'est
pas un accord. Un accord n'est pas une opération exécutée. Une opération
exécutée n'est pas automatiquement payée.

### 1.3 Les trois moteurs centraux

1. **Catalogue des besoins et des offres** : publications structurées par type
   métier, avec critères, zones, conditions et cycle de vie.
2. **Recherche et correspondance territoriale** : identification des acteurs
   compatibles selon la zone, la matière, la capacité, la disponibilité, les
   autorisations et les conditions.
3. **Mise en relation et suivi des opérations** : réponses, propositions,
   négociations, accords, missions, enlèvements, réceptions, pesées, paiements
   et preuves.

### 1.4 Ce que WasteConnect n'est pas [PORTEUR]

- Pas un simple annuaire.
- Pas un fil d'actualité géographique.
- Pas un réseau social généraliste.
- Pas une marketplace complète sans périmètre MVP justifié.
- Pas une application limitée à la collecte.

---

## 2. Diagnostic : ce qui existe et ce qui manque

### 2.1 Ce qui existe déjà [EXISTANT]

- Demande de collecte, devis, mission, affectation, preuve, réception,
  réclamation, paiement de prestation.
- Collecteurs avec zones, catégories, capacités, vérification.
- Destinations et catégories de déchets.
- RBAC serveur, RLS tenant, audit.
- Back-office opérationnel.
- Couche SaaS commerciale en cours de cadrage (`docs/06-RECADRAGE-SAAS.md`).

### 2.2 Ce qui manque

| Fonction | État |
|---|---|
| Détecter les besoins dans une zone | Partiel |
| Publier un besoin | Partiel (demande de collecte seulement) |
| Publier une offre de service | Insuffisant |
| Publier des matières triées à vendre | Absent |
| Publier une demande d'achat | Absent |
| Rechercher un prestataire par zone | Partiel (affectation interne) |
| Rechercher des matières | Absent |
| Répondre à une offre | Absent |
| Proposer un prix / négocier | Absent |
| Conclure un accord | Absent comme objet métier |
| Suivre une vente de matières | Absent |
| Suivre un transport | Absent |
| Zones comme objet structurant | Partiel (zone de service) |
| Visibilité territoriale | Absent |
| Modération des publications | Absent |
| Statistiques territoriales | Absent |

### 2.3 Contradictions documentaires majeures

| # | Document | Contenu actuel | Contradiction avec la nouvelle mission |
|---|---|---|---|
| X1 | `01_CDC §6.2` | « marketplace complète de matières », « négociation et transactions entre vendeurs et acheteurs », « gestion détaillée des lots » **exclues du MVP** | La nouvelle mission fait de la mise en relation le cœur du produit |
| X2 | `cdc.md §2.2` | Marketplace, lots, négociation **exclus** | Même contradiction |
| X3 | `cdc.md §15` | Marketplace et lots en **phase 5** | La mise en relation doit être conçue dès le socle |
| X4 | `01_CDC §7.1` | Parcours limité à une demande de collecte | Pas de parcours vendeur/acheteur/transporteur |
| X5 | `02_REFERENTIEL §4` | Objets demande/devis/mission/réception | Pas de publication, offre, matière, lot, proposition, accord |
| X6 | `03_UX` | App client = demandes ; back-office = opérations | Pas d'espace de recherche/publication/matching |
| X7 | `docs/06` | Couche SaaS commerciale | Ne traite pas le matching territorial |
| X8 | Code | Tables requests/quotes/missions/payments | Aucune table publications/matching/matières |

**Conclusion** : le socle de coordination opérationnelle existe, mais le
véritable moteur de mise en relation territoriale reste à concevoir. La
contradiction X1/X2 doit être tranchée explicitement : la nouvelle mission
prime, mais le MVP doit être limité pour rester réalisable.

---

## 3. Typologie des mises en relation

Ne pas fusionner tous les besoins dans un objet générique. Concevoir des types
distincts, avec leurs règles, leurs états et leurs preuves.

| Type | Publication | Publie | Consulte / répond | Informations obligatoires | Compatibilité | Visibilité | Conditions commerciales | Cycle de vie |
|---|---|---|---|---|---|---|---|---|
| **T1. Demande de collecte/évacuation** | Besoin de collecte | Ménage, commerce, entreprise, institution | Précollecteur, collecteur, société | Lieu, zone, catégorie, quantité, fréquence, photos, disponibilités | Zone, catégorie, capacité, autorisation, disponibilité | Zone + zones voisines selon droits | Prix souhaité/indicatif, devis, conditions | Publié → qualifié → propositions → accord → mission → collecte → réception → paiement → clôturé |
| **T2. Offre de collecte/prestation** | Capacité de service | Collecteur, précollecteur, société | Producteurs, recherche de prestataire | Zones, catégories, capacité, véhicule, disponibilité, tarifs | Zone, catégorie, capacité, autorisation | Zone d'activité + recherche | Tarif indicatif, conditions | Publié → visible → intérêt → accord → mission → clôturé |
| **T3. Matières/déchets triés à vendre** | Lot de matières | Particulier, entreprise, collecteur, agrégateur | Acheteur, recycleur, transformateur, agrégateur | Matière, qualité/tri, quantité, unité, photos, lieu, disponibilité, prix | Matière, qualité, quantité, zone, capacité d'enlèvement | Zone + recherche matière | Prix souhaité/indicatif, négociation | Publié → intérêts → propositions → accord → enlèvement → pesée/réception → paiement → clôturé |
| **T4. Demande d'achat/approvisionnement** | Besoin d'achat | Acheteur, usine, recycleur, transformateur | Détenteurs, collecteurs, agrégateurs | Matière, qualité, quantité min/max, fréquence, zone, prix/conditions | Matière, qualité, quantité, zone, capacité | Zone d'achat + recherche | Prix proposé, conditions | Publié → réponses → comparaison → accord → approvisionnement → réception → paiement → clôturé |
| **T5. Recherche de collecteur/prestataire** | Besoin de prestataire | Producteur, entreprise, organisation | Collecteurs, précollecteurs, sociétés | Zone, catégorie, capacité, fréquence, véhicule, disponibilité, tarif | Zone, catégorie, capacité, autorisation | Zone + recherche | Tarif/conditions | Publié → prestataires compatibles → demandes → accord → mission → clôturé |
| **T6. Offre/recherche de transport** | Capacité ou besoin de transport | Transporteur ou bénéficiaire | Transporteur ou bénéficiaire | Véhicule, capacité, zones, disponibilité, matière, quantité, lieu, date | Zone, capacité, matière, véhicule, disponibilité | Zone + corridor | Tarif/conditions | Publié → matching → accord → transport → preuve → paiement → clôturé |
| **T7. Capacité de réception/traitement** | Capacité de dépôt | Dépôt, centre de tri, recycleur, transformateur | Producteurs, collecteurs, transporteurs | Site, matières acceptées, capacité, disponibilité, conditions | Matière, capacité, zone, autorisation | Zone + recherche | Tarif/conditions | Publié → intérêt → accord → réception → preuve → paiement → clôturé |
| **T8. Recherche de destination/débouché** | Besoin de destination | Producteur, collecteur, agrégateur | Dépôts, recycleurs, transformateurs | Matière, quantité, qualité, zone, date | Matière, capacité, zone, autorisation | Zone + recherche | Conditions | Publié → réponses → accord → livraison → réception → clôturé |
| **T9. Autres besoins justifiés** | Stockage, service spécialisé, etc. | Selon le cas | Selon le cas | À définir par type | À définir | À définir | À définir | À définir |

### 3.1 Règles communes

- Une publication a un **auteur**, un **type**, une **zone**, des **critères**,
  des **conditions**, une **date**, un **statut** et un **historique**.
- Une publication peut être **active, en pause, expirée, pourvue, retirée,
  suspendue** par modération.
- Une manifestation d'intérêt est distincte d'une proposition.
- Une proposition peut être acceptée, refusée, retirée, expirée, contredite.
- Un accord est distinct de l'opération.
- Une opération exécutée n'est pas automatiquement payée.
- Les preuves sont typées par étape.
- Les litiges ont un motif, un responsable, un historique et une résolution.

---

## 4. Modèle territorial et moteur de correspondance

### 4.1 Hiérarchie territoriale configurable

```text
Pays → Région → Ville → Arrondissement/Commune → Quartier → Secteur/Sous-zone → Localisation précise
```

Les niveaux doivent être **configurables** par l'administration, avec des codes,
des libellés, des parents et un statut actif/inactif.

### 4.2 Deux informations distinctes

- **Localisation du profil** : où se trouve l'acteur.
- **Zones d'activité** : où il intervient, achète, collecte, reçoit ou traite.

Un acteur peut couvrir plusieurs quartiers, villes ou corridors. Les zones
d'activité sont donc une relation many-to-many, avec un type (collecte, achat,
transport, réception) et un statut.

### 4.3 Filtres de correspondance

**Filtres durs** :

- type de publication compatible ;
- zone couverte (ou zone voisine autorisée) ;
- catégorie/matière acceptée ;
- capacité suffisante ;
- autorisation/vérification valide ;
- disponibilité ;
- statut de compte et d'abonnement ;
- restrictions administratives.

**Critères de classement** :

- distance ;
- prix ;
- disponibilité ;
- réactivité ;
- historique/qualité ;
- capacité restante ;
- préférences de l'acteur ;
- ancienneté/notes.

Le moteur doit être **explicable** : pourquoi une publication est proposée, quels
filtres ont échoué, quelles zones ont été utilisées. Les pondérations doivent
être configurables.

### 4.4 Hors couverture

Une demande hors zone ne doit pas être affectée automatiquement. Elle reste
visible avec un statut « hors couverture », peut être traitée manuellement, et
ne doit jamais produire une fausse promesse de service.

### 4.5 Objets de données proposés

`territories`, `territory_levels`, `activity_zones`, `zone_coverage`,
`publications`, `publication_items`, `matches`, `interests`, `proposals`,
`agreements`, `operations`, `shipments`, `weighings`, `price_references`.

---

## 5. Cartographie des acteurs et des activités

### 5.1 Principe

Un acteur n'est pas une seule activité. Une même personne ou organisation peut
produire, vendre, acheter, collecter, transporter, stocker ou transformer. Le
modèle doit permettre de **cumuler des activités** sans dupliquer les comptes.

### 5.2 Tableau maître

| Catégorie / sous-profils | Identité et finalité | Besoins / cas d'usage | Découverte et inscription | Informations et documents | Vérification | Modèle commercial | Droits et fonctions | Espace et opérations | Relations et cycle de vie |
|---|---|---|---|---|---|---|---|---|---|
| **Ménages / particuliers** : occupant, propriétaire, syndic, locataire | Produire des déchets, faire évacuer, vendre des matières | Collecte ponctuelle/récurrente, vente de tri | Site public, inscription autonome | Nom, téléphone, e-mail facultatif, adresse/zone, préférences | Légère (téléphone/e-mail) | Gratuit + paiement à la collecte | Publier T1/T3, rechercher T2/T5, suivre, payer, réclamer | App client : accueil, demandes, publications, suivi, paiements | Producteur ↔ collecteur ↔ acheteur ; compte actif/suspendu |
| **Commerces / petits établissements** : restaurant, boutique, marché, hôtel, école privée | Gérer des déchets récurrents, vendre des matières | Collecte fréquente, tri, vente de cartons/plastiques | Site public, inscription autonome | Raison sociale, contact, adresse(s), activité, volumes | Légère à moyenne | Gratuit/pro + paiement à la collecte | Publier T1/T3/T4, rechercher T2/T5, multi-sites | App client + web régie | Producteur/acheteur/vendeur ; renouvellement |
| **Entreprises / organisations** : PME, industrie, multi-sites, franchise | Gérer plusieurs sites, achats/ventes, conformité | Collecte, vente de lots, achat de matières, transport | Inscription ou invitation, création d'organisation | Raison sociale, représentant, ID légal, sites, facturation | Moyenne à renforcée | Offre pro/org + service | Multi-utilisateurs, multi-sites, publications, rapports | Web régie + app client | Organisation ↔ collecteurs/acheteurs ; abonnement |
| **Institutions / collectivités** : mairie, école publique, hôpital (flux non dangereux), ONG, administration | Assurer un service public, coordonner, acheter | Collecte, appels d'offres, achats, reporting | Invitation/validation ou inscription encadrée | Institution, représentant, sites, marchés publics | Renforcée | Contrat/gratuit + service | Publier T1/T4/T8, rechercher, rapports | Web régie + app client | Partenaire/acheteur/producteur ; contrat |
| **Précollecteurs** : indépendant, micro-entreprise, association/coopérative | Collecter au plus près, revendre, agrégrer | Missions, zones, capacités, vente de matières | Inscription + validation | Identité, photo, zones, catégories, capacité, véhicule, documents | Renforcée | Gratuit + commission | T2/T5/T6, missions, preuves, revenus | PWA collecteur | Collecteur ↔ producteurs/agrégateurs ; vérification |
| **Collecteurs professionnels** : société, coopérative, freelance équipé | Exécuter des missions, gérer des équipes | Contrats, missions, capacities, transport | Inscription organisation + validation | Société, assurances, autorisations, équipes, véhicules | Renforcée | Abonnement org + commission | T2/T5/T6, dispatch, rapports, équipes | Web régie + PWA agents | Org ↔ clients/transporteurs ; abonnement |
| **Transporteurs** : flotte propre, artisan, broker | Transporter des flux | Transport de matières, capacities, corridors | Invitation/contrat | Société, véhicules, capacités, documents | Renforcée | Paiement à la mission/contrat | T6, suivi, preuves | Web régie + PWA | Transporteur ↔ collecteurs/acheteurs ; contrat |
| **Gestionnaires de dépôts / centres de réception** : transfert, tri, décharge contrôlée, point de collecte | Réceptionner, trier, tracer | Réception, capacité, matières acceptées | Invitation/validation | Site, autorisation, capacité, matières | Renforcée | Gratuit/contrat au MVP | T7, réception, réserves, quantités | Web régie | Dépôt ↔ collecteurs/transporteurs ; contrat |
| **Agrégateurs** : acheteur-revendeur, collecteur-agrégateur, plateforme de lots | Acheter, stocker, revendre | Achat/vente de lots, stockage, logistique | Inscription/validation | Société, sites, capacités, matières, finances | Renforcée | Abonnement/commission | T3/T4/T7/T8, lots, prix, rapports | Web régie | Agrégateur ↔ vendeurs/acheteurs ; abonnement |
| **Acheteurs / recycleurs** : recycleur industriel, upcycleur, broker, usine | Acheter des matières, approvisionner | Recherche de matières, achats récurrents | Inscription/validation | Société, matières, qualité, volumes, zones | Renforcée | Gratuit/contrat ou abonnement sourcing | T4/T8, recherche, propositions, achats | Web régie | Acheteur ↔ vendeurs/agrégateurs ; contrat |
| **Transformateurs** : plastique, papier, métal, organique/compost, artisan | Transformer les matières | Approvisionnement, qualité, volumes | Invitation/validation | Site, procédés, matières, capacités, autorisations | Renforcée | Contrat/abonnement | T4/T7/T8, réception, transformation | Web régie | Transformateur ↔ fournisseurs ; contrat |
| **Internes WasteConnect** : admin central, ops, finance, vérification, modération, support, analyste | Piloter la plateforme | Supervision, modération, support, reporting | Compte interne | Rôle interne, périmètre | Interne | Gratuit | Toutes fonctions selon permission | Web central | Tous les acteurs ; journalisé |

### 5.3 Sous-profils et règles spécifiques

- **Ménages** : ne pas exiger de documents d'entreprise ; vérification légère ;
  possibilité de vendre des matières triées.
- **Commerces** : volumes récurrents ; multi-sites possible ; facturation simple.
- **Entreprises** : multi-utilisateurs, multi-sites, rôles internes, rapports.
- **Institutions** : règles d'achat public, transparence, reporting ; ne pas
  présumer d'un processus contractuel standard.
- **Précollecteurs** : vérification renforcée ; capacité et zones ; commission.
- **Collecteurs professionnels** : société, assurances, autorisations ; équipes.
- **Transporteurs** : véhicules, capacités, corridors ; preuve de transport.
- **Dépôts** : autorisation, capacité, matières acceptées ; réception.
- **Agrégateurs** : stockage, lots, qualité, traçabilité ; risque de mélange.
- **Acheteurs/recycleurs** : qualité, régularité, volumes ; sourcing.
- **Transformateurs** : qualité, spécifications, capacité industrielle.
- **Internes** : séparation des pouvoirs (commercial, ops, finance, vérification,
  modération).

---

## 6. Personne, compte, profil, activité, organisation, site

### 6.1 Définitions

- **Personne physique** : identité réelle.
- **Compte utilisateur** : identité d'accès (e-mail/téléphone, mot de passe).
- **Profil métier** : nature de l'acteur (ménage, collecteur, acheteur…).
- **Activité** : capacité concrète exercée (collecter, vendre, acheter,
  transporter, recevoir, transformer), avec ses zones, capacités et conditions.
- **Organisation** : entité collective (entreprise, collectivité, dépôt,
  agrégateur, partenaire).
- **Établissement/site** : lieu physique d'une organisation.
- **Abonnement** : droit d'accès commercial (individuel ou organisation).
- **Contrat** : relation contractuelle spécifique (transport, réception,
  partenariat).
- **Rôle** : ensemble de permissions dans une organisation.
- **Permission** : action autorisée.
- **Espace de travail** : contexte UI correspondant à un profil/activité.

### 6.2 Relations

```text
Personne 1─1 Compte
Compte 1─N Profils
Compte 1─N Activités
Organisation 1─N Sites
Organisation 1─N Memberships
Membership N─1 Compte
Membership N─1 Rôle
Organisation 1─N Abonnements/Contrats
Activité 1─N Zones/Capacités
```

### 6.3 Multi-organisation et multi-activité

- Un utilisateur peut appartenir à plusieurs organisations.
- Un utilisateur peut exercer plusieurs activités dans une même organisation.
- Le contexte actif (organisation + activité) est stocké en session.
- Les données sont filtrées par `tenant_id`, `organization_id` et, si
  nécessaire, `activity_id`.
- Les invitations, transferts, départs et révocations sont historisés.
- Un utilisateur ne perd jamais l'historique de ses opérations passées.

---

## 7. Espaces de travail

### 7.1 Cinq supports, pas un par profil

| Espace | Utilisateurs | Finalité | Modules principaux |
|---|---|---|---|
| **Site public** | Tous | Découvrir, comprendre, rechercher, s'inscrire | Présentation, fonctionnement, profils, offres, publications publiques, FAQ, inscription |
| **App client** | Ménages, commerces, entreprises, institutions | Exprimer des besoins, suivre, payer | Accueil, publications, recherche, propositions, demandes, suivi, paiements, réclamations, profil |
| **PWA collecteur** | Précollecteurs, collecteurs, agents | Exécuter des missions | Missions, acceptation, intervention, preuves, incidents, revenus, profil |
| **Web régie** | Organisations, collecteurs, transporteurs, dépôts, agrégateurs, acheteurs, transformateurs, partenaires | Gérer l'activité et les échanges | Tableau de bord, publications, recherche, propositions, accords, opérations, réception, factures, membres, sites, rapports |
| **Web central** | Internes WasteConnect | Piloter, modérer, vérifier, administrer | Organisations, utilisateurs, vérifications, offres/abonnements, publications, matching, prix, transactions, paiements, réclamations, référentiels, KPI, audit |

### 7.2 Tableaux de bord par activité

- **Producteur** : besoins publiés, propositions reçues, collectes à venir,
  paiements, incidents.
- **Vendeur de matières** : lots publiés, intérêts, propositions, pesées,
  paiements.
- **Acheteur** : besoins d'achat, fournisseurs compatibles, propositions,
  réceptions, paiements.
- **Collecteur** : missions, demandes compatibles, propositions envoyées,
  revenus.
- **Transporteur** : capacités, demandes de transport, missions, preuves.
- **Dépôt** : capacités, réceptions attendues, réserves, historique.
- **Agrégateur** : lots, stocks, achats/ventes, marges.
- **Admin org** : membres, sites, activité, abonnement, limites.
- **Admin central** : demandes/offres par zone, besoins non satisfaits,
  transactions, litiges, conversion, revenus.

---

## 8. Back-office central

### 8.1 Modules

- **Territoires** : pays, régions, villes, communes, quartiers, secteurs.
- **Profils et activités** : catégories, sous-profils, activités, capacités.
- **Publications** : besoins, offres, lots, demandes d'achat, transport,
  capacités ; modération, suspension, retrait, motif, historique.
- **Matching** : règles, poids, zones voisines, diagnostics, explicabilité.
- **Transactions** : propositions, négociations, accords, opérations,
  expirations, litiges.
- **Prix** : références, zones, matières, qualités, unités, historiques,
  dates d'application.
- **Commercial** : offres, abonnements, paiements d'accès (voir `docs/06`).
- **Finances** : paiements de prestation, ventes de matières, transports,
  commissions, rapprochements, remboursements.
- **Utilisateurs/organisations** : vérifications, invitations, rôles,
  suspensions.
- **Référentiels** : catégories, matières, unités, qualités, motifs.
- **Réclamations/litiges** : affectation, traitement, résolution.
- **KPI** : demande/offre par zone, besoins non satisfaits, matières
  recherchées, prestataires insuffisants, conversion, volumes, revenus.
- **Audit** : journal append-only, exports.

### 8.2 Configurable sans code

- Catégories et sous-profils.
- Territoires et zones.
- Types de publications et champs obligatoires.
- Règles et poids de matching.
- Références de prix.
- Offres et abonnements.
- Modèles de notifications.
- Motifs de refus, suspension, litige.
- Seuils et KPI.

---

## 9. Moteur commercial et politique des prix

### 9.1 Trois familles de prix

| Famille | Exemples | Qui fixe | Qui paie |
|---|---|---|---|
| **Prestation de collecte** | Forfait, poids, volume, distance, fréquence, combiné, supplément | Prestataire ou opérateur selon conditions | Demandeur |
| **Transport** | Forfait, distance, volume, poids, corridor | Transporteur ou donneur d'ordre | Bénéficiaire |
| **Matières** | Prix de référence, indicatif, proposé, négocié, final après pesée | Vendeur/acheteur/marché | Acheteur |

### 9.2 États du prix

- **Indicatif** : référence communiquée par la plateforme.
- **Proposé** : montant soumis par un acteur.
- **Accepté** : montant validé par les parties.
- **Réel** : montant après pesée/contrôle.
- **Facturé/payé** : montant effectivement dû/encaissé.

Ne jamais confondre ces états.

### 9.3 Règles

- Les prix de référence sont configurables par matière, qualité, zone, unité et
  date d'application.
- Les prix négociés sont autorisés lorsque les parties le décident.
- Les ajustements après pesée sont historisés.
- Les commissions de plateforme sont une décision séparée ; ne pas les
  activer sans validation.
- Aucun tarif inventé : les valeurs non validées restent des paramètres vides
  ou des questions.

---

## 10. Cycles de vie des opérations

### 10.1 Collecte

```text
Besoin publié → qualification → prestataires compatibles → propositions
→ acceptation des conditions → mission → collecte → réception
→ facturation/paiement → clôture
```

### 10.2 Vente de matières

```text
Lot publié → acheteurs compatibles → manifestations d'intérêt
→ propositions de prix → négociation → accord → enlèvement/livraison
→ pesée/réception → paiement → clôture
```

### 10.3 Recherche d'approvisionnement

```text
Besoin d'achat publié → fournisseurs compatibles → réponses → comparaison
→ accord → approvisionnement → réception → règlement → clôture
```

### 10.4 Transport

```text
Capacité/besoin publié → matching → accord → chargement → transport
→ livraison → preuve → paiement → clôture
```

### 10.5 Réception/traitement

```text
Capacité/besoin publié → matching → accord → réception → contrôle
→ pesée/qualité → preuve → paiement → clôture
```

### 10.6 Règles communes

- Réponses multiples et offres concurrentes.
- Expiration, retrait, modification des conditions.
- Quantité partielle, refus, litige.
- Une publication pourvue ne doit plus recevoir de nouvelles propositions.
- Un accord peut être annulé selon les conditions ; l'historique est conservé.
- Les preuves sont obligatoires aux étapes définies.

---

## 11. Flux financiers

| Flux | Débiteur → bénéficiaire | Objet | Prix | Paiement | Preuve |
|---|---|---|---|---|---|
| **A. Accès plateforme** | Utilisateur/organisation → WasteConnect | Abonnement, période | Offre | Manuel/Mobile Money | Facture + paiement |
| **B. Collecte** | Client → opérateur/collecteur | Collecte | Devis/conditions | Manuel/Mobile Money | Devis + reçu |
| **C. Matières** | Acheteur → vendeur | Lot de matières | Référence/proposé/accepté/réel | Manuel/Mobile Money | Pesée + reçu |
| **D. Transport** | Bénéficiaire → transporteur | Transport | Forfait/distance/volume | Manuel/Mobile Money | Bon + preuve |
| **E. Partenaires/commissions** | WasteConnect/opérateur → partenaire | Commission, rémunération, reversement | Calculé | Manuel | Relevé + paiement |

Règles : pas de double comptage, idempotence, rapprochement manuel au MVP,
écritures historisées, reçus par flux, aucun mélange entre abonnement et
prestation. Mobile Money : manuel d'abord, intégration vérifiée ensuite.

---

## 12. Matrice des rôles et permissions

Légende : **O** = oui, **N** = non, **S** = selon droit/offre, **—** = non
applicable.

| Action | Ménage | Commerce | Entreprise | Institution | Précollecteur | Collecteur | Transporteur | Dépôt | Agrégateur | Acheteur | Transformateur | Interne |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Publier un besoin T1/T5 | O | O | O | O | N | N | N | N | N | N | N | S |
| Publier une offre T2 | N | N | N | N | O | O | N | N | S | N | N | S |
| Publier un lot T3 | S | O | O | S | O | O | N | N | O | N | N | S |
| Publier un besoin d'achat T4 | N | S | O | O | N | N | N | N | O | O | O | S |
| Publier une capacité T6/T7 | N | N | N | N | S | O | O | O | O | N | O | S |
| Rechercher des publications | O | O | O | O | O | O | O | O | O | O | O | O |
| Répondre/manifester intérêt | O | O | O | O | O | O | O | O | O | O | O | S |
| Proposer un prix | S | S | O | O | O | O | O | N | O | O | O | S |
| Négocier | S | S | O | O | O | O | O | S | O | O | O | S |
| Accepter/refuser | O | O | O | O | O | O | O | S | O | O | O | S |
| Exécuter une mission | N | N | N | N | O | O | N | N | N | N | N | N |
| Confirmer réception/pesée | N | N | N | N | S | S | N | O | O | O | O | S |
| Payer/déclarer | O | O | O | O | S | S | S | S | O | O | O | N |
| Confirmer/rapprocher | N | N | N | N | N | N | N | N | N | N | N | O |
| Modérer/suspendre | N | N | N | N | N | N | N | N | N | N | N | O |
| Gérer offres/abonnements | N | N | N | N | N | N | N | N | N | N | N | O |
| Gérer utilisateurs/orgs | N | N | N | N | N | N | N | N | N | N | N | O |

Les portées (soi-même, organisation, site, zone, activité) sont appliquées côté
serveur. Un utilisateur multi-activités cumule les permissions de ses activités
dans le contexte actif.

---

## 13. Matrice d'inscription, validation et activation

| Catégorie | Mode d'accès | Informations obligatoires | Documents/vérifications | Activation | Espace |
|---|---|---|---|---|---|
| Ménage | Inscription autonome | Nom, téléphone, zone | Vérification légère | Compte actif | App client |
| Commerce | Autonome | Raison sociale, contact, site, activité | Justificatif simple | Compte actif | App client + web |
| Entreprise | Autonome/invitation | Société, représentant, sites, facturation | Documents société | Compte + org | Web + app |
| Institution | Invitation/validation | Institution, représentant, sites | Convention/autorisation | Compte + contrat | Web + app |
| Précollecteur | Autonome + validation | Identité, zones, catégories, capacité | Documents, vérification | Validation | PWA |
| Collecteur pro | Organisation + validation | Société, équipes, véhicules, assurances | Documents renforcés | Validation + offre | Web + PWA |
| Transporteur | Invitation/contrat | Société, véhicules, capacités | Documents | Contrat | Web + PWA |
| Dépôt | Invitation/validation | Site, capacité, matières | Autorisation | Validation | Web |
| Agrégateur | Inscription/validation | Société, sites, capacités | Documents/finances | Validation + offre | Web |
| Acheteur | Inscription/validation | Société, matières, volumes | Documents | Validation | Web |
| Transformateur | Invitation/validation | Site, procédés, matières | Autorisations | Validation + contrat | Web |
| Interne | Création admin | Rôle, périmètre | Interne | Activation | Web central |

---

## 14. Matrice offres, paiements et droits

| Catégorie | Offre applicable | Unité | Période | Droits inclus | Quotas | Flux de paiement | Renouvellement/suspension |
|---|---|---|---|---|---|---|---|
| Ménage | Gratuit | — | — | T1/T3, recherche, suivi | Selon règles | Collecte | Compte actif/suspendu |
| Commerce | Gratuit/pro | Utilisateur/site | Mois/an | Publications, multi-sites | Sièges/sites | Collecte + abonnement | Renouvellement/grâce |
| Entreprise | Pro/org | Utilisateur/site | Mois/an | Multi-utilisateurs, rapports | Sièges/sites | Collecte + abonnement | Renouvellement/grâce |
| Institution | Contrat | Site/convention | Contrat | Publications, rapports | Selon contrat | Collecte/contrat | Contrat |
| Précollecteur | Gratuit + commission | Mission | À l'usage | Missions, propositions | Selon capacité | Commission | Vérification/suspension |
| Collecteur pro | Org + commission | Utilisateur/site | Mois/an | Équipes, dispatch, rapports | Sièges | Abonnement + commission | Renouvellement |
| Transporteur | Contrat/mission | Mission | À l'usage | Transport, preuves | Capacité | Transport | Contrat |
| Dépôt | Gratuit/contrat | Site | Contrat | Réception | Capacité | Réception | Contrat |
| Agrégateur | Abonnement/commission | Utilisateur/site | Mois/an | Lots, achats/ventes | Sièges/stockage | Matières + abonnement | Renouvellement |
| Acheteur | Gratuit/contrat/sourcing | Utilisateur | Mois/an | Recherche, achats | Selon offre | Matières | Contrat |
| Transformateur | Contrat/abonnement | Site | Contrat | Réception, transformation | Capacité | Matières/contrat | Contrat |
| Interne | Gratuit | — | — | Selon permission | — | — | — |

---

## 15. Analyse des écarts avec les documents existants

| Document | Écart | Correction proposée |
|---|---|---|
| `01_CDC §2` | Vision limitée à la coordination opérationnelle | Ajouter le réseau territorial de besoins et solutions |
| `01_CDC §6.2` | Exclut marketplace, négociation, lots | Réviser : matching structuré au MVP, marketplace complète plus tard |
| `01_CDC §7.1` | Parcours unique de demande de collecte | Ajouter parcours T1→T8 |
| `01_CDC §8` | App client centrée demandes | Ajouter publications, recherche, propositions, ventes |
| `02_REFERENTIEL §4` | Pas de publication/offre/matière/lot/accord | Ajouter entités et cycles |
| `02_REFERENTIEL §9` | Tarification collecte seulement | Ajouter prix matières/transport |
| `02_REFERENTIEL §14` | Matrice 4 rôles | Étendre aux 12 catégories/activités |
| `03_UX` | Pas de recherche/publication/matching | Ajouter écrans et parcours |
| `cdc.md §2.2` | Exclut marketplace/lots/négociation | Réviser |
| `cdc.md §10` | « Offre » seulement en évolution | Ajouter publications/matching |
| `cdc.md §15` | Marketplace en phase 5 | Remonter le socle de matching |
| `docs/06` | Couche SaaS seulement | Ajouter renvoi vers 07 |
| Code | Aucune table de matching | Ajouter après validation |

---

## 16. Périmètre MVP proposé

### 16.1 Inclus

- Site public de découverte et recherche.
- 3 profils prioritaires : ménage, collecteur, entreprise/acheteur.
- Territoires et zones d'activité.
- Types T1 (collecte), T2 (offre de collecte), T3 (matière à vendre),
  T4 (besoin d'achat), T5 (recherche de prestataire), T6 (transport simple).
- Matching par zone, catégorie, capacité, disponibilité.
- Propositions simples : intérêt, prix, acceptation/refus.
- Cycle collecte et cycle vente de matières.
- Paiements manuels, rapprochement.
- Back-office de modération, vérification, KPI.
- 3 espaces : app client, PWA collecteur, web régie ; plus web central.

### 16.2 Hors MVP

- Marketplace complète avec stocks, lots complexes, transformations.
- Négociation avancée multi-tours.
- T7/T8/T9 complets.
- Commissions automatiques.
- Mobile Money automatisé.
- Multi-pays.
- Réseau social/messagerie générale.
- IA de matching.

### 16.3 Principe

Le MVP doit conserver **la logique bidirectionnelle** (besoins et offres), même
si toutes les catégories et tous les types ne sont pas ouverts. Il ne doit pas
devenir un simple fil de demandes de collecte.

---

## 17. Scénarios de validation

| # | Scénario | Résultat attendu |
|---|---|---|
| S1 | Un ménage cherche un collecteur dans son quartier | Prestataires compatibles visibles, demande possible |
| S2 | Un collecteur cherche des missions dans sa zone | Besoins compatibles visibles |
| S3 | Une entreprise vend 500 kg de cartons | Lot publié, propositions d'acheteurs |
| S4 | Une usine cherche du PET | Besoin d'achat publié, fournisseurs compatibles |
| S5 | Un transporteur a un camion disponible | Capacité publiée, opportunités adaptées |
| S6 | Un collecteur travaille dans trois quartiers | Demandes des trois zones reçues |
| S7 | Un acheteur propose un prix inférieur | Vendeur accepte/refuse/négocie |
| S8 | La matière est moins lourde que prévu | Prix final recalculé/renégocié |
| S9 | Aucun prestataire disponible | Besoin visible, aucune fausse affectation |
| S10 | Zone non autorisée | Opération bloquée ou validation demandée |

Chaque scénario doit être documenté avec données, règles, états et tests avant
d'être déclaré couvert.

---

## 18. Registre des décisions à arbitrer

| # | Décision | Recommandation | Bloquant ? |
|---|---|---|---|
| T1 | Types de matching au MVP | T1-T6, T7-T9 plus tard | Oui |
| T2 | Hiérarchie territoriale | Pays→région→ville→commune→quartier→secteur | Oui |
| T3 | Zones d'activité vs localisation | Deux informations distinctes, many-to-many | Oui |
| T4 | Règles de matching | Filtres durs + classement explicable | Oui |
| T5 | Prix matières | Référence + proposé + négocié + réel | Oui |
| T6 | Commissions plateforme | À décider, ne pas activer par défaut | Oui |
| T7 | Négociation | Simple au MVP, avancée plus tard | Oui |
| T8 | Modération | Obligatoire, motifs et historique | Oui |
| T9 | Messagerie | Liée à une publication/opération uniquement | Oui |
| T10 | Multi-activités | Un compte, plusieurs activités, contextes | Oui |
| T11 | Rôles par activité/org | Membership + activité | Oui |
| T12 | Transport/dépôt au MVP | T6 simple, T7 plus tard | Oui |
| T13 | Preuves par type | Définir par type d'opération | Oui |
| T14 | Litiges | Motifs, responsabilités, résolution | Oui |
| T15 | KPI territoriaux | Demande/offre, non satisfait, conversion | Non |

---

## 19. Impacts documentaires

| Document | Correction |
|---|---|
| `01_CDC` | Ajouter la vision réseau territorial, les types T1-T9, les zones, les prix, les parcours, le MVP révisé |
| `02_REFERENTIEL` | Ajouter publications, intérêts, propositions, accords, matières, lots, transports, capacités, prix |
| `03_UX` | Ajouter site public, recherche, publication, propositions, espaces vendeur/acheteur/transporteur/dépôt, modération |
| `00_INSTRUCTIONS` | Mettre à jour l'ordre et les critères |
| `04_AUDIT` | Ajouter l'écart territorial |
| `05_PLAN` | Nouvelle feuille de route |
| `06` | Ajouter renvoi vers 07 ; préciser que le matching structuré est au MVP |
| `DECISIONS` | ADR-017 et révision ADR-006 |
| `QUESTIONS` | Q-036 et suivantes (T1-T15) |
| `PROGRESS`/`CONFORMITE` | Nouvelles lignes/critères |
| `README` | Repositionner le produit |
| `cdc.md` | Réviser §2.2, §10, §15 |

---

## 20. Ordre d'implémentation recommandé

| Phase | Contenu | Dépendances |
|---|---|---|
| 0 | Validation de l'avenant, décisions T1-T15, révision docs | Aucune |
| 1 | Identité, organisations, activités, vérification | 0 |
| 2 | Territoires, zones, catégories, référentiels | 1 |
| 3 | Publications T1-T6, recherche, modération | 2 |
| 4 | Matching, propositions, accords | 3 |
| 5 | Cycles collecte et matières, preuves | 4 |
| 6 | Espaces public/client/collecteur/web régie | 5 |
| 7 | Couche commerciale 06 (offres, abonnements, accès) | 1 |
| 8 | Paiements A-E, rapprochement | 6, 7 |
| 9 | Back-office central, KPI, litiges | 8 |
| 10 | Ops avancées, rapports, consolidation | 9 |

Le socle existant (auth, RBAC, RLS, clients, demandes, devis) est conservé et
re-scopé ; il ne doit pas être réécrit.

---

## 21. Règles de conduite

- Ne pas réduire WasteConnect à la collecte.
- Ne pas réduire WasteConnect à un annuaire.
- Ne pas confondre publication, besoin, offre, intérêt, proposition, accord,
  transaction et opération réalisée.
- Ne pas fusionner vente de matières et prestation de collecte.
- Ne pas supposer que tous les prix sont fixes.
- Ne pas supposer qu'un acteur travaille dans une seule zone.
- Ne pas supposer qu'un utilisateur n'a qu'une activité.
- Ne pas créer un réseau social sans finalité métier.
- Ne pas développer une marketplace complète sans périmètre MVP justifié.
- Ne pas créer de fonctionnalité sans utilisateurs, droits, données et critères.
- Préserver les fonctionnalités valides existantes.
- Signaler les décisions humaines nécessaires.
- Pas de faux conforme.

---

## 22. Statut et prochaine étape

**Enregistré le 01/12/2026.** Cet avenant capture la vision territoriale, l'audit
des écarts, les types de mise en relation, le modèle de zones, le matching, les
prix, les cycles, les espaces, le back-office, le MVP et les décisions T1-T15.

**Non validé à ce stade.** Aucun code du moteur territorial ne doit être écrit
avant validation, en particulier T1, T2, T3, T4, T5, T6, T7, T8, T10, T11 et T12.

**Prochaine étape** : le porteur valide ou modifie les décisions, puis les
documents 01/02/03/05 sont mis à jour et le MVP est recadré.
