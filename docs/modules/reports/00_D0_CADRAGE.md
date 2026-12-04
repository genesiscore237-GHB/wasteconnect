# D0 — Tableaux de bord et rapports

**Module** : Rapports  
**Date** : 04/12/2026  
**Statut** : **VALIDÉ — GO porteur du 04/12/2026**  
**Sources** : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §10.9, §14 ; `02_REFERENTIEL_METIER.md` §10.

## 1. Extraits CDC (verbatim)

### §10.9 Rapports

> - demandes et missions par période ;
> - taux de réalisation et d'échec selon une définition documentée ;
> - délais de prise en charge ;
> - clients récurrents ;
> - coûts et revenus uniquement si les données fiables sont disponibles ;
> - paiements déclarés et confirmés ;
> - quantités déclarées, mesurées, réceptionnées et valorisées séparément ;
> - réclamations et délais de traitement.

> Un rapport doit préciser sa période, sa définition, sa source et ses
> limites. Ne jamais assimiler automatiquement quantité collectée, quantité
> réceptionnée et quantité recyclée.

## 2. Périmètre de cette tranche

Inclus :

- tableau de bord descriptif par période (7, 30, 90 jours ou tout l'historique) ;
- compteurs de demandes, missions, paiements, réclamations et réceptions ;
- répartition par statut ;
- montants déclarés et confirmés en XAF, séparés ;
- quantités réceptionnées **par unité**, sans agrégation entre unités ;
- définitions et limites explicites dans l'écran ;
- permission `reports.read`.

Exclu / différé :

- taux de réalisation, taux d'échec, SLA et délais de prise en charge ;
- clients récurrents ;
- quantités collectées/valorisées non fiables ;
- export PDF/Excel ;
- graphiques et prévisions ;
- interprétation automatique de performance.

## 3. Exigences normalisées

| ID | Exigence | Critère d'acceptation |
|---|---|---|
| RPT-BO-01 | Période | 7/30/90 jours ou historique, affichée |
| RPT-BO-02 | Demandes/missions | total et répartition par statut |
| RPT-BO-03 | Paiements | total, déclaré et confirmé séparés |
| RPT-BO-04 | Réclamations | total et ouvertes vs terminées |
| RPT-BO-05 | Réceptions | compteurs et quantités par unité |
| RPT-BO-06 | Transparence | source, période, définition et limites affichées |
| RPT-BO-07 | Permissions | `reports.read`, refus client |
| RPT-BO-08 | UI | `/gestion/rapports`, états et 44 px |

## 4. API

`reports.overview` avec `days` (7, 30, 90 ou 0).

## 5. Hors périmètre

- KPI de performance non définis.
- Valorisation, coûts, revenus, recyclage.
- Exports et planification de rapports.
