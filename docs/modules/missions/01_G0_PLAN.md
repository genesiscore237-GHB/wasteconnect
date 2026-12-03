# G0 — Plan technique Missions et affectations

**Module** : Missions et affectations  
**Date** : 03/12/2026  
**Statut** : **VALIDÉ — GO porteur du 03/12/2026**  
**D0** : `docs/modules/missions/00_D0_CADRAGE.md`

## 1. Décisions

- Réutiliser `missions`, `mission_assignments`, `collectors`, `requests`.
- Une seule mission ouverte par demande.
- L'affectation staff est manuelle, avec liste de collecteurs éligibles.
- L'éligibilité est calculée par `evaluateCollectorEligibility` dans
  `packages/domain`, pas dans l'UI.
- Statut mission initial : `assigned`; statut d'affectation : `assigned`.
- La collecte et la réception ne sont pas exécutées dans ce module.
- Toute affectation est auditée.
- Un collecteur ne peut lire que ses missions (règle serveur, PWA ultérieure).

## 2. API

| Procédure | Permission | Détail |
|---|---|---|
| `missions.list` | `requests.read.all` | liste staff, filtres statut/collecteur |
| `missions.byId` | `requests.read.all` | mission, collecteur, demande, affectations |
| `missions.eligibleCollectors` | `missions.assign` | collecteurs compatibles + raisons |
| `missions.assign` | `missions.assign` | crée la mission et l'affectation |
| `missions.transition` | `missions.assign` | transitions staff contrôlées |
| `missions.reassign` | `missions.assign` | réaffectation motivée (phase ultérieure) |

## 3. Règles d'affectation

- Demande du tenant, statut `accepted` ou `to_plan`.
- Collecteur du tenant, actif, documents valides, disponibilité compatible.
- Catégorie de la demande incluse dans les catégories du collecteur.
- Zone de la demande incluse dans les zones du collecteur.
- Capacité suffisante si les deux valeurs existent.
- Refus explicite avec les raisons, jamais silencieux.
- Si la demande est `accepted`, la transition vers `to_plan` est enregistrée
  dans `request_status_history` dans la même transaction.

## 4. Tests

- Contrats : affectation, statuts.
- Intégration : éligibilité, affectation, doublon mission, refus client,
  audit, historique de statut.
- UI : build + smoke back-office.
- CI : `check-missions` ajouté à `modules:check`.

## 5. Hors périmètre

- PWA collecteur, acceptation/refus, exécution.
- Preuves, collecte, réception.
- Réaffectation avancée, tournées, rémunération.
- Destinations et réception : module suivant.
