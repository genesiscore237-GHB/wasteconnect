# G0 — Plan technique Collecteurs et prestataires

**Module** : Collecteurs et prestataires  
**Date** : 03/12/2026  
**Statut** : **VALIDÉ — GO porteur du 03/12/2026**  
**D0** : `docs/modules/collectors/00_D0_CADRAGE.md`

## 1. Décisions

- Réutiliser le schéma `collectors`, `collector_categories`, `collector_zones`.
- Rattacher un utilisateur existant du tenant ; pas de création de compte
  publique dans ce module.
- Mono-profil par utilisateur (`collectors_tenant_user_uq`).
- Aucune suppression physique ; suspension par `active=false`.
- Les catégories et zones doivent être actives au moment de l'écriture.
- Permissions existantes : `collectors.read`, `collectors.write`.
- Audit de toutes les mutations via `writeAudit`.

## 2. API

| Procédure | Permission | Détail |
|---|---|---|
| `collectors.list` | `collectors.read` | recherche nom/e-mail, filtres statut/disponibilité |
| `collectors.byId` | `collectors.read` | fiche + zones + catégories + missions |
| `collectors.create` | `collectors.write` | e-mail utilisateur existant, catégories/zones |
| `collectors.update` | `collectors.write` | statut, capacité, disponibilité, documents, catégories/zones |
| `collectors.toggle` | `collectors.write` | suspendre/réactiver avec audit |

Un collecteur ne peut pas accéder à ces procédures : le back-office est réservé
aux rôles staff.

## 3. Validation

- `capacityKg` : nombre positif ou vide.
- `availability` : `available`, `unavailable`, `busy`.
- Catégories/zones : IDs appartenant au tenant et actifs.
- Unicité : un utilisateur = un collecteur.
- Toute mutation d'un collecteur inconnu renvoie `NOT_FOUND`.
- Les IDs d'un autre tenant sont refusés par RLS + filtre tenant.

## 4. Écrans

- Liste `/gestion/collecteurs`.
- Fiche `/gestion/collecteurs/[id]`.
- Formulaire de création : e-mail utilisateur, capacité, disponibilité,
  documents valides, catégories, zones.
- États loading, vide, erreur, succès, recherche, filtre.
- Aucun bouton sans action.

## 5. Tests

- Unitaires contrats : schémas collecteur.
- Intégration : création, doublon, mise à jour, catégorie/zone invalides,
  audit, refus client, isolation tenant.
- UI : build/typecheck + smoke back-office.
- CI : `modules:check` étendu à `check-collectors`.

## 6. Hors périmètre

- Création de compte utilisateur et mot de passe.
- PWA collecteur, missions, preuves, réception.
- Documents binaires et vérification documentaire.
- Optimisation de tournées et rémunération.
