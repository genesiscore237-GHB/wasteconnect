# G0 — Plan technique Réclamations back-office

**Module** : Réclamations & incidents  
**Date** : 04/12/2026  
**Statut** : **VALIDÉ — GO porteur du 04/12/2026**  
**D0** : `docs/modules/complaints/00_D0_CADRAGE.md`

## 1. Décisions

- Router `complaints` ; le client garde `clientApp.complaints`.
- Ajout de `priority`, `resolution`, `updated_at` à `complaints`.
- Statuts : `open`, `qualification`, `assigned`, `in_progress`,
  `waiting_info`, `resolved`, `closed`.
- Transitions dans `packages/domain` (pure, testée).
- Résolution obligatoire pour `resolved` et `closed`.
- Affectation à un utilisateur actif du tenant ; `assignedTo` conservé.
- Audit de chaque mutation.
- Aucune discussion/note multiple dans cette tranche.

## 2. Migration

`0006` : ajout des colonnes `priority`, `resolution`, `updated_at` et index
`complaints_tenant_priority_idx`.

## 3. API

| Procédure | Permission | Règle |
|---|---|---|
| `complaints.list` | `complaints.read` | tenant, tri date desc |
| `complaints.byId` | `complaints.read` | tenant |
| `complaints.assign` | `complaints.write` | utilisateur actif du tenant |
| `complaints.setPriority` | `complaints.write` | enum priorité |
| `complaints.transition` | `complaints.write` | domaine + résolution |

## 4. UI

- `/gestion/reclamations` : recherche, filtres statut/priorité, cartes.
- Actions : prendre en charge, priorité, résolution, clôture, réouverture.
- Résolution saisie dans un formulaire inline ; toast et invalidation.
- 44 px, focus, labels, i18n `fr.complaintsAdmin`.

## 5. Tests

- Domaine : transitions autorisées/interdites.
- Contrats : priorité, affectation, transition, résolution.
- Intégration : liste admin, affectation, priorité, résolution, audit,
  refus client.
- UI : build/typecheck + E2E Chrome admin (prise en charge → clôture).
- CI : volet réclamations dans `check-requests`, `check:e2e-complaint`.

## 6. Hors périmètre

- Catégories normalisées, SLA, notes multiples, pièces jointes.
- Incidents collecteur et notifications externes.
