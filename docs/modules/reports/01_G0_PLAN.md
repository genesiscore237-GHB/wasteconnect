# G0 — Plan technique Rapports

**Module** : Rapports  
**Date** : 04/12/2026  
**Statut** : **VALIDÉ — GO porteur du 04/12/2026**  
**D0** : `docs/modules/reports/00_D0_CADRAGE.md`

## 1. Décisions

- Router `reports`, permission `reports.read`.
- `days` ∈ {7, 30, 90, 0} ; `0` = tout l'historique.
- Compteurs et sommes calculés en SQL, filtrés par tenant et date de création.
- Montants déclarés et confirmés séparés.
- Quantités de réception groupées par unité ; aucune somme inter-unités.
- Aucun taux de performance sans définition validée.
- Aucune migration.

## 2. API

`reports.overview` :

```ts
{ days: 7 | 30 | 90 | 0 }
```

Retourne demandes, missions, paiements, réclamations et réceptions avec
totaux, répartitions et limites.

## 3. UI

- `/gestion/rapports`.
- Sélecteur de période.
- Cartes de synthèse + tableaux de statut.
- Bloc « Définitions et limites ».
- États loading/erreur, 44 px, i18n `fr.reports`.

## 4. Tests

- `check-reports` : totaux = somme des statuts, montants séparés,
  réclamations ouvertes ≤ total, quantités par unité.
- Build/typecheck/lint.

## 5. Hors périmètre

- Taux de réalisation/échec, SLA, clients récurrents.
- Exports PDF/Excel.
- Graphiques, prévisions et valorisation.
