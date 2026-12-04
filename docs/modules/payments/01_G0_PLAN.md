# G0 — Plan technique Paiements & rapprochement

**Module** : Paiements & rapprochement  
**Date** : 03/12/2026  
**Statut** : **VALIDÉ — GO porteur du 03/12/2026**  
**D0** : `docs/modules/payments/00_D0_CADRAGE.md`

## 1. Décisions

- Router `payments` pour le back-office ; le router client reste `clientApp`.
- Liste filtrée par tenant, avec recherche et statut.
- Rapprochement manuel : `declared` → `reconciled`, `partial` ou `failed`.
- Un partiel exige un montant confirmé inférieur au montant déclaré.
- Un rejet exige un motif.
- Aucune déclaration client n'est confirmée automatiquement.
- Audit obligatoire, acteur et date conservés.
- Migration `0009` : `confirmed_amount_xaf`, `status_reason`.
- Remboursements, reçus, exports et rémunération différés.

## 2. API

| Procédure | Permission | Règle |
|---|---|---|
| `payments.list` | `payments.read` | paiements du tenant, demande et client |
| `payments.reconcile` | `payments.reconcile` | `pending`/`declared` → `reconciled` |
| `payments.partial` | `payments.reconcile` | montant partiel < déclaré → `partial` |
| `payments.reject` | `payments.reconcile` | motif obligatoire → `failed` |
| `payments.byId` | `payments.read` | fiche/reçu |
| `payments.exportCsv` | `payments.read` | CSV tenant + audit |

## 3. UI

- `/gestion/paiements` : recherche, filtres statut, liste, export CSV.
- Boutons **Rapprocher**, **Partiel**, **Rejeter** avec confirmation.
- `/gestion/paiements/[id]/recu` : reçu interne imprimable.
- Affichage explicite des statuts et montants confirmés.
- États loading/vide/erreur, 44 px.

## 4. Tests

- Intégration : déclaration client, liste admin, rapprochement, partiel,
  rejet, reçu, export CSV, audit, double rapprochement refusé, refus client.
- Build/typecheck/lint.
- E2E Chrome admin : filtre, confirmation et statut rapproché.

## 5. Hors périmètre

- Paiement en ligne, webhooks, réconciliation automatique.
- Reçus, exports, rémunération.
- Remboursements et contestations avancées.
