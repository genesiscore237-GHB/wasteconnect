# D0 — Réclamations et incidents back-office

**Module** : Réclamations & incidents  
**Date** : 04/12/2026  
**Statut** : **VALIDÉ — GO porteur du 04/12/2026**  
**Sources** : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §10.8, §7.4, §14, §17 ; `02_REFERENTIEL_METIER.md` §11.

## 1. Extraits CDC (verbatim)

### §10.8 Support, réclamations et incidents

> - création ou réception d'un signalement ;
> - catégorie et priorité ;
> - rattachement à une demande ou mission ;
> - responsable du traitement ;
> - échanges et notes ;
> - statut et résolution ;
> - historique horodaté.

### Référentiel §11

> Signalement nécessitant un traitement. Il doit être catégorisé, rattaché
> si possible à une demande ou mission, assigné, suivi et clôturé avec un
> résultat documenté.
>
> Cycle proposé : 1. signalé ; 2. à qualifier ; 3. assigné ; 4. en
> traitement ; 5. en attente d'informations ; 6. résolu ; 7. clôturé ; 8.
> réouvert si une nouvelle information justifie une reprise.

## 2. Périmètre de cette tranche

Inclus :

- liste back-office des réclamations du tenant ;
- recherche, filtre statut et priorité ;
- affectation à un agent du tenant ;
- transitions de statut contrôlées :
  `open → qualification → assigned → in_progress ↔ waiting_info → resolved → closed` ;
- réouverture `closed → open` avec motif ;
- résolution documentée obligatoire avant `resolved`/`closed` ;
- historique horodaté par audit ;
- i18n, états loading/vide/erreur, cibles 44 px.

Différé :

- SLA, notification externe, pièces jointes ;
- incidents collecteur détaillés.

La catégorie normalisée et les notes internes sont incluses dans cette
tranche, avec migration `0008`.

## 3. Données et évolution

`complaints` existe déjà. Ajout de :
- `priority` (`low`, `normal`, `high`, `urgent`, défaut `normal`) ;
- `resolution` (texte, résultat documenté) ;
- `updated_at`.

Le rattachement `request_id` / `mission_id` / `client_id` existant est conservé.

## 4. Exigences normalisées

| ID | Exigence | Critère d'acceptation |
|---|---|---|
| RECL-BO-01 | Liste back-office | réclamations du tenant, recherche et filtres |
| RECL-BO-02 | Affectation | agent actif du tenant, auteur conservé, audit |
| RECL-BO-03 | Priorité | low/normal/high/urgent, audit |
| RECL-BO-04 | Transitions | seules les transitions autorisées |
| RECL-BO-05 | Résolution | texte obligatoire pour resolved/closed |
| RECL-BO-06 | Réouverture | closed → open avec motif |
| RECL-BO-07 | Audit/histoire | création, affectation, priorité, statut, résolution |
| RECL-BO-08 | Permissions | `complaints.read/write`, refus client |
| RECL-BO-09 | UI | `/gestion/reclamations`, états et 44 px |
| RECL-BO-10 | Catégorie normalisée | référentiel §11, valeur obligatoire |
| RECL-BO-11 | Notes internes | ajout horodaté, auteur, audit |

## 5. API

`complaints.list`, `complaints.byId`, `complaints.assign`,
`complaints.setPriority`, `complaints.setCategory`, `complaints.addNote`,
`complaints.transition`.

## 6. Questions ouvertes

- Catégories normalisées et SLA : à décider avant extension.
- Les incidents de mission restent dans le module Preuves/Incidents.
