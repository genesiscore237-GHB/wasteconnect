# D0 — Réception à destination

**Module** : Réception à destination  
**Date** : 03/12/2026  
**Statut** : **VALIDÉ — GO porteur du 03/12/2026**  
**Sources** : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §7.5, §9.5, §10.6, §17 ; `02_REFERENTIEL_METIER.md` §7.

## 1. Extraits CDC (verbatim)

### §7.5 Parcours — Réception à destination

> Le collecteur ou l'agent identifie la destination prévue. La réception est
> enregistrée lorsque l'information est disponible. La quantité mesurée est
> enregistrée si une mesure existe. Une preuve de réception peut être jointe.
> Un refus, un écart ou une destination alternative est documenté. La
> réception conserve son propre état.
>
> Une collecte confirmée ne signifie pas automatiquement que les déchets ont
> été réceptionnés. Une réception ne prouve pas à elle seule une valorisation
> ou un recyclage.

### §9.5 Destination

> Le système conserve la distinction entre collecte et réception.

### §10.6 Référentiel des catégories et destinations

> destinations connues et validées ; catégories acceptées par destination.

## 2. Données

`destinations` : nom, type, adresse, capacité, actif.
`destination_categories` : catégories acceptées.
`receptions` : mission, destination, statut, quantité reçue, motif de réserve,
date de réception, acteur.
`mission` : statut et destination prévue.

## 3. Exigences normalisées

| ID | Exigence | Critère d'acceptation |
|---|---|---|
| REC-01 | Réception liée à une mission | mission et destination du tenant |
| REC-02 | Statut propre | `pending`, `received`, `received_with_reserve`, `refused`, `not_set` |
| REC-03 | Quantité mesurée | valeur + unité, distincte de la quantité collectée |
| REC-04 | Réserve/refus | motif obligatoire |
| REC-05 | Catégories destination | contrôle des catégories acceptées, configuration dans le référentiel |
| REC-06 | Une réception par mission | contrainte unique |
| REC-07 | Traçabilité | audit + date/acteur |
| REC-08 | Collecte ≠ réception | aucun statut de collecte modifié implicitement |
| REC-09 | Permissions | `reception.write` ; client/collecteur sans accès back-office |
| REC-10 | UI | liste et formulaire de réception avec états |

## 4. API

`receptions.list`, `receptions.byId`, `receptions.create`, `receptions.update`.
Permission `reception.write` (admin, operations ; destination sans portail
autonome). Les destinations et missions doivent appartenir au tenant. Une
réception confirmée ne peut pas être annulée par une modification ; les
corrections restent tracées.

## 5. Hors périmètre

- Upload de preuve binaire (M-FILES).
- Calcul de valorisation, recyclage ou rémunération.
- Réception automatique depuis la PWA collecteur : la réception reste une
  opération distincte.
- Portail autonome de gestionnaire de destination : non exigé par le CDC §5.

## 6. Questions ouvertes

- Q-006 : liste réelle des destinations.
- Q-012 : preuve de réception obligatoire ou facultative.
- Q-026 : conservation des preuves.
