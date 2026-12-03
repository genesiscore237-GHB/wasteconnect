# G0 — Plan technique Paiements & rapprochement

**Module** : Paiements & rapprochement  
**Date** : 03/12/2026  
**Statut** : **VALIDÉ — GO porteur du 03/12/2026**  
**D0** : `docs/modules/payments/00_D0_CADRAGE.md`

## 1. Décisions

- Router `payments` pour le back-office ; le router client reste `clientApp`.
- Liste filtrée par tenant, avec recherche et statut.
- Rapprochement manuel uniquement : `declared` → `reconciled`.
- Aucune déclaration client n'est confirmée automatiquement.
- Audit obligatoire, acteur et date de rapprochement conservés.
- Aucun changement de schéma dans cette tranche.
- Paiements partiels, rejetés, remboursés et exports différés.

## 2. API

| Procédure | Permission | Règle |
|---|---|---|
| `payments.list` | `payments.read` | paiements du tenant, demande et client |
| `payments.reconcile` | `payments.reconcile` | `pending`/`declared` → `reconciled` |

## 3. UI

- `/gestion/paiements` : recherche, filtre statut, liste.
- Bouton **Rapprocher** avec confirmation et feedback toast.
- Affichage explicite « Déclaré » vs « Rapproché ».
- États loading/vide/erreur, 44 px.

## 4. Tests

- Intégration : déclaration client, liste admin, rapprochement, audit,
  double rapprochement refusé, refus client.
- Build/typecheck/lint.
- E2E navigateur paiement à ajouter après validation de la tranche.

## 5. Hors périmètre

- Paiement en ligne, webhooks, réconciliation automatique.
- Reçus, exports, rémunération.
- Gestion des écarts partiels et contestations.
