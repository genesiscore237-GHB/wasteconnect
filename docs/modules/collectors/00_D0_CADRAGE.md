# D0 — Collecteurs et prestataires

**Module** : Collecteurs et prestataires  
**Date** : 03/12/2026  
**Statut** : **VALIDÉ — GO porteur du 03/12/2026 pour le jalon Collecteurs/Missions**  
**Source maître** : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §5.2, §6.1, §7.4, §10.5, §17 ; `02_REFERENTIEL_METIER.md`.

> Le GO porte sur le jalon et le principe du module. Les décisions de terrain
> encore ouvertes (liste réelle des collecteurs/destinations, documents exigés)
> restent dans `QUESTIONS.md` et ne doivent pas être inventées.

## 1. Extraits CDC (verbatim)

### §5.2 Collecteur / précollecteur

> Prestataire ou intervenant chargé d'une mission de collecte. Son
> éligibilité dépend notamment des catégories de déchets acceptées, de sa
> zone, de ses capacités et des vérifications requises.

### §6.1 Collecteurs

> Profil, statut, zones, capacités, catégories acceptées et vérifications
> nécessaires.

### §7.4 Affectation

> Il identifie les collecteurs éligibles. Il affecte la mission et enregistre
> la justification lorsque nécessaire. Il suit l'acceptation et l'exécution.
> Il traite les incidents ou réaffectations autorisées.

### §10.5 Gestion des collecteurs

> fiche et coordonnées ; statut du compte ; catégories acceptées ; zones et
> capacités ; documents et vérifications nécessaires ; historique des
> missions ; incidents et résultats ; activation, suspension ou désactivation
> selon habilitation.
>
> La présence d'un profil ne constitue pas à elle seule une preuve de
> conformité ou d'autorisation.

### §17 Scénarios de recette concernés

> Prestataire incompatible : l'affectation à un collecteur non éligible est
> bloquée.
>
> Confidentialité : un collecteur ne peut consulter les missions privées d'un
> autre collecteur sans permission explicite.

## 2. Données existantes

`collectors` : `id`, `tenant_id`, `user_id`, `active`, `documents_valid`,
`availability`, `capacity_kg`, `created_at`.

`collector_categories`, `collector_zones` : associations many-to-many.
`users` : identité du collecteur ; `missions` / `mission_assignments` pour
l'historique futur.

## 3. Exigences normalisées

| ID | Exigence | Critère d'acceptation |
|---|---|---|
| COL-01 | Fiche collecteur liée à un utilisateur existant | e-mail unique dans le tenant, utilisateur actif, rôle collector |
| COL-02 | Statut du compte | activation/désactivation sans suppression physique |
| COL-03 | Catégories acceptées | uniquement des catégories actives du tenant |
| COL-04 | Zones | uniquement des zones actives du tenant |
| COL-05 | Capacité | capacité kg positive ou vide |
| COL-06 | Disponibilité | valeur contrôlée (`available`, `unavailable`, `busy`) |
| COL-07 | Documents | `documents_valid` explicite, jamais déduit d'un profil |
| COL-08 | Liste et recherche | recherche e-mail/nom, filtres statut/disponibilité |
| COL-09 | Historique | lecture des missions affectées, sans données d'un autre collecteur |
| COL-10 | Permissions | `collectors.read/write` ; collecteur non autorisé au back-office |
| COL-11 | Audit | création, modification, activation/désactivation |
| COL-12 | Pas de faux statut | aucun collecteur « validé » sans donnée serveur |

## 4. API et permissions

| Procédure | Permission | Règle |
|---|---|---|
| `collectors.list` | `collectors.read` | tenant courant, recherche/filtres |
| `collectors.byId` | `collectors.read` | tenant courant |
| `collectors.create` | `collectors.write` | utilisateur existant du tenant, liaison unique |
| `collectors.update` | `collectors.write` | catégories/zones actives, audit |

Pas de suppression physique : `active=false` pour suspendre.

## 5. Écrans

- `/gestion/collecteurs` : liste, recherche, filtres, état vide, création.
- `/gestion/collecteurs/[id]` : fiche, statut, zones, catégories, capacité,
  documents, historique des missions.
- Aucun écran PWA collecteur dans ce D0.

## 6. Questions ouvertes

- Q-006 : liste réelle des collecteurs et destinations à valider.
- Q-012 : documents/preuves obligatoires.
- Q-015/Q-016 : notifications et cartographie hors de ce module.
- La création de compte utilisateur collecteur reste une opération
  d'administration préalable ; ce module rattache un utilisateur existant.

## 7. Mapping

| Exigence | Table/champ | API | Écran | Test |
|---|---|---|---|---|
| COL-01 | `collectors.user_id`, `users` | create/byId | fiche | intégration, refus doublon |
| COL-02 | `collectors.active` | update | fiche | audit + refus client |
| COL-03 | `collector_categories` | create/update/byId | fiche | catégorie inactive refusée |
| COL-04 | `collector_zones` | create/update/byId | fiche | zone inactive refusée |
| COL-05 | `collectors.capacity_kg` | create/update | fiche | Zod |
| COL-06 | `collectors.availability` | create/update | fiche | Zod |
| COL-07 | `collectors.documents_valid` | update | fiche | audit |
| COL-08 | requête liste | list | liste | check-collectors |
| COL-09 | `missions` | byId | fiche | test d'intégration |
| COL-10 | RBAC | guards | — | refus par rôle |
| COL-11 | `audit_logs` | mutations | — | check-collectors |
| COL-12 | statuts serveur | byId | fiche | revue |
