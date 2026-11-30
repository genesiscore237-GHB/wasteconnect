# 02 --- Référentiel métier et règles de gestion

## Plateforme de gestion, de collecte et de valorisation des déchets

**Version :** 1.0 --- Référentiel de conception métier\
**Statut :** Document directeur métier à appliquer avec les documents 00
et 01\
**Principe :** les règles marquées « à décider » ne doivent pas être
inventées par l'agent.

------------------------------------------------------------------------

## 1. Objet et portée

Ce document décrit les acteurs, objets métier, processus, règles de
gestion, statuts, transitions, contrôles et cas d'exception nécessaires
au fonctionnement cohérent de la plateforme.

Il complète le cahier des charges fonctionnel. Il ne fixe pas le schéma
technique de la base de données : l'agent doit traduire ces concepts
dans les modèles et conventions de l'application existante, après audit.

Les décisions opérationnelles, contractuelles et réglementaires non
confirmées restent explicitement ouvertes.

## 2. Principes métier structurants

1.  Une demande client, une mission de collecte, une réception à
    destination et un paiement sont des objets/processus distincts.
2.  La création d'une demande ne signifie pas qu'elle est acceptée,
    tarifée, affectée ou réalisée.
3.  Une mission affectée n'est pas nécessairement acceptée par le
    collecteur.
4.  Une collecte déclarée réalisée n'est pas automatiquement une
    réception confirmée.
5.  Une réception confirmée ne prouve pas automatiquement une opération
    de tri, de recyclage ou de valorisation.
6.  Une somme déclarée payée n'est pas automatiquement un paiement
    confirmé ou rapproché.
7.  Une quantité déclarée, estimée, mesurée, réceptionnée et valorisée
    doit rester distincte.
8.  Toute exception importante doit être enregistrée avec son contexte
    et son auteur.
9.  Les catégories, zones, capacités et destinations doivent être
    contrôlées avant de permettre une opération.
10. Les statuts doivent être cohérents entre les trois espaces et ne
    peuvent être changés arbitrairement par un utilisateur.

## 3. Acteurs, responsabilités et limites

  --------------------------------------------------------------------------
  Acteur                     Responsabilités         Limites de principe
                             principales             
  -------------------------- ----------------------- -----------------------
  Client/producteur          Décrire son besoin,     Ne confirme pas à la
                             fournir le lieu et les  place du collecteur ou
                             informations,           de la destination une
                             accepter/refuser les    opération qu'il n'a pas
                             conditions, suivre la   vérifiée
                             demande, signaler un    
                             problème                

  Collecteur/précollecteur   Consulter les missions  Ne modifie pas le prix
                             autorisées,             convenu ni les
                             accepter/refuser,       référentiels sans
                             exécuter, déclarer le   habilitation
                             résultat, fournir les   
                             preuves demandées       

  Agent d'exploitation       Qualifier les demandes, N'accède qu'aux
                             préparer les            fonctions et données
                             conditions, affecter et accordées par son rôle
                             suivre les missions,    
                             traiter les exceptions  

  Administrateur             Administrer les         Les actions sensibles
                             comptes, rôles,         restent journalisées ;
                             paramètres et           l'administration ne
                             référentiels selon ses  doit pas contourner les
                             habilitations           règles métier

  Gestionnaire de            Confirmer une réception Son portail autonome
  destination                si un accès ou un       n'est pas confirmé dans
                             processus est mis en    le MVP
                             place                   

  Transporteur/partenaire    Exécuter les            Rôle et accès à définir
                             prestations             selon le modèle
                             contractualisées        opérationnel réel
  --------------------------------------------------------------------------

Un utilisateur peut posséder plusieurs rôles, mais chaque action doit
être autorisée dans son contexte. L'agent doit vérifier si le projet
existant dispose déjà d'un système d'organisation, d'appartenance et de
permissions.

## 4. Concepts et objets métier

### 4.1 Compte et profil

Représente l'identité d'accès d'un utilisateur. Le profil métier
(client, collecteur, agent, administrateur) ne doit pas être confondu
avec les identifiants d'authentification.

Règles : - un compte doit avoir un statut d'accès explicite ; - les
données privées ne sont accessibles qu'aux rôles autorisés ; - la
désactivation d'un compte ne doit pas effacer l'historique métier ; -
les changements de rôle ou d'habilitation sont journalisés.

### 4.2 Client / producteur

Personne ou organisation à l'origine des déchets. Le type précis de
client (ménage, particulier, commerce, entreprise, immeuble,
institution) doit être configurable ou modélisé selon les capacités
existantes et le périmètre réellement activé.

Un client peut avoir plusieurs lieux de service. Les demandes doivent
conserver un instantané des informations opérationnelles utiles au
moment de leur création afin qu'une modification ultérieure du profil ne
réécrive pas l'historique.

### 4.3 Lieu de service

Lieu où les déchets doivent être enlevés. Peut comprendre : -
libellé/adresse libre ; - ville, quartier ou zone ; - repère ou
indication d'accès ; - coordonnées géographiques si disponibles et
autorisées ; - instructions d'accès ; - contact sur place si nécessaire.

Une adresse postale complète ne doit pas être obligatoire si le contexte
local ne le permet pas. Le minimum de précision nécessaire doit être
défini pour chaque zone et prestation.

### 4.4 Zone de service

Délimitation opérationnelle dans laquelle un service peut être demandé
ou exécuté. La représentation cartographique et la méthode de découpage
sont à choisir après analyse de l'environnement technique.

Une demande hors zone doit être signalée clairement et ne doit pas être
acceptée automatiquement.

### 4.5 Catégorie de déchets

Référentiel des catégories prises en charge. Chaque catégorie doit avoir
au minimum : - un nom et une description compréhensibles ; - un statut
actif/inactif ; - des consignes de déclaration ; - des restrictions ou
conditions de prise en charge ; - les capacités ou destinations
compatibles, lorsque ces informations sont validées.

Ne pas créer une nomenclature exhaustive de déchets dangereux ou
spécialisés sans expertise et validation appropriées.

### 4.6 Demande de collecte

Expression du besoin du client. Elle porte notamment : - le client ; -
le lieu de service ; - la ou les catégories déclarées ; - la quantité
déclarée ou estimée ; - les précisions et preuves fournies ; - le
créneau souhaité, si activé ; - les conditions tarifaires/proposition
éventuelles ; - le statut et l'historique.

La demande reste distincte de la mission opérationnelle.

### 4.7 Proposition tarifaire / conditions

Représente les conditions communiquées au client avant engagement
lorsque le processus le prévoit. Doit distinguer clairement : - montant
proposé ; - devise ; - éléments inclus/exclus ; - durée de validité si
définie ; - conditions particulières ; - statut de réponse du client.

Le mode de calcul, la personne qui fixe le prix, les taxes éventuelles,
les frais, la durée de validité et la politique de révision restent à
décider.

### 4.8 Mission

Intervention confiée à un collecteur ou prestataire pour exécuter tout
ou partie d'une demande. Une demande peut nécessiter une ou plusieurs
missions si le modèle opérationnel le justifie ; cette possibilité doit
être validée avant de construire un workflow multi-missions complexe.

La mission comprend l'affectation, l'acceptation/refus, le déroulement,
le résultat, les preuves et les incidents.

### 4.9 Affectation

Lien entre une mission et un collecteur. Elle doit conserver l'auteur,
la date, le statut et, si nécessaire, le motif d'affectation ou de
réaffectation.

### 4.10 Destination / point de dépôt

Lieu susceptible de recevoir certaines catégories de déchets sous des
conditions données. Les informations de validation, catégories
acceptées, disponibilité connue et conditions doivent être conservées
lorsque disponibles.

Une destination ne doit pas être considérée comme autorisée ou
opérationnelle sur la seule base de son existence dans le référentiel.

### 4.11 Preuve

Élément associé à une étape : photo, commentaire, confirmation, document
ou autre élément défini. La preuve doit être liée à son contexte, à son
auteur/source et à sa date. Les preuves doivent être protégées et
accessibles selon les droits.

### 4.12 Réception

Événement distinct de la collecte, constatant la prise en charge à une
destination. Peut comprendre quantité mesurée, résultat, refus,
observations et preuve. L'acteur autorisé à confirmer la réception est à
décider.

### 4.13 Paiement

Enregistrement d'un règlement ou d'une déclaration de règlement. Doit
distinguer le montant attendu, déclaré, confirmé, rejeté ou contesté. Un
paiement externe (espèces ou Mobile Money hors plateforme) peut être
saisi et rapproché manuellement au MVP.

### 4.14 Réclamation et incident

Signalement nécessitant un traitement. Il doit être catégorisé, rattaché
si possible à une demande ou mission, assigné, suivi et clôturé avec un
résultat documenté.

### 4.15 Événement d'historique

Trace chronologique d'une action métier importante : auteur/source,
date, action, objet, état précédent/nouveau et motif/preuve si
applicable. L'historique ne doit pas être modifiable par les
utilisateurs ordinaires.

## 5. Cycle de vie de la demande

Les statuts ci-dessous constituent une proposition de vocabulaire
fonctionnel à adapter au workflow existant. L'agent ne doit pas créer
des statuts supplémentaires sans nécessité.

  -----------------------------------------------------------------------
  Statut fonctionnel                  Signification
  ----------------------------------- -----------------------------------
  Brouillon                           Demande en cours de saisie, non
                                      transmise

  Soumise                             Demande transmise à la plateforme

  À qualifier                         Informations ou vérifications
                                      nécessaires

  En attente d'informations           Un complément est demandé au client

  Non éligible                        Demande impossible dans les
                                      conditions actuelles, motif requis

  En attente de proposition           Conditions/prix en préparation

  Proposition envoyée                 Conditions communiquées au client

  Acceptée                            Client ayant accepté les conditions
                                      lorsque cette étape s'applique

  Refusée                             Client ayant refusé la proposition

  À planifier/affecter                Demande prête à être organisée

  En cours                            Une opération associée est engagée

  Partiellement réalisée              Une partie du besoin est réalisée

  Réalisée                            Prestation de collecte achevée
                                      selon les critères retenus

  Annulée                             Demande annulée selon les règles
                                      applicables

  Clôturée                            Dossier terminé après contrôles
                                      requis
  -----------------------------------------------------------------------

### Règles

-   Une demande soumise doit recevoir un identifiant de suivi.
-   Les transitions doivent être contrôlées côté serveur.
-   Une demande non éligible doit comporter un motif.
-   Une demande en attente d'informations doit indiquer ce qui manque.
-   Une proposition refusée ne doit pas être transformée en acceptée
    sans nouvelle action explicite.
-   Une demande annulée conserve son historique.
-   La clôture dépend des critères validés : ne pas imposer
    automatiquement le paiement ou la réception comme condition
    universelle tant que le processus n'est pas arbitré.

## 6. Cycle de vie d'une mission

Vocabulaire fonctionnel proposé :

  Statut                   Signification
  ------------------------ -----------------------------------------------------
  À affecter               Mission créée mais sans collecteur affecté
  Affectée                 Un collecteur est désigné
  En attente de réponse    Le collecteur doit accepter ou refuser
  Refusée                  Le collecteur refuse, avec motif si requis
  Acceptée                 Le collecteur accepte
  En route                 Étape utilisée seulement si le processus est activé
  Sur place                Arrivée déclarée, si cette étape est retenue
  En cours de collecte     Intervention commencée
  Partiellement réalisée   Une partie seulement est collectée
  Collectée                Collecte déclarée achevée
  Échec                    Intervention non réalisée, motif requis
  À vérifier               Résultat ou preuves nécessitant validation
  Validée                  Résultat vérifié par un rôle autorisé
  Annulée                  Mission annulée selon les règles

Les statuts `En route` et `Sur place` sont facultatifs et ne doivent
être ajoutés que s'ils apportent une valeur opérationnelle réelle.

### Règles d'affectation

Un collecteur est affectable uniquement si les contrôles applicables
sont satisfaits : - compte actif et habilité ; - catégorie de déchets
compatible ; - zone compatible ; - capacité suffisante selon les
informations disponibles ; - disponibilité ou charge acceptable selon le
dispositif retenu ; - documents ou vérifications exigés valides, si ces
exigences sont définies.

L'agent doit bloquer une affectation incompatible. Un administrateur ne
doit pas pouvoir contourner silencieusement un blocage ; toute
dérogation exceptionnelle doit être autorisée, motivée et auditée, si le
métier valide ce mécanisme.

### Refus et réaffectation

-   Le refus est historisé.
-   Le motif est obligatoire si le refus est lié à une incompatibilité,
    une indisponibilité ou un problème opérationnel.
-   La mission retourne dans un état permettant une nouvelle
    affectation.
-   La réaffectation conserve les affectations précédentes.
-   Le client reçoit une information uniquement si le changement affecte
    son engagement ou son créneau.

## 7. Cycle de vie de la collecte et de la réception

La collecte et la réception sont deux événements distincts.

### Résultat de collecte

Valeurs fonctionnelles minimales : - réalisée ; - partielle ; - échouée
; - à vérifier.

Le motif et les quantités doivent être saisis selon le cas. Une collecte
partielle ne doit pas être présentée comme une réalisation complète.

### Réception à destination

Valeurs fonctionnelles minimales : - en attente ; - reçue ; - reçue avec
réserve/écart ; - refusée ; - non renseignée.

La liste définitive et l'acteur qui confirme sont à valider.

### Quantités

Conserver séparément : - quantité déclarée par le client ; - quantité
estimée lors de la qualification ; - quantité collectée/mesurée ; -
quantité réceptionnée/mesurée à destination ; - quantité valorisée,
uniquement si une preuve de valorisation existe.

Chaque quantité doit être associée à une unité. Les conversions ne
doivent pas être inventées. Si les unités ou méthodes de mesure
diffèrent, conserver l'unité d'origine et la méthode.

## 8. Catégories, conformité et éligibilité

Avant d'accepter une demande ou d'affecter une mission, vérifier : 1.
catégorie activée pour la zone ; 2. catégorie autorisée dans le
périmètre du pilote ; 3. collecteur compatible ; 4. destination
compatible et suffisamment vérifiée ; 5. capacité et conditions
opérationnelles ; 6. exigences particulières éventuelles.

Si le client déclare un déchet qui semble dangereux ou non conforme : -
ne pas le reclasser automatiquement comme ordinaire ; - suspendre le
traitement automatique ; - demander une vérification ou appliquer une
procédure de refus/escalade définie ; - conserver le signalement et son
auteur ; - ne pas affecter à un collecteur non habilité.

Les règles de classification et de conformité doivent être validées par
des personnes compétentes. Le logiciel ne constitue pas une expertise
réglementaire.

## 9. Tarification et conditions commerciales

Le système doit pouvoir enregistrer une proposition tarifaire, son
détail et la réponse du client, mais les règles commerciales ne sont pas
encore entièrement définies.

Décisions à prendre avant automatisation : - tarification forfaitaire,
au volume, au poids, à la distance ou combinée ; - prix par catégorie et
zone ; - minimum de facturation ; - supplément éventuel ; - qui établit
et valide le prix ; - qui encaisse ; - taxes et documents commerciaux
requis ; - durée de validité ; - modification après mesure réelle ; -
annulation, remboursement et litige.

Tant que ces règles ne sont pas validées : - permettre une saisie
contrôlée du montant proposé ; - distinguer montant estimé et montant
confirmé ; - enregistrer l'auteur et la date ; - ne pas inventer de
moteur de calcul automatique.

## 10. Paiements et rapprochement

Statuts fonctionnels proposés : - attendu ; - déclaré ; - à vérifier ; -
confirmé ; - rejeté ; - contesté ; - annulé/remboursé, si ces opérations
sont retenues.

Règles : - une déclaration de paiement ne vaut pas confirmation ; - un
paiement doit être associé à la bonne demande/facture/mission selon le
modèle validé ; - le montant, la devise, le mode, la date, la référence
et l'auteur doivent être traçables ; - le rapprochement manuel doit
conserver l'identité du vérificateur et la date ; - un paiement rejeté
ou contesté doit avoir un motif ; - les corrections financières doivent
être historisées et ne pas effacer l'écriture initiale.

Les remboursements, paiements partiels, avances, commissions et
rémunérations de collecteurs sont à spécifier avant leur implémentation.

## 11. Réclamations et incidents

Catégories initiales à prendre en charge : - adresse ou accès impossible
; - client absent ; - collecteur indisponible ; - déchets non conformes
; - quantité supérieure à la déclaration ou capacité ; - collecte
partielle ; - point de dépôt indisponible/saturé ; - refus de réception
; - prix ou conditions contestés ; - paiement contesté/échoué ; -
dommage ou incident de sécurité ; - autre incident avec description.

Cycle proposé : 1. signalé ; 2. à qualifier ; 3. assigné ; 4. en
traitement ; 5. en attente d'informations ; 6. résolu ; 7. clôturé ; 8.
réouvert si une nouvelle information justifie une reprise.

Chaque incident doit avoir un responsable de traitement, une priorité si
nécessaire, un historique et un résultat. Les délais de traitement/SLA
sont à décider.

## 12. Annulations et modifications

Les règles suivantes doivent être précisées par le métier : - qui peut
annuler une demande et jusqu'à quelle étape ; - qui peut annuler une
mission ; - conséquences d'une annulation après acceptation ; - frais
éventuels ; - traitement d'une mission déjà commencée ; - report d'un
créneau ; - modification de quantité ou de catégorie ; - nouvelle
validation du prix si les conditions changent.

Principe de sécurité : une modification substantielle après acceptation
(lieu, catégorie, quantité importante, créneau ou prix) doit déclencher
une nouvelle vérification et, si nécessaire, une nouvelle acceptation.
L'agent ne doit pas modifier silencieusement les conditions convenues.

## 13. Notifications et communication

Une notification doit être déclenchée par un événement métier réel, et
non par un simple affichage d'écran.

Chaque notification doit préciser : - destinataire ; - événement
déclencheur ; - canal disponible ; - contenu compréhensible ; - date
d'émission ; - état d'envoi si le canal le permet.

Événements importants : demande soumise, complément requis, proposition
envoyée, réponse client, affectation, acceptation/refus collecteur,
changement majeur de statut, résultat de collecte, réception, paiement
confirmé/rejeté, réponse à réclamation.

Ne pas garantir la livraison d'un SMS, e-mail ou push sans retour fiable
du fournisseur.

## 14. Droits fonctionnels par rôle

Matrice indicative à adapter au système de permissions existant :

  ------------------------------------------------------------------------------------
  Action                         Client     Collecteur          Agent   Administrateur
                                                         exploitation 
  ------------------- ----------------- -------------- -------------- ----------------
  Gérer son profil                  Oui            Oui    Selon droit              Oui

  Créer une demande                 Oui            Non         Saisie      Selon droit
                                                          assistée si 
                                                            autorisée 

  Voir ses demandes                 Oui            Non          Selon              Oui
                                                            périmètre 

  Voir ses missions                 Non            Oui          Selon              Oui
  affectées                                                 périmètre 

  Accepter/refuser                  Non            Oui      Non, sauf      Selon droit
  une mission                                               procédure 
                                                              définie 

  Déclarer résultat                 Non            Oui     Correction      Selon droit
  collecte                                                  contrôlée 

  Confirmer réception               Non      À décider          Selon            Selon
                                                         habilitation     habilitation

  Affecter une                      Non            Non            Oui              Oui
  mission                                                             

  Modifier                          Non            Non      Non, sauf              Oui
  référentiels                                             délégation 

  Rapprocher paiement               Non            Non    Selon droit              Oui

  Traiter réclamation                La       Signaler            Oui              Oui
                        créer/consulter                               
                              la sienne                               

  Gérer                             Non            Non            Non   Administrateur
  rôles/permissions                                                           habilité
  ------------------------------------------------------------------------------------

Cette matrice n'est pas un substitut aux contrôles d'accès serveur. Les
portées (ses propres données, ses missions, sa zone, son organisation)
doivent être appliquées systématiquement.

## 15. Journalisation et auditabilité

Journaliser au minimum : - création et modification d'une demande après
soumission ; - changement de statut ; - proposition tarifaire et réponse
; - affectation, refus et réaffectation ; - déclaration et validation de
collecte ; - réception, réserve ou refus ; - paiement et rapprochement
; - annulation et remboursement si activés ; - changement de rôle,
permission, statut de compte ; - modification d'une catégorie, zone ou
destination ; - intervention administrative exceptionnelle.

L'historique doit permettre de reconstituer qui a fait quoi, quand et
sur quel objet. La durée de conservation est à déterminer selon les
obligations applicables.

## 16. Cas limites à traiter

  -----------------------------------------------------------------------
  Situation                           Comportement attendu
  ----------------------------------- -----------------------------------
  Adresse imprécise                   Autoriser les repères nécessaires ;
                                      demander un complément si le lieu
                                      reste inexploitable

  Demande hors zone                   Bloquer l'acceptation automatique
                                      et expliquer l'indisponibilité

  Catégorie non acceptée              Refuser ou mettre en vérification
                                      selon la procédure définie

  Collecteur indisponible             Ne pas affecter ; laisser
                                      l'exploitation rechercher une
                                      solution

  Mission refusée                     Historiser et permettre
                                      réaffectation autorisée

  Client absent                       Enregistrer échec et motif ; ne pas
                                      déclarer collecte réalisée

  Quantité excessive                  Suspendre ou adapter selon règle et
                                      nouvelle acceptation si conditions
                                      changent

  Collecte partielle                  Enregistrer la partie réalisée et
                                      le reliquat/traitement à décider

  Destination saturée                 Enregistrer l'incident ; ne pas
                                      inventer une destination
                                      alternative

  Refus de réception                  Conserver le motif et ouvrir le
                                      traitement d'exception

  Paiement non rapproché              Le garder non confirmé

  Double clic/soumission              Empêcher la création de doublons

  Perte de connexion                  Ne pas afficher de succès sans
                                      confirmation serveur

  Compte suspendu                     Refuser les opérations interdites
                                      tout en préservant l'historique

  Preuve illisible/manquante          Marquer la vérification nécessaire
                                      plutôt que valider automatiquement
  -----------------------------------------------------------------------

## 17. Décisions métier à maintenir dans un registre

L'agent doit tenir un tableau vivant avec : identifiant, question,
options, recommandation, décideur, date, statut, impact sur le produit
et documents à mettre à jour.

Sujets à arbitrer : 1. porteur juridique et responsabilités ; 2.
catégories exactes de déchets du pilote ; 3. limites géographiques et
couverture ; 4. liste validée des collecteurs et destinations ; 5.
modèle de tarification et d'encaissement ; 6. paiement et justificatifs
acceptés ; 7. service ponctuel/programmé/récurrent ; 8. nombre de
missions possibles par demande ; 9. règles de capacité et de mesure ;
10. preuves obligatoires par étape ; 11. rôle autorisé à confirmer la
réception ; 12. annulation, report, remboursement et litige ; 13.
langues et canaux de notification ; 14. délais de traitement et
indicateurs cibles ; 15. responsabilités de transport et de destination.

## 18. Règle d'application

Si une règle de ce document contredit une décision ultérieure validée,
l'agent doit mettre à jour le registre de décisions et les documents
concernés avant d'implémenter le changement.

Aucune règle incertaine ne doit être transformée silencieusement en
automatisme logiciel.
