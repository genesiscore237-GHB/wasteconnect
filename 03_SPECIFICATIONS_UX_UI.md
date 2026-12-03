# 03 --- Spécifications UX/UI et interfaces

## Application mobile client · PWA collecteur · Back office web

**Version :** 1.0 --- Spécifications d'expérience et de comportement\
**Statut :** Référence de conception des interfaces\
**Dépendances :** Documents 00, 01 et 02

------------------------------------------------------------------------

## 1. Objectif

Définir les espaces, la navigation, les écrans, les composants, les
interactions et les états nécessaires aux trois interfaces de la
plateforme.

Ce document décrit le comportement attendu sans imposer de framework,
bibliothèque UI ou architecture front-end. L'agent doit d'abord analyser
le design system, les composants et les conventions déjà présents dans
le dépôt, puis les réutiliser ou les compléter.

## 2. Principes UX communs

Toutes les interfaces doivent respecter les principes suivants : -
simplicité avant accumulation de fonctionnalités ; - priorité aux tâches
les plus fréquentes ; - langage clair et cohérent avec le vocabulaire
métier ; - hiérarchie visuelle évidente ; - formulaires courts,
progressifs et contextualisés ; - actions principales visibles et
secondaires discrètes ; - statuts lisibles, accompagnés d'un libellé et
non uniquement d'une couleur ; - retour immédiat sur les actions, sans
annoncer un succès avant confirmation serveur ; - états vides utiles,
avec une explication et une action pertinente ; - erreurs
compréhensibles et récupérables ; - accessibilité des textes,
contrastes, tailles de cible et navigation ; - cohérence des composants
et des libellés entre les espaces.

Éviter les tableaux trop denses sur mobile, les modales imbriquées, les
menus surchargés, les formulaires interminables et les informations sans
utilité pour le rôle concerné.

## 3. Système visuel et design system

Avant de créer ou modifier le style : 1. inspecter les styles, thèmes,
composants et maquettes déjà présents ; 2. identifier les couleurs,
typographies, espacements, rayons, ombres, icônes et états existants ;
3. réutiliser le système s'il est cohérent ; 4. documenter les lacunes
et proposer une extension minimale ; 5. éviter de créer un second design
system concurrent.

Le système doit définir : - couleurs sémantiques : primaire, secondaire,
fond, surface, texte, bordure, succès, avertissement, erreur,
information ; - typographie et échelle de tailles ; - espacements et
grille ; - boutons et variantes ; - champs et validations ; - cartes et
listes ; - badges de statut ; - tableaux et filtres pour le back office
; - dialogues de confirmation ; - notifications/toasts ; - menus,
navigation et pagination ; - états chargement, vide, erreur et
désactivé.

La couleur ne doit jamais être le seul moyen d'identifier un statut. Les
animations doivent être légères, utiles et non bloquantes.

## 4. Application mobile client

### 4.1 Objectif de l'espace

Permettre à un client de demander une collecte, fournir les informations
nécessaires, comprendre les conditions, suivre le traitement et
contacter le support.

L'application doit être conçue d'abord pour un usage mobile. La
publication native, les plateformes cibles et la technologie exacte sont
à déterminer après audit technique.

### 4.2 Navigation principale

Navigation recommandée, à adapter au design existant : - **Accueil** -
**Mes demandes** - **Aide** - **Profil**

> **Note S0.4 — 02/12/2026** : le prototype `/app` de la planche 1 utilise
> 5 onglets (Accueil, Explorer, Activités, Messages, Profil). Il s'agit d'un
> **prototype marketplace** documenté par
> `docs/modules/app-mobile/00_D0_CADRAGE.md`, pas de la version de production
> du flux client décrit ici. Le flux client CDC reste la cible des 4 onglets
> ci-dessus.

L'action « Demander une collecte » doit être très visible depuis
l'accueil et accessible sans parcourir plusieurs menus.

### 4.3 Écran : connexion / création de compte

Éléments : - identité visuelle et nom du service (nom à définir) ; -
champ d'identifiant retenu ; - champ mot de passe ou mécanisme d'accès
choisi ; - action de connexion ; - accès à la création de compte si
activée ; - récupération d'accès ; - messages de validation et d'erreur.

Comportements : - validation claire des champs ; - affichage/masquage du
mot de passe si applicable ; - prévention des soumissions répétées ; -
état de chargement ; - erreur d'identification générique ne révélant pas
d'informations sensibles ; - parcours de vérification de compte selon la
méthode effectivement implémentée.

Ne pas inventer un OTP SMS ou un fournisseur d'authentification s'il
n'est pas disponible.

### 4.4 Écran : accueil client

Contenu prioritaire : - salutation sobre ; - bouton principal « Demander
une collecte » ; - carte de la demande en cours, si elle existe ; -
résumé du dernier statut ; - accès rapide à l'historique ; -
informations de service utiles à la zone ; - alertes importantes.

État sans demande : - message expliquant qu'aucune demande n'est en
cours ; - action pour créer une demande.

Ne pas remplir l'accueil de statistiques sans utilité pour un client.

> **Note S0.4 — 02/12/2026** : le prototype `/app` est un prototype
> marketplace et ne couvre pas encore la carte « demande en cours », le dernier
> statut ni l'historique décrits ici. Ces éléments restent requis pour
> l'application client CDC et devront être implémentés dans un module dédié.

### 4.5 Parcours : nouvelle demande

Préférer un formulaire progressif, en étapes courtes, avec progression
visible.

**Étape 1 --- Lieu** - choisir un lieu enregistré ou saisir un nouveau
lieu ; - quartier/zone ; - adresse ou description ; - repère visible ; -
indications d'accès ; - position géographique facultative si autorisée
et disponible ; - contact sur place si nécessaire.

Contrôles : le lieu doit être suffisamment compréhensible pour
l'exploitation. Une adresse postale complète ne doit pas être imposée
lorsque le contexte ne le permet pas.

**Étape 2 --- Déchets** - choix parmi les catégories réellement activées
; - description complémentaire si nécessaire ; - quantité estimée et
unité adaptée ; - précision sur le conditionnement ou la présentation si
le métier le demande ; - photo facultative ou requise uniquement si la
règle correspondante est validée.

Ne pas proposer de catégorie exclue. Ne pas déduire automatiquement
qu'un déchet est non dangereux sur la seule base d'une photo ou d'une
description.

**Étape 3 --- Date et disponibilité** - créneau souhaité si cette
fonctionnalité est activée ; - instructions ou contraintes d'accès ; -
indication claire si le créneau est une préférence et non une
confirmation.

**Étape 4 --- Vérification** - récapitulatif du lieu ; - catégories et
quantités déclarées ; - créneau souhaité ; - pièces jointes ; -
informations complémentaires ; - avertissement sur les éléments
estimatifs, si nécessaire.

**Étape 5 --- Soumission** - action de confirmation ; - état de
traitement ; - référence de demande après confirmation serveur ; -
explication de la prochaine étape.

Ne jamais afficher « demande envoyée » si le serveur n'a pas confirmé la
création.

### 4.6 Écran : détail et suivi d'une demande

Afficher : - référence ; - date de création ; - lieu ; - catégories et
quantités déclarées ; - statut actuel avec explication ; - historique
chronologique simplifié ; - proposition tarifaire et réponse, si
applicable ; - mission associée, dans les limites de confidentialité ; -
collecte et réception comme événements distincts ; - paiement et état de
vérification ; - accès à l'assistance.

Les informations internes, coordonnées personnelles du collecteur ou
commentaires d'exploitation ne doivent pas être exposés par défaut.

### 4.7 Écran : proposition tarifaire

Afficher distinctement : - montant proposé et devise ; - éléments
inclus/exclus ; - conditions particulières ; - validité si définie ; -
action accepter ; - action refuser ; - demande de précision si prévue.

Une estimation ne doit pas être présentée comme un montant définitif. Si
le montant dépend d'une mesure réelle, cette condition doit être
visible.

### 4.8 Écran : mes demandes

Liste chronologique avec : - référence ; - date ; - résumé du besoin ; -
lieu ; - statut ; - accès au détail.

Prévoir filtres simples si le volume le justifie : en cours, terminées,
annulées. Afficher un état vide et une action de création.

### 4.9 Écran : aide et réclamation

Permettre : - de choisir une demande concernée ; - de sélectionner un
motif ; - de décrire le problème ; - d'ajouter une preuve si nécessaire
; - de soumettre ; - de consulter le statut et la réponse.

Ne pas promettre un délai de résolution qui n'a pas été validé.

### 4.10 Écran : profil et lieux

Fonctions : - consulter/modifier les coordonnées autorisées ; - gérer
les lieux de service ; - consulter les préférences ; - accéder aux
informations légales et de confidentialité ; - se déconnecter ; -
demander une assistance sur le compte.

La suppression de compte et les durées de conservation doivent suivre
les règles juridiques et techniques validées.

## 5. PWA collecteur

### 5.1 Objectif

Permettre au collecteur de consulter et traiter ses missions sur
téléphone, avec une interface rapide, lisible et adaptée au terrain.

La PWA doit être installable si l'environnement technique le permet.
**Installable ne signifie pas utilisable hors connexion.** Le mode hors
ligne métier est exclu.

### 5.2 Navigation principale

Navigation recommandée : - **Missions** - **Historique** - **Profil**

Le tableau de bord peut être l'écran d'entrée de l'onglet Missions.

### 5.3 Écran : connexion

-   identifiant et mécanisme d'accès existant ;
-   récupération d'accès selon le dispositif ;
-   erreurs compréhensibles ;
-   chargement et confirmation ;
-   accès limité aux comptes collecteurs autorisés.

### 5.4 Écran : tableau de bord collecteur

Présenter des blocs synthétiques : - missions à accepter ; - missions
acceptées/en cours ; - missions nécessitant une action ; - missions
terminées récemment ; - alertes et informations opérationnelles.

Les compteurs doivent correspondre aux missions réellement accessibles à
l'utilisateur.

### 5.5 Écran : liste des missions

Chaque carte/liste doit présenter : - référence ; - statut ; -
zone/quartier ; - date ou créneau ; - catégorie et quantité estimée ; -
signalement d'une contrainte importante.

Filtres limités aux besoins réels : à traiter, en cours, terminées.
Recherche par référence si utile.

### 5.6 Écran : détail d'une mission

Sections : 1. référence et statut ; 2. lieu, quartier et repères ; 3.
consignes d'accès ; 4. catégorie et quantité déclarée/estimée ; 5.
créneau et contact autorisé ; 6. destination prévue, si connue et
validée ; 7. actions permises selon le statut ; 8. historique et preuves
pertinentes.

L'adresse et les coordonnées ne doivent être visibles que pour les
missions affectées au collecteur et dans la mesure nécessaire.

### 5.7 Actions d'acceptation/refus

-   accepter la mission ;
-   refuser avec motif lorsque requis ;
-   confirmation avant action irréversible ou engageante ;
-   état de chargement ;
-   résultat confirmé par le serveur ;
-   si la mission a été prise par un autre processus entre-temps,
    afficher l'état réel et rafraîchir la liste.

### 5.8 Déroulement d'intervention

Afficher uniquement les étapes réellement utilisées par le workflow : -
démarrer l'intervention ; - déclarer arrivée, si cette étape est retenue
; - signaler un incident ; - déclarer une collecte partielle ou complète
; - ajouter observations et preuves ; - transmettre le résultat.

Chaque action doit expliquer ce qu'elle change. Ne pas permettre de
sauter une étape obligatoire ou de revenir en arrière sans procédure
autorisée.

### 5.9 Écran : résultat de collecte

Champs conditionnels selon le résultat : - résultat : réalisée,
partielle, échouée ou à vérifier ; - quantité collectée et unité si
mesurée ; - motif d'échec/partiel ; - commentaire ; - photos ou preuve
demandées ; - destination effective si autorisé.

Contrôles : - une collecte échouée exige un motif ; - une collecte
partielle explique ce qui a été réalisé et ce qui reste ; - quantité
mesurée ne doit pas être confondue avec quantité déclarée ; - le
collecteur ne peut pas confirmer une réception s'il n'en a pas
l'habilitation.

### 5.10 Écran : incidents

Motifs suggérés : - client absent ; - accès impossible ; - déchets non
conformes ; - quantité excessive ; - collecte partielle ; - destination
indisponible ; - refus de réception ; - incident de sécurité ; - autre.

Permettre une description et une preuve si nécessaire. Un incident
soumis doit recevoir un retour serveur et apparaître dans l'historique.

### 5.11 Écran : historique et profil

Historique des missions avec date, référence, résultat et accès au
détail autorisé.

Profil : - informations du collecteur ; - statut ; - catégories et zones
; - documents ou vérifications ; - assistance ; - déconnexion.

Ne pas ajouter de tableau de paie, portefeuille ou calcul de
rémunération sans spécification métier validée.

## 6. Back office web d'administration et d'exploitation

### 6.1 Objectif

Fournir aux équipes habilitées un centre de pilotage opérationnel
permettant de traiter les demandes, organiser les missions, suivre les
collectes, vérifier les réceptions, rapprocher les paiements et gérer
les incidents.

Le back office doit privilégier l'efficacité de traitement, la recherche
et la visibilité sur les exceptions.

### 6.2 Structure générale

Structure recommandée, à adapter au système de navigation existant :

**Navigation principale** 1. Tableau de bord 2. Demandes 3. Missions et
affectations 4. Clients 5. Collecteurs 6. Destinations 7. Paiements 8.
Réclamations et incidents 9. Rapports 10. Paramètres et administration

Les éléments non activés au MVP ne doivent pas apparaître comme des
modules vides ou factices.

Éléments persistants : - identité de la plateforme ; - utilisateur
connecté et rôle ; - navigation ; - recherche globale si techniquement
et fonctionnellement justifiée ; - notifications internes ; - accès au
profil et à la déconnexion.

### 6.3 Écran : tableau de bord général

En-tête : - titre ; - période ou filtre temporel ; - filtres de zone si
disponibles ; - date de dernière actualisation si pertinente.

Indicateurs : - demandes nouvelles/à qualifier ; - propositions en
attente ; - missions à affecter ; - missions en cours ; - collectes
terminées/partielles/échouées ; - réceptions en attente ou avec réserve
; - paiements à rapprocher ; - incidents ouverts.

Sections : - file des actions urgentes ; - activité récente ; -
répartition par statut ; - évolution temporelle si les données sont
suffisantes.

Chaque indicateur doit être cliquable uniquement s'il mène à une liste
filtrée cohérente. Les chiffres doivent utiliser les mêmes définitions
que les rapports.

### 6.4 Écran : liste des demandes

Composants : - titre et nombre de résultats ; - recherche par référence,
client ou lieu ; - filtres statut, période, zone et catégorie ; - tri
pertinent ; - tableau desktop ou liste adaptée ; - pagination ; - action
de consultation ; - actions rapides limitées aux opérations autorisées.

Colonnes indicatives : - référence ; - date ; - client ; - lieu/zone ; -
catégorie ; - quantité déclarée ; - statut ; - prochaine action ; -
responsable si applicable.

Prévoir les états vide, chargement, erreur et absence de résultat.

### 6.5 Écran : détail d'une demande

Organisation recommandée : - en-tête avec référence, statut et actions
autorisées ; - résumé client et lieu ; - besoin déclaré ; - historique
chronologique ; - proposition tarifaire et réponse ; - mission(s)
liée(s) ; - preuves ; - réception ; - paiements ; -
incidents/réclamations.

Actions possibles selon droits et statut : - demander un complément ; -
qualifier ; - déclarer non éligible avec motif ; - préparer/envoyer une
proposition ; - enregistrer la réponse ; - planifier/affecter ; -
annuler selon règle ; - consulter l'historique.

Les modifications sensibles doivent demander confirmation et motif
lorsque requis.

### 6.6 Écran : missions et affectations

Liste avec : - référence de mission ; - demande source ; - collecteur
; - zone ; - créneau ; - statut ; - catégorie ; - prochaine action.

Détail : - informations utiles à l'exécution ; - affectations
successives ; - acceptation/refus ; - chronologie ; - résultat de
collecte ; - preuves ; - destination et réception ; - incidents.

Affectation : - liste des collecteurs candidats ; - indication des
critères de compatibilité disponibles ; - motif d'incompatibilité
lorsque connu ; - action d'affectation ; - confirmation et traçabilité.

Ne pas afficher comme candidat un collecteur manifestement incompatible.
Ne pas utiliser un simple classement visuel pour contourner les règles
serveur.

### 6.7 Écran : clients

Liste : - recherche ; - filtres type/statut/zone ; - identité ; -
contact ; - nombre de demandes ; - dernière activité ; - statut.

Fiche : - identité et coordonnées ; - lieux de service ; - demandes ; -
paiements et réclamations selon droits ; - historique ; - statut du
compte.

### 6.8 Écran : collecteurs

Liste : - recherche ; - statut ; - zones ; - catégories acceptées ; -
disponibilité si connue ; - missions en cours ; - vérifications à
renouveler si ce concept est activé.

Fiche : - identité et contacts ; - statut ; - zones et capacités ; -
catégories ; - documents/vérifications ; - historique des missions ; -
incidents ; - actions d'activation/suspension selon droits.

Les données de vérification ne doivent pas être présentées comme des
certifications réglementaires si elles ne le sont pas.

### 6.9 Écran : catégories et destinations

Catégories : - nom ; - description ; - statut ; - conditions et
restrictions ; - compatibilités.

Destinations : - identité et localisation ; - contacts ; - catégories
reçues ; - conditions ; - statut de vérification ; - disponibilité
connue ; - historique des changements.

L'interface doit rendre visible la différence entre destination
enregistrée, vérifiée et effectivement disponible.

### 6.10 Écran : paiements

Liste : - référence ; - demande associée ; - client ; - montant et
devise ; - mode déclaré ; - date ; - état ; - action de vérification.

Détail : - montant attendu/proposé si disponible ; - montant déclaré ; -
mode et référence ; - justificatif ; - auteur de déclaration ; - état de
rapprochement ; - historique des vérifications.

Actions : - confirmer ; - rejeter avec motif ; - signaler comme contesté
; - enregistrer une correction selon procédure.

Ne pas créer une intégration de paiement fictive. Les modes réellement
supportés doivent être explicitement configurés.

### 6.11 Écran : réclamations et incidents

Liste : - référence ; - catégorie ; - objet lié ; - déclarant ; - date
; - priorité si définie ; - statut ; - responsable.

Détail : - description ; - pièces/preuves ; - historique ; - responsable
; - notes internes distinctes des messages visibles au client ; -
résolution ; - clôture/réouverture selon droits.

### 6.12 Écran : rapports

Rapports initiaux : - demandes par période, zone et statut ; - missions
par résultat ; - délais de traitement ; - activité des collecteurs selon
données disponibles ; - paiements déclarés et confirmés ; - quantités
déclarées, collectées et réceptionnées séparément ; - réclamations et
incidents.

Filtres : - période ; - zone ; - catégorie ; - statut.

Chaque rapport doit afficher sa période, ses filtres, la date
d'actualisation et une définition accessible des indicateurs. Export
uniquement si l'architecture et les besoins le justifient.

### 6.13 Écran : paramètres et administration

Selon permissions : - utilisateurs internes ; - rôles et permissions ; -
zones ; - catégories ; - destinations ; - paramètres opérationnels ; -
modèles de notifications ; - journaux d'audit.

Les paramètres sensibles doivent être protégés par des confirmations et
journalisés.

## 7. Composants et comportements communs

### 7.1 Statuts

Chaque statut doit avoir : - libellé compréhensible ; - couleur
sémantique ; - icône éventuelle ; - description ou aide lorsque le sens
n'est pas évident.

Ne pas se reposer uniquement sur la couleur.

### 7.2 Formulaires

-   libellés permanents ;
-   champs obligatoires clairement signalés ;
-   validation côté client pour l'ergonomie et côté serveur pour la
    sécurité ;
-   erreurs près des champs ;
-   résumé d'erreurs pour formulaires longs ;
-   préservation des saisies en cas d'erreur réseau lorsque possible ;
-   confirmation avant abandon si des données non enregistrées risquent
    d'être perdues.

### 7.3 Confirmation

Demander une confirmation avant : - annulation ; - refus ou validation
engageante ; - suspension d'un compte ; - modification sensible d'un
référentiel ; - confirmation/rejet d'un paiement ; - clôture définitive
d'un incident si elle est irréversible.

La confirmation doit expliquer la conséquence réelle.

### 7.4 Recherche, filtres et listes

-   filtres utiles et combinables ;
-   possibilité de réinitialiser les filtres ;
-   état vide explicite ;
-   pagination ou chargement progressif adapté ;
-   tri cohérent ;
-   conservation raisonnable des filtres pendant la navigation, si le
    système le permet.

### 7.5 Notifications visuelles

Distinguer : - succès confirmé ; - information ; - avertissement ; -
erreur ; - opération en cours.

Un toast de succès ne doit être déclenché qu'après confirmation du
serveur.

## 8. États réseau et erreurs

Pour les trois espaces : - chargement initial ; - chargement partiel ; -
absence de connexion ; - délai dépassé ; - erreur serveur ; - accès
refusé ; - donnée supprimée ou devenue indisponible ; - conflit de mise
à jour ; - résultat incertain après coupure réseau.

En cas de résultat incertain : 1. ne pas répéter aveuglément une
opération non idempotente ; 2. vérifier l'état côté serveur lorsque
possible ; 3. présenter un message honnête ; 4. proposer une reprise
sûre.

Aucun mode hors ligne métier ne doit être ajouté.

## 9. Responsive et appareils

### Application client

-   priorité aux petits écrans ;
-   navigation adaptée au tactile ;
-   formulaires en une colonne ;
-   actions principales accessibles ;
-   textes lisibles sans zoom.

### PWA collecteur

-   priorité aux téléphones Android modestes ;
-   zones tactiles confortables ;
-   contraste utilisable en extérieur ;
-   peu de saisie libre ;
-   accès rapide aux détails et actions de mission ;
-   permissions GPS/caméra demandées au moment utile, avec explication.

### Back office

-   priorité desktop pour les tâches de gestion ;
-   tableaux lisibles ;
-   filtres accessibles ;
-   détails organisés en sections ;
-   adaptation tablette et mobile pour consultation et actions
    essentielles.

## 10. Localisation, carte et navigation

La localisation doit être facultative lorsque le service peut
fonctionner avec une adresse décrite, un quartier et un repère.

Si une carte est intégrée : - afficher uniquement les informations
autorisées ; - distinguer position fournie, position estimée et adresse
saisie ; - prévoir une solution lorsque la géolocalisation est refusée
ou imprécise ; - ne pas promettre le suivi en direct sans implémentation
effective ; - utiliser un fournisseur cartographique seulement après
validation de sa disponibilité, de ses coûts et de ses conditions.

L'ouverture d'une application de navigation externe peut être envisagée,
mais ne doit pas être simulée si aucun lien ou service fiable n'est
configuré.

## 11. Langue et contenu rédactionnel

Le français est la langue de référence initiale. L'anglais au lancement
reste à arbitrer.

Tous les textes d'interface doivent : - employer les mêmes termes que le
référentiel métier ; - éviter le jargon technique ; - expliquer les
statuts et les prochaines étapes ; - distinguer les valeurs déclarées,
estimées et vérifiées ; - éviter les promesses non garanties ; -
présenter les erreurs avec une action corrective lorsque possible.

Éviter les textes codés en dur dispersés si l'application possède déjà
un mécanisme de traduction ou de centralisation des libellés.

## 12. Accessibilité et qualité d'interaction

-   contraste suffisant ;
-   taille de texte lisible ;
-   navigation clavier dans le back office ;
-   libellés accessibles pour les champs et boutons ;
-   focus visible ;
-   messages d'erreur identifiables ;
-   alternatives textuelles pour les éléments visuels utiles ;
-   zones tactiles adaptées ;
-   ne pas utiliser uniquement la couleur ou une icône sans libellé pour
    une action importante.

## 13. Sécurité visible dans l'interface

-   ne montrer que les données autorisées ;
-   masquer les informations sensibles non nécessaires ;
-   demander une confirmation pour les actions engageantes ;
-   signaler les restrictions d'accès sans révéler de données ;
-   éviter d'exposer les coordonnées du client à des collecteurs non
    affectés ;
-   ne pas afficher les notes internes dans les espaces client ou
    collecteur ;
-   ne jamais faire confiance à un bouton masqué comme mécanisme de
    sécurité : le serveur doit contrôler l'action.

## 14. Critères de recette UX/UI

### Client

-   un client peut créer une demande sans aide technique ;
-   les catégories proposées sont celles réellement disponibles ;
-   les erreurs de saisie sont compréhensibles ;
-   le client voit la référence après confirmation serveur ;
-   il distingue proposition, acceptation, collecte, réception et
    paiement ;
-   il peut consulter l'historique et signaler un problème.

### Collecteur

-   le collecteur identifie rapidement ses missions ;
-   il ne voit que les missions autorisées ;
-   il comprend les actions permises à chaque étape ;
-   il peut déclarer un résultat partiel ou échoué ;
-   il peut ajouter les preuves requises ;
-   une perte de connexion ne produit pas de faux succès ni de doublon.

### Back office

-   un agent peut retrouver une demande ;
-   il comprend la prochaine action attendue ;
-   il peut affecter uniquement un collecteur compatible ;
-   il voit séparément résultat de collecte et réception ;
-   il peut rapprocher un paiement sans le confirmer automatiquement ;
-   il peut traiter et suivre une réclamation ;
-   les indicateurs renvoient à des données cohérentes.

### Qualité générale

-   aucune action visible n'est fictive ;
-   tous les états de chargement, erreur, vide et succès sont traités ;
-   les interfaces sont utilisables aux tailles d'écran prévues ;
-   les droits sont respectés côté serveur ;
-   les composants suivent le design system existant ;
-   les tests de parcours principaux passent.

## 15. Livrables UX/UI attendus de l'agent

Après inspection du dépôt, l'agent doit produire ou mettre à jour : -
inventaire des composants et du design system existants ; - cartographie
des routes/pages existantes et nécessaires ; - liste des écrans à créer,
adapter ou réutiliser ; - description des états et actions de chaque
écran ; - maquettes ou captures de référence si l'environnement de
travail le permet ; - matrice de correspondance exigences ↔ écrans ↔
tests ; - rapport d'accessibilité et de responsive proportionné au
périmètre.

Il doit éviter de générer une maquette décorative qui ne correspond pas
aux composants et aux données réelles de l'application.

## 16. Règle finale

Les écrans doivent être la représentation fidèle des règles métier, et
non l'inverse. Aucun élément d'interface ne doit laisser croire qu'une
action, une validation, une collecte, une réception ou un paiement a eu
lieu si le système ne dispose pas de la confirmation correspondante.

---

## 17. Direction artistique 2026 — planches 1-3

> **Décision** : ADR-020 du 02/12/2026, sous GO porteur. La direction
> « Cadastre vivant » est remplacée. Référence détaillée :
> `docs/09-IDENTITE-VISUELLE.md`.

### 17.1 Intention

WasteConnect est un réseau territorial de besoins, de capacités et de
matières. La direction validée est celle d'un **marché circulaire de
proximité** : service fiable, lecture immédiate, matière et territoire, sans
catalogue écologique générique.

Décisions prises :

- **Inter** pour les titres, le corps, les boutons, la navigation et les
  données.
- Fond gris très clair `#F3F4F6`, surfaces blanches, encre `#111827`,
  corps `#374151`.
- Vert marque `#0F9D58`, vert d'action accessible `#0B7A43`, bleu `#2563EB`,
  orange décoratif `#F97316` / orange d'action `#C2410C`.
- **Feuille vectorielle** comme marque, avec un mot-symbole simple.
- **Cartes maîtrisées** (12–24 px), ombres douces, hiérarchie claire.
- Navigation mobile du prototype : **5 onglets** (Accueil, Explorer,
  Activités, Messages, Profil).
- Mouvement discret, jamais bloquant.

Le prototype marketplace et l'application client CDC restent deux périmètres
distincts : voir §4.2, §4.4 et `docs/modules/app-mobile/00_D0_CADRAGE.md`.

### 17.2 Palette

| Token | Hex | Usage |
|---|---|---|
| `--wc-bg` | `#F3F4F6` | Fond général |
| `--wc-surface` | `#FFFFFF` | Surfaces |
| `--wc-surface-2` | `#F9FAFB` | Bandes, champs |
| `--wc-ink` | `#111827` | Texte principal |
| `--wc-body` | `#374151` | Corps |
| `--wc-muted` | `#4B5563` | Texte secondaire |
| `--wc-navy` | `#0B5D3B` | Fonds profonds |
| `--wc-accent` | `#0B7A43` | Actions, liens |
| `--wc-accent-2` | `#DCFCE7` | Fonds d'accent |
| `--wc-brand` | `#0F9D58` | Marque décorative |
| `--wc-blue` | `#2563EB` | Information |
| `--wc-orange-ink` | `#C2410C` | Vente / signal |
| `--wc-mark` | `#C2410C` | Signal rare |
| `--wc-focus` | `#0B7A43` | Focus clavier |

Les couleurs décoratives ne portent jamais seules un texte fin ou une action :
utiliser `accent`, `orange-ink` et les statuts accessibles.

### 17.3 Typographie

- **Inter** via `next/font`, auto-hébergée au build.
- Échelle : display/H1/H2/H3, corps, small, micro.
- Interlignes généreux, longueur de ligne < 80 caractères.
- Pas de majuscules décoratives systématiques.
- Le mono reste réservé aux codes techniques, pas un motif de marque.

### 17.4 Composition

- Grille max 1200 px, marges 20 px mobile / 32 px desktop.
- Sections respirantes, cartes uniquement lorsqu'elles portent une information
  structurée.
- Asymétrie maîtrisée : texte à gauche, visuel ou liste à droite.
- Numérotation uniquement pour les séquences réelles.
- Hiérarchie par taille, graisse et espace, pas par couleur seule.

### 17.5 Mouvement

| Famille | Durée | Courbe | Usage |
|---|---|---|---|
| Entrée hero | 700 ms | `cubic-bezier(0.16,1,0.3,1)` | Titre, texte, CTA |
| Cartes | 120–180 ms | ease-out | Hover |
| Étapes formulaire | 320 ms | `cubic-bezier(0.16,1,0.3,1)` | Transition |
| Hover/focus | 120–180 ms | linéaire/ease-out | Boutons, liens |

`prefers-reduced-motion` désactive toutes les animations non essentielles.
Aucune animation ne bloque une action ni ne porte seule une information.


---

## 18. Design System

### 18.1 Tokens

`packages/ui/src/tokens.css` contient :

- couleurs sémantiques ;
- échelle typographique ;
- espacements `--wc-space-1` → `--wc-space-9` ;
- rayons, ombres, container ;
- durées et courbes de mouvement ;
- niveaux de superposition.

`apps/web/src/app/globals.css` expose les tokens à Tailwind via `@theme` et
définit les animations, la sélection, le focus et la réduction de mouvement.

`packages/i18n/fr.json` contient les libellés de la landing, de l’UI `/app`
et les données de démonstration. Les pages back-office/login doivent encore
être migrées.

### 18.2 Composants

| Composant | Fichier | Variantes / états |
|---|---|---|
| `Button` / `ButtonLink` | `apps/web/src/components/ui/button.tsx` | primary, secondary, ghost, signal, inverse, outline-inverse ; sm/md/lg ; hover, focus, disabled |
| `Badge` | `apps/web/src/components/ui/badge.tsx` | neutral, accent, signal, success, warning, danger, info |
| `Field` | `apps/web/src/components/ui/field.tsx` | label, hint, error ; input 16 px |
| `Progress` | `apps/web/src/components/ui/progress.tsx` | valeur, max, label accessible |
| `Logo` | `apps/web/src/components/ui/logo.tsx` | clair / inverse |
| `SectionLabel` | `apps/web/src/components/ui/section-label.tsx` | clair / inverse |
| `CityBinIllustration` | `apps/web/src/components/city-bin-illustration.tsx` | Illustration de landing |
| `MobileNav` | `apps/web/src/components/mobile-nav.tsx` | Menu mobile, clic/Échap/extérieur |
| `AppHeader` | `apps/web/src/components/app/app-header.tsx` | Retour, titre, action |
| `BottomNav` | `apps/web/src/components/app/bottom-nav.tsx` | 5 onglets, `aria-current` |
| `ListingCard` / `CollectorCard` | `apps/web/src/components/app/*` | Annonces et collecteurs |
| `MapPreview` | `apps/web/src/components/app/map-preview.tsx` | Carte illustrative |
| `DemoBanner` | `apps/web/src/components/app/demo-banner.tsx` | Données fictives |
| `TerritoryMap` | `apps/web/src/components/territory-map.tsx` | Carte illustrative animée |

### 18.3 Règles de composant

- Aucune couleur en dur : tokens uniquement.
- Aucune taille de police arbitraire hors échelle.
- États hover/focus/disabled/loading/error documentés.
- Zones tactiles ≥ 44 px sur mobile.
- Inputs à 16 px minimum pour éviter le zoom iOS.
- Pas de composant qui ressemble à un autre avec un comportement différent
  sans justification.
- Les composants doivent rester utilisables sans animation.

---

## 19. Environnement design, skills et outils

### 19.1 Skills installés et vérifiés

| Skill | Source | Licence | Usage |
|---|---|---|---|
| `frontend-design` | github.com/anthropics/skills | Apache-2.0 | Direction artistique, éviter les défauts génériques |
| `design-system` | github.com/nextlevelbuilder/ui-ux-pro-max-skill | MIT | Tokens, composants, états |
| `mobile-native` | github.com/emilkowalski/skills | MIT | Comportements tactiles, viewport, 100dvh, inputs |
| `animation-performance` | github.com/emilkowalski/skills | MIT | Propriétés animées, budget de frame |

Installation vérifiée dans `~/.config/opencode/skills`. Les fichiers de
licence sont conservés.

### 19.2 Étudiés, non installés

| Ressource | Statut | Raison |
|---|---|---|
| `ui-ux-pro-max` (skill principal) | Étudié, non installé | Redondance avec `design-system` ; données volumineuses |
| `rcs-frontend` | Étudié, non installé | Workflow large, risque de conflit avec les skills retenus |
| Vercel Agent Skills (`web-design-guidelines`, `react-best-practices`) | Étudié, non installé | Aucune licence explicite dans le dépôt : pas de copie |
| OpenAI `figma-implement-design` | Étudié, non installé | Nécessite un serveur MCP Figma connecté |

### 19.3 Outils

| Outil | Statut | Usage |
|---|---|---|
| Chrome headless + CDP | Disponible et utilisé | Captures desktop/mobile, métriques de largeur |
| Figma MCP | Non connecté | Aucun token/compte Figma vérifié |
| Penpot | Non installé | Pas d'instance/Docker disponible |
| Storybook | Non installé | Non nécessaire à cette tranche |
| Playwright | Non branché | Tests visuels automatisés à planifier |

### 19.4 Hiérarchie

1. Identité et CDC WasteConnect.
2. Spécifications 03/04-10.
3. Skills génériques (conseils, jamais décisions produit).
4. Références externes (inspiration, jamais copie).

---

## 20. Prototype et audit visuel

### 20.1 Routes

- `/` : landing publique de découverte, planche 3.
- `/app` : prototype mobile marketplace, `noindex`, données fictives signalées.
- `/app/besoin`, `/app/explorer`, `/app/annonces/[id]`,
  `/app/annonces/[id]/proposition`, `/app/collecteurs`,
  `/app/activites`, `/app/messages`, `/app/profil`.
- `/prototype/onboarding` : prototype d'inscription en 5 étapes, sans
  enregistrement serveur, `noindex`.

### 20.2 Captures

Les captures sont dans `docs/screenshots/` :

- `landing-2026-12-02/` : landing mobile/desktop, menu, sections, territoire ;
- `mobile-2026-12-02/` : 6 écrans, filtres, feedbacks, shell desktop ;
- `public-desktop-*.png`, `public-mobile-*.png`, `onboarding-mobile.png`
  (archives S0.1/S0.2).

### 20.3 Métriques

| Contexte | Largeur | Scroll width | Hauteur |
|---|---|---|---|
| Landing mobile | 390 | 390 | 9735 |
| Landing desktop | 1440 | 1440 | 4989 |
| Prototype mobile | 390 | 390 | 844 (viewport) |
| Prototype desktop | 1440 | 1440 | 1000 (viewport) |

Aucun débordement horizontal détecté sur les audits S0.3/S0.4. Les captures
ont été produites via Chrome headless + CDP, après
`Emulation.setDeviceMetricsOverride`.

### 20.4 Corrections issues de l'audit

- Header mobile : bouton de connexion dimensionné et menu mobile accessible.
- Menu mobile : fermeture au clic d'un lien, à Échap et au clic extérieur.
- Carte : largeur contrainte, ratio carré, `min-w-0` sur les colonnes.
- Garde `overflow-x-clip` sur la page.
- Contrastes vérifiés et documentés.
- Focus visible, `prefers-reduced-motion`, zones tactiles, inputs 16 px,
  `min-h-dvh`, `safe-area-inset-bottom` dans le prototype.
- Chiffres de la planche 3 retirés de la landing ; trois piliers qualitatifs.
- Section Territoire ajoutée.
- Tailles de texte migrées vers les tokens `micro`/`2xs`/`3xs`.
- Cibles principales portées à 44 px.

### 20.5 Limites

- Pas de test sur appareil physique réel.
- Pas de test visuel automatisé (Playwright non branché).
- Pas de Figma/Penpot : la conception est directement dans le code.
- `next/font` télécharge les polices au build ; les fallbacks système
  restent définis.
- Le prototype ne réalise aucune inscription ni paiement.
