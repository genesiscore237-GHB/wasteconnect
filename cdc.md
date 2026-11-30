# CAHIER DES CHARGES FONCTIONNEL ET TECHNIQUE
## Plateforme de gestion, de collecte et de valorisation des déchets
**Version : 1.0 — Base de conception fonctionnelle**

> **Statut documentaire (30/11/2026)** : **annexe technique détaillée**.
> Le CDC fonctionnel maître est `01_CAHIER_DES_CHARGES_FONCTIONNEL.md`.
> En cas de conflit, le CDC maître prime et l'écart est arbitré dans `DECISIONS.md`
> (ADR-001). Ce document reste la référence pour les détails techniques, les phases
> et les scénarios de recette.

**Statut :** Version de conception à valider avant développement  
**Zone pilote :** Cameroun — Yaoundé, Biyem-Assi (à confirmer)  
**Modèle opérationnel :** Hybride — intermédiaire numérique et opérateur disposant de moyens propres.

---

# 1. VISION ET PRINCIPES DIRECTEURS

## 1.1. Objectif

Développer une plateforme numérique permettant d'organiser, de superviser et de tracer les opérations de gestion des déchets, depuis la demande du client jusqu'à la collecte, au transport, à la réception et, progressivement, à la valorisation.

La plateforme doit mettre en relation les producteurs de déchets, les collecteurs, les transporteurs, les gestionnaires de points de dépôt et les acteurs de la valorisation.

## 1.2. Architecture produit obligatoire

La solution comprend trois espaces fonctionnels :

1. Application mobile client.
2. Application PWA collecteur.
3. Back-office web administratif.

Ces trois interfaces communiquent avec un moteur métier centralisé.

Une opération enregistrée dans un espace doit être immédiatement disponible dans les autres espaces concernés, sous réserve des droits d'accès et de la disponibilité du service.

## 1.3. Principes de conception

- Simplicité d'utilisation.
- Navigation intuitive.
- Interfaces adaptées aux profils utilisateurs.
- Réduction du nombre d'actions nécessaires pour accomplir une opération.
- Traçabilité des opérations.
- Séparation des déclarations et des informations vérifiées.
- Sécurité des données.
- Compatibilité avec les réalités du terrain camerounais.
- Évolution progressive sans complexification prématurée.

# 2. PÉRIMÈTRE FONCTIONNEL DU MVP

## 2.1. Fonctionnalités incluses

- Gestion des comptes et authentification.
- Gestion des clients et organisations.
- Gestion des collecteurs et prestataires.
- Gestion des demandes de collecte.
- Gestion des devis et tarifs.
- Planification et affectation des missions.
- Gestion des interventions.
- Géolocalisation et cartographie.
- Gestion des points de dépôt.
- Preuves de collecte et de réception.
- Gestion des paiements.
- Gestion des réclamations et incidents.
- Notifications.
- Tableaux de bord.
- Rapports opérationnels et financiers de base.
- Administration des utilisateurs, rôles et paramètres.
- Journalisation des opérations sensibles.

## 2.2. Fonctionnalités exclues du MVP

Les fonctionnalités suivantes sont conservées dans la vision à long terme, mais ne doivent pas être développées prématurément :

- Marketplace complète des matières recyclables.
- Gestion avancée des stocks et des lots.
- Négociation commerciale automatisée.
- Optimisation intelligente des tournées par IA.
- Intégration automatique de tous les opérateurs Mobile Money.
- Portail institutionnel avancé.
- Gestion industrielle des opérations de transformation.
- Certification automatique de la valorisation des déchets.

# 3. ESPACE 1 — APPLICATION MOBILE CLIENT

## 3.1. Objectif

Permettre à un particulier ou à une organisation de solliciter facilement une collecte, de connaître les conditions du service, de suivre son intervention et de consulter son historique.

L'application doit privilégier une expérience simple, rapide et accessible à des utilisateurs peu familiers des outils numériques.

## 3.2. Navigation principale

L'application doit comporter les rubriques suivantes :

1. Accueil.
2. Nouvelle collecte.
3. Mes collectes.
4. Paiements.
5. Notifications.
6. Mon compte.

## 3.3. Écran d'accueil

Afficher :

- Message de bienvenue.
- Bouton principal « Demander une collecte ».
- État de la prochaine collecte.
- Collectes en cours.
- Dernières opérations.
- Solde ou paiements en attente, lorsque pertinent.
- Informations de service et alertes.

L'écran ne doit pas être surchargé.

## 3.4. Création d'une demande de collecte

Le parcours doit être organisé en étapes courtes.

### Étape 1 — Type de déchets

Le client sélectionne une ou plusieurs catégories autorisées.

Chaque catégorie peut comporter :

- Nom.
- Description.
- Illustration.
- Consignes de préparation.
- Restrictions éventuelles.

Les catégories non acceptées doivent être clairement signalées.

Les déchets dangereux ou biomédicaux ne doivent pas pouvoir être soumis comme une demande ordinaire.

### Étape 2 — Quantité estimée

Le client renseigne une estimation :

- Nombre de sacs.
- Volume approximatif.
- Nombre de contenants.
- Poids estimé, si connu.
- Commentaire complémentaire.

Les unités disponibles doivent dépendre de la catégorie.

Une estimation du client ne doit jamais être considérée comme une quantité pesée.

### Étape 3 — Localisation

Le client renseigne :

- Ville.
- Quartier.
- Adresse ou description du lieu.
- Point de repère.
- Position GPS, si autorisée.
- Instructions d'accès.

Il peut sélectionner une adresse enregistrée.

### Étape 4 — Date et créneau

Le client sélectionne une date et un créneau parmi les disponibilités proposées par la plateforme.

Les créneaux indisponibles ne doivent pas être sélectionnables.

### Étape 5 — Photos et précisions

Possibilité d'ajouter des photographies des déchets et des informations complémentaires.

### Étape 6 — Récapitulatif

Afficher :

- Type de déchets.
- Quantité estimée.
- Adresse.
- Créneau.
- Prix estimatif ou mention « devis à confirmer ».
- Conditions de service.

Le client confirme l'envoi de sa demande.

## 3.5. Suivi d'une demande

Le client doit pouvoir consulter les étapes suivantes :

- Demande soumise.
- Demande en vérification.
- Informations complémentaires nécessaires.
- Proposition tarifaire disponible.
- Proposition acceptée.
- Collecteur affecté.
- Mission acceptée.
- Collecteur en intervention.
- Collecte déclarée.
- Collecte confirmée.
- Réception confirmée, lorsque disponible.
- Opération clôturée.

Les statuts doivent être affichés avec des libellés compréhensibles.

Le client ne doit pas voir une réception comme confirmée si aucune preuve de réception n'existe.

## 3.6. Acceptation d'un devis

Le client doit pouvoir :

- Consulter le prix proposé.
- Consulter le détail des frais.
- Accepter la proposition.
- Refuser la proposition.
- Demander une clarification.

Une modification du prix après acceptation nécessite une nouvelle validation du client selon la procédure retenue.

## 3.7. Paiements

Afficher :

- Montant dû.
- Montant payé.
- Mode de paiement.
- Date.
- Référence.
- Statut.

Modes envisagés au MVP :

- Espèces.
- Mobile Money enregistré manuellement.

Le client doit pouvoir consulter les paiements déclarés et les paiements confirmés sans confusion entre les deux.

## 3.8. Historique

Liste des anciennes demandes avec :

- Référence.
- Date.
- Type de déchets.
- Montant.
- Statut.
- Collecteur ou prestataire, lorsque communicable.

Possibilité de consulter les détails et de signaler un problème.

## 3.9. Réclamations

Le client peut créer une réclamation liée à une collecte ou à un paiement.

Champs :

- Motif.
- Description.
- Photos éventuelles.
- Référence de l'opération.

Il peut consulter l'état de traitement et les réponses.

## 3.10. Profil client

Informations :

- Nom ou raison sociale.
- Téléphone.
- Adresse électronique facultative.
- Type de client.
- Adresses enregistrées.
- Préférences de notification.
- Historique.
- Paramètres du compte.

Pour les organisations, prévoir une évolution permettant plusieurs utilisateurs et plusieurs sites.

# 4. ESPACE 2 — APPLICATION PWA COLLECTEUR

## 4.1. Objectif

Fournir aux collecteurs un outil de travail opérationnel pour consulter leurs missions, préparer leurs interventions, confirmer les collectes et transmettre les preuves nécessaires.

L'interface doit être mobile-first, légère, installable et utilisable sur des smartphones Android courants.

## 4.2. Navigation principale

- Accueil.
- Mes missions.
- Historique.
- Notifications.
- Mon profil.

## 4.3. Tableau de bord collecteur

Afficher :

- Missions du jour.
- Missions à accepter.
- Missions acceptées.
- Missions en cours.
- Missions terminées.
- Missions échouées.
- Revenus ou rémunérations estimés, selon les règles applicables.

Le collecteur doit identifier immédiatement la prochaine action à réaliser.

## 4.4. Réception des missions

Lorsqu'une mission lui est affectée, le collecteur reçoit une notification.

Il peut :

- Consulter les détails.
- Accepter la mission.
- Refuser avec un motif.
- Contacter le support si nécessaire.

Une mission refusée retourne dans le circuit d'exploitation pour réaffectation.

## 4.5. Détails d'une mission

Afficher :

- Référence.
- Nom du client selon les droits.
- Téléphone.
- Adresse.
- Quartier.
- Repère.
- Position cartographique.
- Type de déchets.
- Quantité estimée.
- Créneau.
- Instructions.
- Destination prévue.
- Informations tarifaires utiles au rôle du collecteur.

## 4.6. Géolocalisation et navigation

L'application doit permettre :

- D'afficher la position du lieu de collecte.
- De consulter l'itinéraire.
- D'ouvrir une application de navigation externe.
- D'utiliser la position GPS du collecteur lorsque l'autorisation est accordée.

La géolocalisation en arrière-plan ne doit pas être permanente par défaut. Son utilisation doit répondre à une finalité opérationnelle explicite et respecter les autorisations accordées.

## 4.7. Déroulement de l'intervention

Le parcours proposé :

1. Mission acceptée.
2. Départ vers le lieu.
3. Arrivée sur le site.
4. Vérification des déchets.
5. Déclaration de la quantité réellement collectée.
6. Ajout des preuves photographiques.
7. Confirmation ou signalement d'une anomalie.
8. Acheminement vers la destination.
9. Présentation au point de réception.
10. Enregistrement de la réception.
11. Clôture de l'intervention selon les règles applicables.

Chaque changement d'étape doit être enregistré avec son auteur et son horodatage.

## 4.8. Preuves de collecte

Possibilité d'enregistrer :

- Photographie avant intervention.
- Photographie après intervention.
- Quantité déclarée.
- Unité de mesure.
- Commentaire.
- Heure de l'opération.
- Coordonnées GPS, lorsque disponibles et autorisées.

La photographie doit être liée à la mission concernée.

## 4.9. Gestion des incidents

Le collecteur doit pouvoir signaler :

- Client absent.
- Adresse introuvable.
- Déchets différents de la déclaration.
- Déchets interdits.
- Quantité supérieure à la capacité.
- Site inaccessible.
- Véhicule indisponible.
- Accident ou incident.
- Point de dépôt fermé.
- Refus de réception.
- Collecte partiellement réalisée.

Un motif est obligatoire pour les missions échouées ou partiellement réalisées.

## 4.10. Réception au point de dépôt

Le collecteur consulte la destination prévue et enregistre :

- Point de dépôt.
- Date et heure d'arrivée.
- Quantité présentée.
- Quantité acceptée, si mesurée.
- Résultat de la réception.
- Justificatif éventuel.
- Motif de refus, le cas échéant.

La collecte et la réception doivent rester deux événements indépendants.

## 4.11. Historique et rémunération

Le collecteur consulte :

- Missions terminées.
- Missions annulées.
- Missions échouées.
- Montants attribués.
- Paiements reçus.
- Paiements en attente.
- Historique des rémunérations.

Les règles de rémunération doivent être configurées par l'administration et ne doivent pas être inventées par l'application.

## 4.12. Profil collecteur

- Identité.
- Téléphone.
- Photographie éventuelle.
- Organisation ou entreprise associée.
- Catégories acceptées.
- Zones d'intervention.
- Capacités.
- Véhicules ou moyens déclarés.
- Documents de vérification.
- Statut du compte.

# 5. ESPACE 3 — BACK-OFFICE WEB ADMINISTRATIF

## 5.1. Objectif

Le back-office est le centre de pilotage de toute la plateforme.

Il doit permettre aux administrateurs et aux agents habilités de superviser les opérations, gérer les utilisateurs, contrôler les prestataires, organiser les collectes, suivre les paiements et analyser les performances.

Il doit être conçu prioritairement pour les ordinateurs, tout en restant responsive sur tablette et téléphone.

## 5.2. Structure du menu principal

1. Tableau de bord.
2. Exploitation des collectes.
3. Demandes clients.
4. Missions et affectations.
5. Tournées — évolution à activer selon le périmètre retenu.
6. Clients et organisations.
7. Collecteurs et prestataires.
8. Points de dépôt.
9. Zones géographiques.
10. Tarification et devis.
11. Paiements et finances.
12. Réclamations et incidents.
13. Notifications.
14. Rapports et statistiques.
15. Utilisateurs et permissions.
16. Paramètres généraux.
17. Journal d'activité.

Les rubriques non incluses dans le MVP peuvent rester désactivées ou être introduites dans une version ultérieure.

## 5.3. Tableau de bord général

Le tableau de bord doit fournir une vision immédiate de l'activité.

### Indicateurs opérationnels

- Nombre de demandes reçues.
- Demandes à traiter.
- Demandes en attente de devis.
- Missions à affecter.
- Missions acceptées.
- Collectes en cours.
- Collectes terminées.
- Collectes échouées.
- Réclamations ouvertes.

### Indicateurs financiers

- Montants facturés ou proposés selon leur statut.
- Paiements déclarés.
- Paiements confirmés.
- Paiements en attente.
- Montants encaissés.
- Rémunérations dues aux collecteurs.

### Indicateurs environnementaux

- Quantités estimées.
- Quantités déclarées collectées.
- Quantités réceptionnées.
- Quantités valorisées avec justificatifs.

Les données doivent toujours distinguer les quantités estimées, déclarées, mesurées et vérifiées.

### Filtres

- Aujourd'hui.
- Cette semaine.
- Ce mois.
- Période personnalisée.
- Quartier.
- Type de déchets.
- Prestataire.
- Statut.

## 5.4. Centre de contrôle des opérations

C'est l'un des écrans les plus importants du back-office.

Il doit présenter les demandes et missions dans une interface centralisée avec :

- Vue liste.
- Vue détail.
- Vue carte.
- Filtres.
- Recherche.
- Actions rapides.
- Alertes.

L'agent doit pouvoir identifier les demandes qui nécessitent une action immédiate.

## 5.5. Gestion des demandes

Fonctionnalités :

- Consulter les demandes.
- Enregistrer une demande pour un client.
- Modifier une demande avant engagement, selon les droits.
- Demander des informations complémentaires.
- Vérifier la catégorie de déchets.
- Vérifier la zone.
- Contrôler la quantité estimée.
- Déterminer la nécessité d'un devis.
- Valider ou refuser la demande.
- Annuler avec motif.

Chaque demande doit avoir une référence unique.

## 5.6. Gestion des devis et tarifs

Le système doit permettre :

- La création d'une grille tarifaire.
- La configuration de tarifs par prestation.
- La configuration de tarifs par zone.
- L'enregistrement de frais supplémentaires.
- La création d'un devis personnalisé.
- La consultation des devis.
- L'envoi d'une proposition au client.
- L'enregistrement de l'acceptation ou du refus.
- La conservation des anciennes versions du devis.

Les modifications de prix doivent être historisées.

La tarification doit distinguer le coût de collecte, le transport, les frais de dépôt et les éventuelles autres prestations.

## 5.7. Gestion des missions et affectations

Fonctionnalités :

- Création d'une mission à partir d'une demande validée.
- Recherche des collecteurs compatibles.
- Vérification des zones.
- Vérification des catégories acceptées.
- Vérification des capacités.
- Vérification du statut et des documents requis.
- Affectation manuelle.
- Réaffectation.
- Suivi des acceptations et refus.
- Consultation de l'historique.
- Annulation motivée.

Le système peut filtrer automatiquement les prestataires incompatibles.

La décision finale d'affectation reste contrôlée par un agent habilité dans le MVP.

## 5.8. Cartographie opérationnelle

Afficher :

- Demandes géolocalisées.
- Missions affectées.
- Collecteurs et positions disponibles lorsque la localisation est autorisée.
- Points de dépôt.
- Zones couvertes.
- Zones non couvertes.

Les positions doivent indiquer leur fraîcheur. Une ancienne position ne doit pas être présentée comme une position en temps réel.

## 5.9. Gestion des clients et organisations

Créer, modifier, consulter et désactiver des comptes selon les permissions.

Types :

- Particulier.
- Ménage.
- Commerce.
- Entreprise.
- Organisation.
- Institution.

Chaque compte peut comporter plusieurs lieux de collecte lorsque nécessaire.

Conserver :

- Coordonnées.
- Contacts.
- Adresses.
- Historique des demandes.
- Historique des paiements.
- Réclamations.
- Documents contractuels éventuels.

## 5.10. Gestion des collecteurs et prestataires

Fiche détaillée :

- Identité ou raison sociale.
- Contacts.
- Type de prestataire.
- Zones d'intervention.
- Catégories de déchets acceptées.
- Capacités.
- Moyens de transport.
- Documents.
- Autorisations applicables.
- Statut de vérification.
- Historique des missions.
- Performances.
- Rémunérations.

Statuts possibles :

- En attente de vérification.
- Vérifié selon la procédure.
- Actif.
- Suspendu.
- Refusé.
- Désactivé.

L'absence de document ou d'information ne doit jamais être interprétée comme une conformité acquise.

## 5.11. Gestion des points de dépôt

Chaque point comporte :

- Nom.
- Adresse.
- Coordonnées GPS.
- Gestionnaire.
- Catégories acceptées.
- Horaires connus.
- Conditions de réception.
- Disponibilité.
- Documents ou justificatifs éventuels.
- Date de dernière vérification.

Actions :

- Ajouter.
- Modifier.
- Désactiver.
- Signaler une indisponibilité.
- Consulter l'historique des réceptions et refus.

## 5.12. Gestion des paiements

Le back-office doit centraliser les paiements.

Fonctionnalités :

- Enregistrement d'un paiement.
- Consultation.
- Vérification.
- Rapprochement manuel.
- Gestion des références Mobile Money.
- Gestion des paiements en espèces.
- Déclaration d'un échec.
- Contestation.
- Remboursement selon habilitation.
- Historique des opérations.

Statuts :

- À payer.
- Déclaré payé.
- À rapprocher.
- Confirmé.
- Échoué.
- Contesté.
- Remboursé.

Un paiement déclaré ne devient jamais automatiquement confirmé sans vérification.

## 5.13. Gestion des réclamations et incidents

Écran centralisé avec :

- Référence.
- Type.
- Client concerné.
- Mission concernée.
- Date.
- Responsable.
- Priorité.
- Statut.
- Historique des échanges.
- Décision.

Permettre l'affectation d'un dossier à un agent et la conservation de la résolution.

## 5.14. Rapports et statistiques

Rapports opérationnels :

- Demandes par période.
- Collectes par période.
- Taux de réalisation.
- Taux d'échec.
- Délais de prise en charge.
- Performances par collecteur.
- Activité par quartier.
- Réclamations.

Rapports financiers :

- Paiements encaissés.
- Paiements en attente.
- Coûts directs.
- Rémunérations.
- Marges opérationnelles indicatives.

Rapports environnementaux :

- Quantités par catégorie.
- Quantités par quartier.
- Quantités déclarées.
- Quantités réceptionnées.
- Quantités effectivement valorisées avec justificatifs.

Prévoir des exports PDF et Excel avec indication de la période, des filtres et de la source des données.

## 5.15. Administration et configuration

L'administration doit pouvoir configurer :

- Catégories de déchets.
- Types de prestations.
- Unités de mesure.
- Zones géographiques.
- Quartiers.
- Points de dépôt.
- Grilles tarifaires.
- Modes de paiement.
- Statuts autorisés.
- Motifs d'annulation.
- Motifs d'échec.
- Modèles de notifications.
- Paramètres généraux.

Les paramètres sensibles doivent être accessibles uniquement aux profils habilités.

# 6. GESTION DES UTILISATEURS ET DES PERMISSIONS

## 6.1. Profils recommandés

- Super administrateur.
- Administrateur.
- Responsable exploitation.
- Agent d'exploitation.
- Responsable financier.
- Agent financier.
- Responsable prestataires.
- Agent support.
- Analyste.

## 6.2. Principes

Le contrôle d'accès doit être fondé sur les rôles et les permissions détaillées.

Les permissions doivent distinguer :

- Consulter.
- Créer.
- Modifier.
- Valider.
- Annuler.
- Supprimer ou archiver.
- Exporter.
- Administrer.

Les actions sensibles doivent être journalisées.

Les collecteurs ne peuvent consulter que les missions qui leur sont attribuées et les informations nécessaires à leur réalisation.

# 7. MOTEUR MÉTIER CENTRAL

Le moteur métier est la source unique de vérité.

Il centralise les règles de fonctionnement, les statuts, les validations et les relations entre les entités.

## 7.1. Cycle de vie d'une demande

Brouillon → Soumise → À compléter ou À valider → Validée → À affecter → Affectée.

Après affectation :

Proposée → Acceptée ou Refusée → En cours → Collecte déclarée → Collecte confirmée ou Partiellement réalisée ou Échouée → Clôturée ou En litige.

L'annulation doit être possible selon les règles métier et conserver son motif.

## 7.2. Règles impératives

- Une demande incomplète ne peut pas être affectée.
- Une mission ne peut pas être acceptée sans collecteur identifié.
- Une mission refusée doit pouvoir être réaffectée.
- Une réaffectation conserve l'historique.
- Une mission échouée comporte un motif.
- Une modification administrative sensible conserve son auteur et son motif.
- Une collecte déclarée n'est pas automatiquement confirmée.
- Une réception au dépôt est distincte de la collecte.
- Un paiement confirmé est distinct d'un paiement déclaré.
- Une destination prévue est distincte d'une destination effective.
- Une quantité estimée est distincte d'une quantité mesurée.
- Une clôture ne doit pas effacer les événements antérieurs.

## 7.3. Éligibilité d'un collecteur

Le système doit vérifier :

1. Zone d'intervention.
2. Catégories de déchets acceptées.
3. Capacité disponible.
4. Moyens adaptés.
5. Statut actif.
6. Vérifications et autorisations applicables.

Un collecteur incompatible ne doit pas pouvoir être affecté à une mission ordinaire.

# 8. NOTIFICATIONS ET COMMUNICATION

Prévoir un moteur de notifications centralisé.

Événements possibles :

- Nouvelle demande.
- Demande validée.
- Devis disponible.
- Devis accepté ou refusé.
- Mission affectée.
- Mission acceptée ou refusée.
- Intervention commencée.
- Collecte confirmée.
- Réception enregistrée.
- Paiement déclaré ou confirmé.
- Réclamation mise à jour.

Canaux à étudier :

- Notifications push.
- SMS.
- E-mail.
- WhatsApp, sous réserve de disponibilité et de validation de l'intégration.

Chaque notification importante doit être traçable : destinataire, événement, canal, date et résultat technique de l'envoi.

# 9. CONNECTIVITÉ ET EXIGENCES TECHNIQUES DES INTERFACES

## 9.1. Règle de connectivité

La connexion Internet est obligatoire pour les trois espaces.

Aucun mode métier hors connexion n'est inclus dans la version 1.0.

En cas de perte de connexion :

- Afficher un état explicite.
- Bloquer les opérations nécessitant une confirmation serveur.
- Ne pas afficher une opération comme réussie si le serveur ne l'a pas confirmée.
- Permettre à l'utilisateur de réessayer.
- Préserver les informations déjà saisies dans le formulaire lorsque cela est techniquement possible.
- Prévenir les doubles soumissions grâce à des identifiants de requête et des contrôles d'idempotence.

Les éventuelles données conservées temporairement sur le terminal doivent être protégées.

## 9.2. Application mobile client

L'application doit être optimisée pour les smartphones.

Le choix entre application native et technologie multiplateforme doit être justifié par le prestataire. Une simple page web responsive ne doit pas être substituée silencieusement à une application mobile.

## 9.3. PWA collecteur

La PWA doit prévoir :

- Installation sur l'écran d'accueil.
- Icône et écran de lancement.
- Navigation mobile.
- Accès sécurisé.
- Gestion des permissions GPS et caméra.
- Notifications compatibles avec les appareils et navigateurs retenus.
- Mise à jour contrôlée.
- Gestion explicite de l'absence de connexion.

L'installation PWA ne doit pas être présentée comme une garantie de fonctionnement hors connexion.

## 9.4. Back-office

Interface web adaptée principalement aux ordinateurs.

Prévoir :

- Menu latéral.
- Recherche globale.
- Filtres avancés.
- Tableaux.
- Fiches détaillées.
- Formulaires structurés.
- Cartographie.
- Graphiques.
- Exports.
- Gestion des permissions.

# 10. DONNÉES ET MODÈLE FONCTIONNEL

Entités principales :

- Utilisateur.
- Organisation.
- Rôle.
- Permission.
- Client.
- Adresse et lieu de collecte.
- Collecteur.
- Prestataire.
- Document de vérification.
- Catégorie de déchets.
- Demande.
- Devis.
- Mission.
- Affectation.
- Point de dépôt.
- Réception.
- Preuve.
- Paiement.
- Rémunération.
- Réclamation.
- Notification.
- Événement et journal d'activité.

Entités à prévoir pour les évolutions :

- Véhicule.
- Tournée.
- Contrat.
- Matière.
- Lot.
- Mouvement de stock.
- Offre.
- Demande d'achat.
- Transaction commerciale.
- Transport.
- Transformation.

Chaque enregistrement important doit avoir un identifiant unique, des dates, un auteur et un historique des modifications utiles.

# 11. SÉCURITÉ ET PROTECTION DES DONNÉES

Exigences minimales :

- Authentification sécurisée.
- Gestion des sessions.
- Réinitialisation sécurisée des mots de passe.
- Contrôle d'accès côté serveur.
- Protection des données personnelles.
- Chiffrement des échanges.
- Stockage sécurisé des justificatifs.
- Journalisation des actions sensibles.
- Sauvegardes régulières.
- Procédure de restauration testée.
- Séparation des environnements.
- Procédure de gestion des incidents.

Les données GPS ne doivent être collectées que pour les finalités autorisées et avec une politique de conservation définie.

# 12. UX/UI ET DESIGN SYSTEM

La conception doit respecter les principes suivants :

- Design moderne et professionnel.
- Interfaces visuellement cohérentes.
- Navigation prévisible.
- Hiérarchie visuelle claire.
- Boutons d'action explicites.
- Formulaires courts.
- États de chargement.
- États vides.
- Messages de succès.
- Messages d'erreur compréhensibles.
- Confirmation des actions sensibles.
- Accessibilité et lisibilité sur petits écrans.

Les trois interfaces partagent une identité visuelle et des règles de composants communes, mais ne doivent pas avoir une navigation identique : chaque espace doit être adapté à son usage.

Les maquettes des écrans principaux doivent être validées avant le développement.

# 13. TESTS ET CRITÈRES DE RECETTE

Les tests doivent couvrir les trois interfaces et le moteur central.

Scénarios obligatoires :

1. Création d'une demande par un client.
2. Demande dans une zone non couverte.
3. Demande de déchets non acceptés.
4. Demande nécessitant un devis.
5. Acceptation et refus d'un devis.
6. Affectation d'un collecteur compatible.
7. Blocage d'un collecteur incompatible.
8. Acceptation d'une mission.
9. Refus et réaffectation.
10. Collecte partiellement réalisée.
11. Collecte échouée avec motif.
12. Enregistrement d'une preuve.
13. Réception au dépôt.
14. Refus de réception.
15. Déclaration et confirmation d'un paiement.
16. Création et résolution d'une réclamation.
17. Perte de connexion pendant une saisie.
18. Double soumission d'une demande.
19. Accès interdit à une donnée d'un autre utilisateur.
20. Modification administrative avec journalisation.

Une fonctionnalité n'est considérée comme terminée que lorsque ses critères d'acceptation sont validés.

# 14. LIVRABLES ATTENDUS

Le projet doit produire :

1. Cahier des charges fonctionnel validé.
2. Parcours utilisateurs détaillés.
3. Cartographie des rôles et permissions.
4. Maquettes des trois interfaces.
5. Design system.
6. Modèle de données.
7. Architecture technique.
8. Documentation API.
9. Application mobile client.
10. PWA collecteur.
11. Back-office web.
12. Tests fonctionnels et techniques.
13. Documentation d'administration.
14. Documentation d'exploitation.
15. Guide utilisateur.
16. Procédures de sauvegarde et de restauration.
17. Code source et instructions de déploiement.
18. Documentation des services tiers et de leurs coûts.
19. Procédure de maintenance et de transfert.

# 15. PHASAGE DE RÉALISATION

## Phase 0 — Cadrage définitif

- Validation du modèle opérationnel.
- Confirmation des zones pilotes.
- Validation des catégories de déchets.
- Identification des prestataires et destinations.
- Définition de la politique tarifaire.
- Validation des responsabilités contractuelles.
- Validation des besoins réels des utilisateurs.

## Phase 1 — Socle et back-office

- Authentification.
- Gestion des rôles.
- Gestion des clients.
- Gestion des collecteurs.
- Référentiel des déchets.
- Zones et points de dépôt.
- Demandes.
- Devis.
- Affectations.
- Tableau de bord.

## Phase 2 — PWA collecteur

- Réception des missions.
- Acceptation et refus.
- Navigation GPS.
- Suivi des interventions.
- Preuves.
- Incidents.
- Réception au dépôt.
- Historique.

## Phase 3 — Application mobile client

- Inscription.
- Profil.
- Création des demandes.
- Devis.
- Acceptation.
- Suivi.
- Paiements.
- Réclamations.
- Notifications.

## Phase 4 — Consolidation et pilote

- Rapports.
- Rapprochement financier.
- Tests de bout en bout.
- Formation.
- Déploiement pilote.
- Mesure des indicateurs.
- Corrections.

## Phase 5 — Évolutions

- Gestion des tournées.
- Flotte.
- Contrats professionnels.
- Marketplace des matières.
- Gestion des lots.
- Traçabilité renforcée.
- Intégrations institutionnelles.
- Automatisation et IA selon les besoins validés.

---

# 16. CONDITIONS DE VALIDATION DE LA VERSION 1.0

La version 1.0 constitue la base de conception fonctionnelle. Elle ne doit pas être interprétée comme une autorisation de développer toutes les fonctionnalités sans arbitrage du MVP.

Avant le développement, les points suivants doivent être confirmés :

- Porteur juridique du projet.
- Nom de la plateforme.
- Zone pilote exacte.
- Catégories de déchets autorisées.
- Types de clients prioritaires.
- Catégories de prestataires.
- Règles de tarification.
- Modes de paiement.
- Responsabilités contractuelles.
- Plateformes mobiles cibles.
- Fournisseur de cartographie.
- Canaux de notification.
- Budget et calendrier.

**Principe final :** la plateforme doit être opérationnelle, simple et fiable avant de chercher à devenir une plateforme complète de valorisation et de commercialisation des déchets.