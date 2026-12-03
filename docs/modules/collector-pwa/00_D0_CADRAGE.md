# D0 — PWA collecteur

**Module** : PWA collecteur  
**Date** : 03/12/2026  
**Statut** : **VALIDÉ — GO porteur du 03/12/2026**  
**Sources** : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §7.3, §9.1–9.6 ; `02_REFERENTIEL_METIER.md` §6–§7.

## 1. Extraits CDC (verbatim)

### §7.3 Parcours collecteur

> Le collecteur se connecte à sa PWA. Il consulte les missions qui lui sont
> affectées. Il ouvre une mission et consulte les informations nécessaires.
> Il accepte ou refuse la mission selon les règles applicables ; un refus peut
> nécessiter un motif. Il consulte le lieu et les indications disponibles. Il
> démarre l'intervention selon le processus retenu. Il enregistre les étapes
> autorisées. La PWA ne doit exposer que les missions et données autorisées
> pour le collecteur connecté.

### §9.1 Accès et profil

> authentification ; profil et coordonnées ; statut d'activité ; consultation
> des informations de vérification ; consultation des zones, capacités et
> catégories autorisées.

### §9.2 Tableau de bord

> missions à traiter ; missions acceptées/en cours ; missions terminées ;
> missions nécessitant une action ; notifications et alertes importantes.

### §9.3 Gestion des missions

> liste des missions affectées ; détail d'une mission ; acceptation/refus
> selon les règles ; consultation du lieu et des consignes ; mise à jour des
> étapes autorisées ; déclaration d'un empêchement ou incident ; saisie du
> résultat ; ajout de preuves ; consultation de l'historique.

### §9.4 Preuves et incidents

> Les preuves doivent être rattachées à une mission, datées et associées à
> leur auteur ou source. Le collecteur doit pouvoir déclarer les cas
> pertinents : client absent, accès impossible, déchets non conformes,
> quantité excessive, collecte partielle, destination indisponible, refus de
> réception ou incident de sécurité.

### §9.6 Limites

> Ne pas inventer de calcul de rémunération, de tournée ou de portefeuille
> sans décision métier et spécification dédiée.

## 2. Périmètre de cette tranche

Inclus :

- route mobile authentifiée `/espace-collecteur` ;
- missions du collecteur connecté uniquement ;
- fiche mission avec lieu, créneau, catégories et consignes ;
- acceptation/refus avec motif ;
- démarrage et progression des étapes autorisées ;
- profil collecteur (zones, catégories, capacité, vérifications) en lecture ;
- états loading/vide/erreur, toasts, cibles 44 px, i18n.

Exclu / différé :

- upload de photos et signatures (M-FILES non livré) ;
- réception à destination (M06) ;
- calcul de rémunération et tournées ;
- notifications push/SMS ;
- exécution hors connexion.

## 3. Données

`collectors` (propriétaire), `collector_zones`, `collector_categories`,
`missions`, `mission_assignments`, `requests`, `addresses`, `request_categories`.

## 4. Exigences normalisées

| ID | Exigence | Critère d'acceptation |
|---|---|---|
| PWA-COL-01 | Espace authentifié | session + liaison `collectors.user_id` active |
| PWA-COL-02 | Liste des missions | uniquement les missions du collecteur |
| PWA-COL-03 | Détail mission | demande, lieu, créneau, catégories, consignes, statut |
| PWA-COL-04 | Acceptation | serveur vérifie ownership et statut |
| PWA-COL-05 | Refus | motif obligatoire, serveur vérifie ownership |
| PWA-COL-06 | Progression | seules les transitions autorisées |
| PWA-COL-07 | Profil | zones/catégories/capacité/documents en lecture |
| PWA-COL-08 | Confidentialité | aucune mission d'un autre collecteur |
| PWA-COL-09 | Pas de faux succès | statut après réponse serveur uniquement |
| PWA-COL-10 | Accessibilité/i18n | 44 px, labels, `fr.collectorApp` |

## 5. Route et API

Route : `/espace-collecteur` (distincte de `/espace-client` et `/gestion`).

API cible : `collectorApp.me`, `collectorApp.missions.listMine`,
`collectorApp.missions.byId`, `collectorApp.missions.respond`,
`collectorApp.missions.transition`.

## 6. Questions ouvertes

- Preuves photo : module M-FILES à livrer.
- Incidents détaillés : à préciser avec le référentiel.
- Réception : module M06 séparé.
- Confirmation de la route `/espace-collecteur` par le porteur.
