# D0 — Paiements et rapprochement manuel

**Module** : Paiements & rapprochement  
**Date** : 03/12/2026  
**Statut** : **VALIDÉ — GO porteur du 03/12/2026**  
**Sources** : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §7.4, §10.7, §14, §17 ; `02_REFERENTIEL_METIER.md` §10.

## 1. Extraits CDC (verbatim)

### §7.4 Parcours — Agent d'exploitation

> Il enregistre ou rapproche le paiement.

### §10.7 Paiements

> - enregistrement d'un paiement ;
> - mode et référence ;
> - montant et devise ;
> - date et auteur de la déclaration ;
> - état : déclaré, à vérifier, confirmé, rejeté, contesté ou autre
>   selon le référentiel ;
> - gestion des écarts.
>
> Au MVP, les paiements peuvent être enregistrés manuellement, notamment
> lorsque le règlement est effectué en espèces ou par Mobile Money en
> dehors de la plateforme. Une déclaration de paiement n'est pas une
> confirmation bancaire.

### §14 Règles transverses

> Un paiement déclaré reste non confirmé jusqu'au rapprochement.

## 2. Périmètre de cette tranche

Inclus :

- liste back-office des paiements du tenant ;
- consultation du montant, mode, référence, demande, client, statut et dates ;
- rapprochement manuel d'un paiement déclaré ;
- rejet motivé et paiement partiel avec montant confirmé ;
- audit du rapprochement, du rejet et du partiel ;
- reçu interne imprimable pour un paiement rapproché ou partiel ;
- export CSV filtré par tenant, audité ;
- permissions serveur `payments.read` / `payments.reconcile` ;
- UI responsive, états loading/vide/erreur, i18n.

Exclu / différé :

- paiement en ligne, carte et webhook bancaire ;
- reçus fiscaux/bancaires et rémunération ;
- remboursements et contestations avancées ;
- modification du montant déclaré après décision.

## 3. Exigences normalisées

| ID | Exigence | Critère d'acceptation |
|---|---|---|
| PAY-BO-01 | Liste des paiements | uniquement le tenant, recherche et filtre de statut |
| PAY-BO-02 | Déclaration ≠ confirmation | un paiement `declared` n'est pas affiché confirmé |
| PAY-BO-03 | Rapprochement | passe `declared` → `reconciled`, acteur et date conservés |
| PAY-BO-04 | Unicité d'état | un paiement déjà rapproché n'est pas re-rapproché |
| PAY-BO-05 | permissions | `payments.read` / `payments.reconcile`, refus client testé |
| PAY-BO-06 | Audit | `PAYMENT_RECONCILED` écrit et vérifié |
| PAY-BO-07 | UI | `/gestion/paiements`, états et cibles 44 px |
| PAY-BO-08 | Rejet motivé | `declared` → `failed`, motif obligatoire, audit |
| PAY-BO-09 | Paiement partiel | montant confirmé < déclaré, statut `partial`, audit |
| PAY-BO-10 | Reçu interne | page imprimable, mention non fiscale |
| PAY-BO-11 | Export CSV | tenant, colonnes explicites, audit |

## 4. API

`payments.list`, `payments.byId`, `payments.exportCsv`, `payments.reconcile`,
`payments.partial`, `payments.reject`.
Le client continue d'utiliser `clientApp.payments.declare`, qui ne confirme
jamais le paiement.

## 5. Hors périmètre

- Encaissement réel ou intégration bancaire.
- Rapprochement automatique.
- Reçus fiscaux/bancaires, rémunération collecteur.
- Remboursements et contestations avancées.
