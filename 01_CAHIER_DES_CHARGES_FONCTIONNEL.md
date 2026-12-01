# 01 --- Cahier des charges fonctionnel

## Plateforme de gestion, de collecte et de valorisation des déchets

> **Statut documentaire (30/11/2026)** : **CDC fonctionnel maître** du projet.
> `cdc.md` est conservé comme annexe technique détaillée ; en cas de conflit, ce
> document prime (voir `DECISIONS.md` ADR-001).

**Version :** 1.0 --- Base fonctionnelle de conception\
**Statut :** Référence de cadrage pour l'analyse et l'implémentation\
**Document associé :** `00_INSTRUCTIONS_IMPLEMENTATION.md`

> **Avenant SaaS du 01/12/2026** : le présent CDC reste la base opérationnelle
> de la collecte. La couche SaaS — site public, profils, organisations,
> vérification, offres, abonnements, paiements d'accès, moteur de droits et
> espaces de travail — est définie dans `docs/06-RECADRAGE-SAAS.md`.
> Chaîne cible : **découverte publique → profil → compte/organisation →
> vérification → offre → paiement → activation → espace de travail →
> opérations → renouvellement/suspension**. En cas de conflit sur cette couche,
> l'avenant prévaut après validation par le porteur. **Aucun code SaaS avant
> cette validation.**
>
> **Avenant territorial du 01/12/2026** : le moteur de mise en relation
> territoriale — besoins/offres structurés, zones d'activité, matching,
> propositions, accords, matières, transport, réception — est défini dans
> `docs/07-RECADRAGE-TERRITORIAL.md`. La mise en relation structurée
> bidirectionnelle est incluse dans le MVP ; la marketplace complète
> (stocks, lots complexes, négociation avancée) reste une évolution. La clause
> §6.2 excluant la marketplace, la négociation et les lots est donc révisée par
> cet avenant après validation. **Aucun code territorial avant validation.**
>
> **Conception approfondie (01/12/2026)** : les documents
> `04_CONCEPTION_ECOSYSTEME_ACTEURS_COMPTES_ET_ESPACES.md`,
> `05_MOTEUR_TERRITORIAL_PUBLICATIONS_COMMUNICATION_MISE_EN_RELATION.md` et
> `06_MARCHE_MATIERES_PRIX_TRANSACTIONS_LOGISTIQUE_TRACABILITE.md` détaillent
> respectivement les comptes/espaces, le moteur territorial et le marché des
> matières. Ils complètent les documents 00 à 03 et restent à valider.

------------------------------------------------------------------------

## 1. Objet du document

Ce document définit le produit à construire, ses utilisateurs, ses trois
espaces numériques, les parcours fonctionnels, le périmètre du MVP et
les exigences attendues.

Il doit être lu avec le référentiel métier (`02_REFERENTIEL_METIER.md`)
et les spécifications UX/UI (`03_SPECIFICATIONS_UX_UI.md`), qui
détailleront respectivement les règles métier et le comportement des
interfaces.

Ce document décrit le besoin. Il n'impose pas une architecture
technique, un framework, une base de données ou une organisation de
code. Ces choix doivent être adaptés à l'environnement logiciel existant
après audit.

## 2. Vision du produit

Construire une plateforme numérique facilitant la coordination des
opérations liées aux déchets, depuis la demande d'enlèvement jusqu'à la
collecte, au transport, à la réception dans une destination connue et,
progressivement, à la valorisation.

La plateforme doit améliorer : - l'accès à un service de collecte ; - la
coordination entre producteurs, agents et collecteurs ; - la
planification et le suivi des interventions ; - la traçabilité des
opérations et de leurs preuves ; - la visibilité sur les destinations
; - le suivi des paiements et des incidents ; - la production
d'informations fiables pour piloter l'activité.

La plateforme complète les acteurs et services existants. Elle ne doit
pas présumer qu'elle remplace un service public, un opérateur ou un
contrat de délégation.

## 3. Contexte et décisions de conception retenues

### 3.1 Contexte géographique et opérationnel

-   Pays de lancement : Cameroun.
-   Zone pilote envisagée : Yaoundé, quartier Biyem-Assi.
-   **Réserve :** la zone exacte et les limites opérationnelles du
    pilote restent à confirmer.
-   Modèle opérationnel envisagé : combinaison de la coordination de
    partenaires et de moyens propres.
-   Les responsabilités contractuelles, financières, opérationnelles et
    réglementaires doivent être formalisées avant le lancement réel.

### 3.2 Les trois espaces numériques

  -----------------------------------------------------------------------
  Espace                  Support retenu          Utilisateurs principaux
  ----------------------- ----------------------- -----------------------
  Application client      Application mobile      Ménages, particuliers,
                                                  clients professionnels
                                                  selon le périmètre
                                                  activé

  Espace collecteur       PWA installable         Précollecteurs et
                                                  collecteurs autorisés

  Administration          Application web         Administrateurs et
                                                  agents d'exploitation
                                                  autorisés
  -----------------------------------------------------------------------

Les trois espaces doivent s'appuyer sur une source de données et des
règles métier cohérentes. Un événement effectué dans un espace doit être
reflété dans les autres espaces selon les droits et le contexte de
l'utilisateur.

Le choix détaillé de technologie mobile, PWA, web, API et stockage est
laissé à l'analyse de l'environnement existant.

### 3.3 Connexion

Le mode hors connexion n'est pas demandé. Les opérations métier
nécessitant une validation serveur doivent être réalisées avec une
connexion active.

L'application doit néanmoins traiter les interruptions de connexion sans
créer de faux succès, de doublons ou de perte injustifiée des saisies en
cours. La gestion d'une panne réseau n'équivaut pas à un mode hors
ligne.

### 3.4 Périmètre des déchets

Base proposée pour le pilote : - déchets ménagers ordinaires non
dangereux ; - matières recyclables non dangereuses uniquement si leur
prise en charge, leurs opérateurs et leurs destinations sont validés.

Sont exclus du MVP tant que les exigences et conditions ne sont pas
vérifiées : - déchets biomédicaux ; - déchets dangereux ; - flux
nécessitant un parcours spécialisé ou des autorisations spécifiques non
établies.

Le système doit pouvoir empêcher la création ou l'affectation d'une
prestation incompatible avec les catégories autorisées.

## 4. Objectifs fonctionnels

La plateforme doit permettre de : 1. créer et gérer des comptes et
profils ; 2. enregistrer des clients, leurs coordonnées et leurs lieux
de service ; 3. recevoir et traiter des demandes de collecte ; 4.
vérifier la couverture géographique et l'éligibilité du déchet ; 5.
qualifier une demande et communiquer ses conditions ; 6. affecter une
mission à un collecteur compatible ; 7. permettre au collecteur de
traiter ses missions ; 8. enregistrer le résultat de l'intervention et
les preuves disponibles ; 9. suivre séparément la collecte et la
réception à destination ; 10. enregistrer les paiements et leur état de
rapprochement ; 11. traiter les réclamations et incidents ; 12.
superviser l'activité depuis le back office ; 13. consulter des
indicateurs cohérents avec les données réellement disponibles.

## 5. Utilisateurs et acteurs

### 5.1 Client / producteur

Personne ou organisation à l'origine des déchets et demandant un
service. Il peut s'agir d'un ménage, d'un particulier, d'un commerce ou
d'une entreprise, selon les segments activés.

### 5.2 Collecteur / précollecteur

Prestataire ou intervenant chargé d'une mission de collecte. Son
éligibilité dépend notamment des catégories de déchets acceptées, de sa
zone, de ses capacités et des vérifications requises.

### 5.3 Agent d'exploitation

Utilisateur interne chargé, selon ses permissions, de saisir ou vérifier
des demandes, préparer les conditions, affecter les missions, suivre les
opérations et traiter les incidents.

### 5.4 Administrateur

Utilisateur habilité à administrer la plateforme, les comptes, les
paramètres, les référentiels, les rôles et les contrôles. Les actions
sensibles doivent être limitées et journalisées.

### 5.5 Gestionnaire de point de dépôt

Acteur associé à une destination de réception. Le MVP doit permettre de
référencer les destinations validées et d'enregistrer les informations
de réception disponibles. Un portail autonome de gestionnaire n'est pas
une exigence confirmée du MVP.

### 5.6 Autres acteurs

Transporteurs, agrégateurs, acheteurs, recycleurs, collectivités et
institutions appartiennent à la vision élargie. Leur accès direct à la
plateforme doit être décidé selon les partenariats et besoins confirmés
; ne pas créer automatiquement un portail pour chacun.

Une personne ou organisation peut cumuler plusieurs rôles, à condition
que les permissions et les périmètres de données soient contrôlés.

## 6. Périmètre du MVP

### 6.1 Fonctionnalités de base

  -----------------------------------------------------------------------
  Domaine                             MVP attendu
  ----------------------------------- -----------------------------------
  Comptes et accès                    Comptes clients, collecteurs et
                                      utilisateurs internes ;
                                      authentification et contrôle des
                                      accès

  Clients                             Fiche client, coordonnées et lieux
                                      de service

  Collecteurs                         Profil, statut, zones, capacités,
                                      catégories acceptées et
                                      vérifications nécessaires

  Référentiels                        Catégories de déchets et
                                      destinations autorisées/validées

  Demandes                            Création, qualification,
                                      conditions, acceptation, suivi et
                                      historique

  Affectation                         Recherche de prestataires
                                      compatibles et affectation manuelle
                                      ou assistée

  Missions                            Acceptation/refus, progression,
                                      résultat et motifs d'échec

  Preuves                             Enregistrement des preuves adaptées
                                      et de leur source

  Réception                           Enregistrement distinct de la
                                      réception à destination et de ses
                                      éventuels refus

  Paiements                           Enregistrement et rapprochement
                                      manuel des paiements

  Support                             Réclamations, incidents, traitement
                                      et historique

  Notifications                       Notifications utiles liées aux
                                      étapes importantes, selon les
                                      canaux disponibles

  Administration                      Supervision, gestion des
                                      référentiels, utilisateurs et
                                      opérations

  Rapports                            Indicateurs de base calculés à
                                      partir des données réellement
                                      enregistrées
  -----------------------------------------------------------------------

Les fonctions P0/P1 doivent être précisées après arbitrage du pilote.
L'agent ne doit pas transformer automatiquement chaque fonctionnalité
souhaitable en obligation de livraison.

### 6.2 Évolutions hors MVP

Sauf décision ultérieure explicite, ne pas inclure dans le premier
périmètre : - marketplace complète de matières ; - négociation et
transactions entre vendeurs et acheteurs ; - gestion détaillée des lots,
stocks, transformations, fusions et divisions ; - optimisation
automatisée avancée des tournées ; - intelligence artificielle de
classification, prévision ou recommandation ; - portail institutionnel
complet ; - multi-pays et adaptations réglementaires internationales ; -
intégrations Mobile Money directes non confirmées ; - intégrations avec
des organismes ou systèmes tiers non documentées ; - gestion avancée de
flotte et de maintenance des véhicules ; - fonctionnement métier hors
connexion.

L'architecture peut préserver une capacité d'évolution raisonnable, sans
développer prématurément ces modules.

## 7. Parcours fonctionnels principaux

### 7.1 Parcours client --- Demande ponctuelle

1.  Le client ouvre son application et s'identifie.
2.  Il choisit de demander une collecte.
3.  Il indique le lieu : adresse si disponible, quartier, repère et
    éventuellement position géographique.
4.  Il renseigne la catégorie de déchets proposée parmi les catégories
    ouvertes dans sa zone.
5.  Il renseigne une quantité estimée et toute précision utile demandée
    par le formulaire.
6.  Il choisit un créneau parmi les possibilités proposées, si cette
    option est activée.
7.  Il ajoute des précisions ou photos si elles sont requises et prises
    en charge.
8.  Il vérifie le récapitulatif et soumet sa demande.
9.  Il reçoit une référence et peut consulter le statut.
10. Il reçoit les conditions ou le devis éventuel.
11. Il accepte ou refuse la proposition selon le processus retenu.
12. Il suit l'évolution de la demande et de la mission.
13. Il consulte le résultat, les informations de paiement et peut
    signaler un problème.

L'application doit expliquer clairement si le prix est immédiat,
estimatif ou soumis à validation. Ne jamais afficher un prix final
fictif.

### 7.2 Parcours client --- Demande récurrente

Le cahier initial envisage une planification simple si nécessaire au
pilote. Le système doit pouvoir représenter une demande récurrente si
elle est activée, avec : - fréquence et calendrier ; - conditions et
prix convenus ; - historique de chaque passage ; - report, suspension ou
annulation ; - suivi des paiements associés.

Les fréquences disponibles, renouvellements, préavis et règles de
facturation sont à décider avant activation. Ne pas inventer une
politique d'abonnement.

### 7.3 Parcours collecteur --- Traitement d'une mission

1.  Le collecteur se connecte à sa PWA.
2.  Il consulte les missions qui lui sont affectées.
3.  Il ouvre une mission et consulte les informations nécessaires.
4.  Il accepte ou refuse la mission selon les règles applicables ; un
    refus peut nécessiter un motif.
5.  Il consulte le lieu et les indications disponibles.
6.  Il démarre l'intervention selon le processus retenu.
7.  Il enregistre les étapes autorisées.
8.  Il indique le résultat : réalisée, partielle, échouée ou autre état
    défini par le référentiel métier.
9.  Il ajoute les preuves demandées et les observations.
10. Il renseigne la destination effective si le processus le permet.
11. Il transmet la mission pour vérification ou clôture selon ses
    droits.

La PWA ne doit exposer que les missions et données autorisées pour le
collecteur connecté.

### 7.4 Parcours exploitation --- De la demande à la mission

1.  L'agent consulte les demandes nouvelles.
2.  Il vérifie la couverture de zone, la catégorie, la quantité estimée,
    le lieu et les informations nécessaires.
3.  Il demande des précisions ou signale une incompatibilité si
    nécessaire.
4.  Il prépare ou confirme les conditions tarifaires selon les règles
    validées.
5.  Il transmet la proposition au client si une acceptation est requise.
6.  Il identifie les collecteurs éligibles.
7.  Il affecte la mission et enregistre la justification lorsque
    nécessaire.
8.  Il suit l'acceptation et l'exécution.
9.  Il traite les incidents ou réaffectations autorisées.
10. Il vérifie les preuves et la destination.
11. Il enregistre ou rapproche le paiement.
12. Il clôture la demande lorsque les conditions de clôture sont
    satisfaites.

### 7.5 Parcours --- Réception à destination

1.  Le collecteur ou l'agent identifie la destination prévue.
2.  La réception est enregistrée lorsque l'information est disponible.
3.  La quantité mesurée est enregistrée si une mesure existe.
4.  Une preuve de réception peut être jointe.
5.  Un refus, un écart ou une destination alternative est documenté.
6.  La réception conserve son propre état.

Une collecte confirmée ne signifie pas automatiquement que les déchets
ont été réceptionnés. Une réception ne prouve pas à elle seule une
valorisation ou un recyclage.

## 8. Fonctionnalités de l'application mobile client

L'application client doit offrir un parcours simple, adapté à un usage
mobile.

### 8.1 Accès et profil

-   création de compte ou activation par le processus retenu ;
-   connexion et récupération d'accès ;
-   profil et coordonnées ;
-   gestion des lieux de service ;
-   préférences de communication raisonnables ;
-   consultation des informations et conditions du service.

Le mécanisme d'inscription, la vérification du numéro et les éventuelles
règles de compte professionnel sont à confirmer selon l'environnement et
les besoins.

### 8.2 Accueil

-   accès évident à la demande de collecte ;
-   suivi de la demande en cours ;
-   historique récent ;
-   informations utiles sur les services disponibles dans la zone ;
-   alertes importantes.

### 8.3 Demande de collecte

-   choix du lieu ;
-   sélection d'une catégorie autorisée ;
-   quantité estimée et précisions ;
-   créneau, si proposé ;
-   pièces ou photos, si requises ;
-   récapitulatif ;
-   soumission et référence de suivi.

### 8.4 Suivi

-   statut compréhensible ;
-   dates et étapes utiles ;
-   informations sur la mission dans les limites de confidentialité ;
-   conditions et montant communiqué ;
-   état du paiement ;
-   indication distincte de la collecte et de la réception.

Ne promets pas une géolocalisation en temps réel si cette capacité n'est
pas effectivement développée et disponible.

### 8.5 Historique et assistance

-   liste des demandes ;
-   détail d'une demande ;
-   reçus ou justificatifs disponibles ;
-   réclamation ou signalement ;
-   consultation de la réponse et du statut de traitement.

## 9. Fonctionnalités de la PWA collecteur

### 9.1 Accès et profil

-   authentification ;
-   profil et coordonnées ;
-   statut d'activité ;
-   consultation des informations de vérification ;
-   consultation des zones, capacités et catégories autorisées.

### 9.2 Tableau de bord

-   missions à traiter ;
-   missions acceptées/en cours ;
-   missions terminées ;
-   missions nécessitant une action ;
-   notifications et alertes importantes.

### 9.3 Gestion des missions

-   liste des missions affectées ;
-   détail d'une mission ;
-   acceptation/refus selon les règles ;
-   consultation du lieu et des consignes ;
-   mise à jour des étapes autorisées ;
-   déclaration d'un empêchement ou incident ;
-   saisie du résultat ;
-   ajout de preuves ;
-   consultation de l'historique.

### 9.4 Preuves et incidents

Les preuves doivent être rattachées à une mission, datées et associées à
leur auteur ou source. Leur nature exacte doit être définie dans le
référentiel métier : photo, commentaire, confirmation ou document selon
les besoins.

Le collecteur doit pouvoir déclarer les cas pertinents : client absent,
accès impossible, déchets non conformes, quantité excessive, collecte
partielle, destination indisponible, refus de réception ou incident de
sécurité.

### 9.5 Destination

La PWA doit permettre de consulter la destination prévue et, si
autorisé, de renseigner la destination effective et les informations de
réception. Le système conserve la distinction entre collecte et
réception.

### 9.6 Limites

Ne pas développer de gestion complète de flotte, de paie des
collecteurs, de portefeuille ou de calcul de rémunération sans décision
métier et spécification dédiées.

## 10. Fonctionnalités du back office web

Le back office est l'espace de contrôle et d'exploitation. Il doit
fournir une vision opérationnelle claire, sans donner à tous les agents
des droits d'administration complets.

### 10.1 Tableau de bord général

Présenter des indicateurs fiables et contextualisés : - demandes
nouvelles, en attente et en cours ; - missions affectées, acceptées,
terminées et échouées ; - demandes nécessitant une intervention de
l'agent ; - collecteurs actifs ou indisponibles selon les informations
disponibles ; - paiements déclarés, confirmés ou en anomalie ; -
réclamations et incidents ouverts ; - activité par période et zone, si
les données existent.

Chaque indicateur doit avoir une définition stable et permettre
d'accéder aux enregistrements qui le composent lorsque cela est
pertinent.

### 10.2 Centre des demandes

-   liste filtrable et recherchable ;
-   consultation du détail et de l'historique ;
-   vérification de la zone et de la catégorie ;
-   demande de complément ;
-   qualification et mise à jour autorisée ;
-   préparation et communication des conditions ;
-   acceptation/refus client ;
-   annulation selon les règles ;
-   suivi des exceptions.

### 10.3 Centre des missions et affectations

-   liste et détail des missions ;
-   recherche de collecteurs compatibles ;
-   contrôle des catégories, zones, capacités et statuts ;
-   affectation et réaffectation avec motif si nécessaire ;
-   suivi de l'acceptation ;
-   suivi des étapes ;
-   traitement des échecs, retards et missions partielles ;
-   consultation des preuves et de la destination.

Une affectation ne doit pas être possible si les règles d'éligibilité
l'interdisent.

### 10.4 Gestion des clients

-   fiche client ;
-   coordonnées ;
-   lieux de service ;
-   demandes et historique ;
-   réclamations ;
-   statut du compte ;
-   informations professionnelles si ce segment est activé.

### 10.5 Gestion des collecteurs

-   fiche et coordonnées ;
-   statut du compte ;
-   catégories acceptées ;
-   zones et capacités ;
-   documents et vérifications nécessaires ;
-   historique des missions ;
-   incidents et résultats ;
-   activation, suspension ou désactivation selon habilitation.

La présence d'un profil ne constitue pas à elle seule une preuve de
conformité ou d'autorisation.

### 10.6 Référentiel des catégories et destinations

-   catégories de déchets admises ;
-   catégories exclues ou suspendues ;
-   destinations connues et validées ;
-   catégories acceptées par destination ;
-   statut et disponibilité connus ;
-   informations de contact et conditions utiles ;
-   historique des changements sensibles.

Ne publie pas une destination comme validée sans vérification
documentée.

### 10.7 Paiements

-   enregistrement d'un paiement ;
-   mode et référence ;
-   montant et devise ;
-   date et auteur de la déclaration ;
-   état : déclaré, à vérifier, confirmé, rejeté, contesté ou autre
    statut précisément défini ;
-   rapprochement manuel ;
-   historique et justificatifs ;
-   gestion des écarts.

Au MVP, les paiements peuvent être enregistrés manuellement, notamment
lorsque le règlement est effectué en espèces ou par Mobile Money en
dehors de la plateforme. Une déclaration de paiement n'est pas une
confirmation bancaire.

### 10.8 Support, réclamations et incidents

-   création ou réception d'un signalement ;
-   catégorie et priorité ;
-   rattachement à une demande ou mission ;
-   responsable du traitement ;
-   échanges et notes ;
-   statut et résolution ;
-   historique horodaté.

### 10.9 Rapports

-   demandes et missions par période ;
-   taux de réalisation et d'échec selon une définition documentée ;
-   délais de prise en charge ;
-   clients récurrents ;
-   coûts et revenus uniquement si les données fiables sont disponibles
    ;
-   quantités déclarées, mesurées, réceptionnées et valorisées
    séparément ;
-   réclamations et délais de traitement.

Un rapport doit préciser sa période, sa définition, sa source et ses
limites. Ne jamais assimiler automatiquement quantité collectée,
quantité réceptionnée et quantité recyclée.

### 10.10 Administration et configuration

Selon les droits : - gestion des utilisateurs internes ; - rôles et
permissions ; - paramètres opérationnels ; - zones de service ; -
catégories de déchets ; - référentiels de destinations ; - modèles de
notifications ; - journaux d'audit ; - paramètres de sécurité et de
service accessibles à l'administrateur autorisé.

## 11. Notifications

Le système doit pouvoir informer les utilisateurs des événements utiles,
selon les canaux réellement disponibles et validés : - demande
enregistrée ; - demande nécessitant une précision ; - proposition
tarifaire disponible ; - proposition acceptée ou refusée ; - mission
affectée ; - mission acceptée ou refusée ; - changement important de
statut ; - collecte réalisée, partielle ou échouée ; - réception
enregistrée ou refusée ; - paiement déclaré ou confirmé ; - réponse à
une réclamation.

Le canal (notification dans l'application, push, SMS, e-mail ou autre)
dépend des capacités et coûts disponibles. Ne pas annoncer une
notification externe si l'intégration correspondante n'existe pas.

## 12. Traçabilité et historique

Pour chaque opération importante, le système doit conserver les
informations nécessaires à sa reconstitution : - identifiant de l'objet
; - date et heure ; - auteur ou source ; - action réalisée ; - état
précédent et nouvel état, lorsque pertinent ; - motif lorsqu'une action
sensible ou exceptionnelle l'exige ; - preuve ou référence associée, si
disponible.

Une donnée déclarée doit rester identifiable comme déclarée. Une mesure
doit préciser son origine. Une vérification doit être associée à un
acteur ou processus identifiable.

## 13. Sécurité, confidentialité et qualité

Le produit doit respecter les principes suivants : - accès selon le rôle
et le périmètre ; - séparation des données entre clients et collecteurs
; - vérification des permissions côté serveur ; - journalisation des
actions administratives sensibles ; - protection des documents et pièces
jointes ; - collecte limitée aux données nécessaires ; - gestion
explicite des autorisations de localisation ; - conservation et
suppression à définir selon les obligations applicables ; - sauvegardes
et procédure de restauration testée ; - environnements de développement,
test et production séparés selon les capacités de l'architecture.

Les exigences juridiques et réglementaires applicables au Cameroun
doivent être vérifiées par les personnes compétentes. Ce cahier des
charges n'est pas un avis juridique.

## 14. Exigences d'usage et de connectivité

-   Les interfaces doivent être utilisables sur des téléphones Android
    modestes, particulièrement pour le collecteur.
-   Les formulaires doivent rester courts et compréhensibles.
-   Le lieu doit pouvoir être décrit sans adresse postale précise, avec
    quartier et repère.
-   Le français est la langue de référence du dossier ; la disponibilité
    de l'anglais au lancement reste à décider.
-   Aucun fonctionnement métier hors connexion n'est requis.
-   Les états réseau et erreurs serveur doivent être explicites.
-   Les actions ne doivent pas être considérées comme réalisées avant
    confirmation du serveur.
-   Les doubles soumissions doivent être évitées.

## 15. Données métier principales

Les objets métier à examiner et modéliser selon l'architecture existante
comprennent au minimum : - utilisateur ; - rôle et permission ; -
organisation, si nécessaire ; - client ; - collecteur ; - document de
vérification ; - lieu de service ; - zone de couverture ; - catégorie de
déchets ; - demande ; - proposition tarifaire ou conditions de service
; - mission ; - affectation ; - point de dépôt/destination ; - preuve
; - événement/historique ; - paiement ; - réclamation ; - incident ; -
notification.

Les véhicules, tournées, contrats, lots, stocks, offres commerciales,
transactions de valorisation et transformations relèvent d'une analyse
d'évolution, sauf décision spécifique.

Cette liste est fonctionnelle, pas un schéma de base de données imposé.
L'agent doit vérifier les entités déjà présentes et éviter les doublons.

## 16. Indicateurs de pilotage

Les indicateurs de base envisagés : - nombre de demandes enregistrées
; - nombre de missions prévues, réalisées, partielles et échouées ; -
taux de réalisation ; - taux d'échec ; - délai de prise en charge ; -
nombre de clients récurrents ; - coût direct par collecte lorsque les
coûts sont disponibles ; - paiements déclarés et confirmés ; - quantité
déclarée collectée ; - quantité mesurée ; - quantité réceptionnée ; -
quantité dont la valorisation est documentée ; - nombre et délai de
traitement des réclamations.

Les formules, périodes et seuils de pilotage devront être définis avant
d'utiliser ces indicateurs pour évaluer les performances.

## 17. Scénarios minimaux de recette fonctionnelle

1.  **Adresse imprécise :** un client ou un agent peut enregistrer un
    lieu avec quartier et repère sans adresse postale complète.
2.  **Catégorie exclue :** une catégorie interdite au pilote ne peut pas
    être affectée à un collecteur ordinaire.
3.  **Prestataire incompatible :** l'affectation à un collecteur non
    éligible est bloquée.
4.  **Mission refusée :** le refus est enregistré et la mission reste
    dans un état cohérent permettant le traitement par l'exploitation.
5.  **Client absent :** le résultat est enregistré comme échec avec
    motif ; la collecte n'est pas déclarée réalisée.
6.  **Collecte partielle :** la quantité ou la partie réalisée est
    distinguée du reste à traiter.
7.  **Destination indisponible :** l'incident et la décision de
    traitement sont enregistrés.
8.  **Collecte et réception :** la collecte confirmée n'entraîne pas
    automatiquement une réception confirmée.
9.  **Paiement hors plateforme :** un paiement déclaré reste non
    confirmé jusqu'au rapprochement.
10. **Confidentialité :** un collecteur ne peut consulter les missions
    privées d'un autre collecteur sans permission explicite.
11. **Action administrative :** une modification sensible est
    journalisée.
12. **Connexion interrompue :** l'interface n'affiche pas de succès non
    confirmé et prévient les doubles soumissions.
13. **Réclamation :** le client peut signaler un problème et
    l'exploitation peut le suivre jusqu'à sa résolution.
14. **Rapports :** les quantités déclarées, mesurées et réceptionnées
    sont présentées séparément.

## 18. Conditions de validation du MVP

Le MVP est fonctionnellement recevable lorsque : - les trois espaces
prévus sont intégrés et utilisables ; - les parcours principaux sont
réalisables de bout en bout ; - les règles d'éligibilité et permissions
sont appliquées côté serveur ; - les statuts sont cohérents et les
transitions contrôlées ; - les preuves et historiques sont consultables
selon les droits ; - les paiements conservent leur état réel de
vérification ; - les incidents et réclamations peuvent être traités ; -
les rapports n'affichent pas de conclusions non étayées ; - les
scénarios de recette sont exécutés et réussis ; - les anomalies
bloquantes sont corrigées ; - l'installation, la configuration et
l'exploitation sont documentées.

Aucun seuil chiffré de performance, de disponibilité ou de rentabilité
n'est imposé ici : il doit être défini selon le pilote, les moyens et
les engagements retenus.

## 19. Décisions restant à arbitrer

L'agent doit tenir un registre de décisions et ne pas inventer de
réponse aux sujets suivants :

  -----------------------------------------------------------------------
  Sujet                               État
  ----------------------------------- -----------------------------------
  Porteur juridique et financier      À renseigner

  Nom de la plateforme                À définir

  Limites exactes de la zone pilote   Yaoundé / Biyem-Assi envisagé, à
                                      confirmer

  Segments clients activés au         Plusieurs catégories envisagées,
  lancement                           priorité à préciser

  Catégories exactes de déchets       À valider selon opérateurs,
  admises                             destinations et exigences

  Liste des collecteurs et points de  Contacts mentionnés, inventaire et
  dépôt                               validation nécessaires

  Responsabilité contractuelle de     À formaliser
  chaque partie                       

  Service ponctuel, programmé ou      À arbitrer
  récurrent                           

  Règles de tarification              À définir

  Personne qui fixe et encaisse le    À définir
  prix                                

  Modes de paiement retenus           Enregistrement manuel envisagé ;
                                      espèces/Mobile Money à confirmer

  Preuves obligatoires par étape      À définir

  Gestion des annulations,            À définir
  remboursements et litiges           

  Langues disponibles au lancement    Français/anglais à arbitrer

  Fournisseur et canal des            À définir selon coûts et
  notifications                       faisabilité

  Cartographie et navigation          Besoin et fournisseur à préciser

  Budget et calendrier                Non renseignés

  Seuils de performance du pilote     À définir avant évaluation

  Application client : publication et Support mobile confirmé ; modalités
  plateformes cibles                  techniques à déterminer après audit
  -----------------------------------------------------------------------

## 20. Limites de ce document

Ce cahier des charges fournit une base fonctionnelle structurée, mais ne
remplace pas : - le référentiel détaillé des règles métier et
transitions ; - les spécifications détaillées de chaque écran ; -
l'audit du dépôt logiciel existant ; - la conception technique adaptée à
l'architecture réelle ; - les validations terrain, contractuelles et
réglementaires.

L'agent doit produire ces éléments dans le cadre des documents 02 à 05
et des fiches de préparation de fonctionnalités imposées par le document
00.
