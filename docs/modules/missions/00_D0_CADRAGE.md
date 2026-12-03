# D0 — Missions et affectations

**Module** : Missions et affectations  
**Date** : 03/12/2026  
**Statut** : **VALIDÉ — GO porteur du 03/12/2026 pour le jalon Collecteurs/Missions**  
**Sources** : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §6.1, §7.3, §7.4, §10.3, §17 ; `02_REFERENTIEL_METIER.md` §6–§7.

## 1. Extraits CDC (verbatim)

### §6.1 Missions

> Acceptation/refus, progression, résultat et motifs d'échec.

### §7.3 Parcours collecteur

> Le collecteur consulte les missions qui lui sont affectées. Il accepte ou
> refuse la mission selon les règles applicables ; un refus peut nécessiter un
> motif. Il démarre l'intervention, enregistre les étapes autorisées, indique
> le résultat et transmet la mission pour vérification ou clôture.

### §7.4 Parcours exploitation

> Il identifie les collecteurs éligibles. Il affecte la mission et enregistre
> la justification lorsque nécessaire. Il suit l'acceptation et l'exécution.
> Il traite les incidents ou réaffectations autorisées.

### §10.3 Centre des missions et affectations

> Liste et détail des missions ; recherche de collecteurs compatibles ;
> contrôle des catégories, zones, capacités et statuts ; affectation et
> réaffectation avec motif si nécessaire ; suivi de l'acceptation ; suivi des
> étapes ; traitement des échecs, retards et missions partielles.
>
> Une affectation ne doit pas être possible si les règles d'éligibilité
> l'interdisent.

### §17 Scénarios concernés

> Prestataire incompatible : l'affectation à un collecteur non éligible est
> bloquée.
>
> Client absent : le résultat est enregistré comme échec avec motif ; la
> collecte n'est pas déclarée réalisée.
>
> Confidentialité : un collecteur ne peut consulter les missions privées d'un
> autre collecteur sans permission explicite.

## 2. Données

`missions` : `request_id`, `collector_id`, `destination_id`, `status`,
`scheduled_at`, `started_at`, `ended_at`, audit.

`mission_assignments` : historique des affectations, statut, motif,
`assigned_at`, `responded_at`.

`collection_results`, `proofs`, `receptions` restent hors de ce D0 (Réception).

## 3. Exigences normalisées

| ID | Exigence | Critère d'acceptation |
|---|---|---|
| MIS-01 | Création/planification d'une mission | demande acceptée ou à planifier, date d'intervention |
| MIS-02 | Affectation compatible | collecteur actif, documents valides, disponibilité, catégorie, zone, capacité |
| MIS-03 | Une mission courante par demande | refus si mission active existante |
| MIS-04 | Historique d'affectation | ligne `mission_assignments`, audit |
| MIS-05 | Statuts contrôlés | transitions `MISSION_TRANSITIONS` uniquement |
| MIS-06 | Refus/réaffectation | motif obligatoire, traçable |
| MIS-07 | Confidentialité collecteur | un collecteur ne voit que ses missions |
| MIS-08 | Pas de faux résultat | collecte/réception restent distinctes |
| MIS-09 | Permissions | staff : lire/affecter ; collecteur : ses missions seulement |
| MIS-10 | UI back-office | liste/détail, affectation depuis la demande ou le centre missions |

## 4. Permissions

- `missions.read` : lecture des missions autorisées.
- `missions.assign` : affectation staff.
- `missions.execute` : progression par le collecteur (PWA, hors UI back-office).
- Les listes staff exigent en plus un accès back-office.

## 5. UI

- `/gestion/missions` : liste, filtres statut/collecteur, état vide.
- `/gestion/demandes/[id]` : panneau d'affectation avec collecteurs éligibles,
  date et motif.
- La fiche mission détaille l'affectation et les données de suivi.
- Aucun bouton de collecte/réception avant les modules correspondants.

## 6. Questions ouvertes

- Q-006 : liste réelle des collecteurs/destinations.
- Q-012 : preuves exigées.
- La réaffectation et les incidents seront précisés avec la PWA collecteur.
