# G0 — Plan technique Réception à destination

**Module** : Réception à destination  
**Date** : 03/12/2026  
**Statut** : **VALIDÉ — GO porteur du 03/12/2026**  
**D0** : `docs/modules/reception/00_D0_CADRAGE.md`

## 1. Décisions

- Réutiliser `receptions`, `missions`, `destinations`, `destination_categories`.
- Une seule réception par mission (`receptions_tenant_mission_uq`).
- La réception ne modifie pas implicitement la collecte ; elle a son statut.
- Une réception reçue peut valider la mission si son statut est compatible.
- La quantité reçue est séparée de la quantité collectée.
- Le motif est requis pour une réserve ou un refus.
- Audit de la réception.
- Pas de fichier binaire dans ce jalon (M-FILES).

## 2. API

| Procédure | Permission | Détail |
|---|---|---|
| `receptions.list` | `reception.write` | liste, filtre statut/destination |
| `receptions.byId` | `reception.write` | fiche mission/destination |
| `receptions.create` | `reception.write` | mission, destination, statut, quantité |
| `receptions.update` | `reception.write` | correction contrôlée, sans annulation d’une réception confirmée |

## 3. Règles

- Mission du tenant, statut `collected`, `to_verify` ou `validated`.
- Destination active du tenant avec au moins une catégorie acceptée et
  catégories compatibles avec la mission.
- Quantité positive ou vide selon statut.
- `received_with_reserve` et `refused` exigent un motif.
- Une réception reçue passe la mission à `validated` si elle était `to_verify`
  ou `collected` ; cette transition est auditée.
- Une réception refusée ne valide pas la mission.
- Une réception confirmée ne peut pas être repassée en attente ou en refus ;
  seules les corrections de quantité, motif ou destination sont permises.

## 4. Écrans

- `/gestion/receptions` : liste, formulaire de création, état vide.
- `/gestion/receptions/[id]` : fiche détaillée et correction.
- Accès depuis une mission ou une demande : différé.
- États loading/erreur/succès, 44 px sur mobile.

## 5. Tests

- Contrats réception.
- Intégration : création, doublon, motif, catégories, audit, correction,
  refus client.
- UI : build/typecheck + E2E Chrome admin (création, liste, fiche).
- CI : volet réception dans `check-missions`, `check:e2e-reception`.

## 6. Hors périmètre

- Upload de preuve, photos, signature.
- Calcul de valorisation/rémunération.
- Réception automatique par le collecteur.
