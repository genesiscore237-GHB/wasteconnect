# CDC-TRACEABILITY.md — Traçabilité des exigences métier

> **Règle** : un module ne peut être `FAIT` que si toutes ses lignes sont `Conforme`
> avec une preuve (test, E2E, CI). Une ligne `Partiel` ou `Non commencé` interdit
> le statut `FAIT`. Les modules futurs ajoutent leurs lignes après leur D0.

Légende : `Conforme` · `Partiel` · `Non conforme` · `Non commencé` · `N/A`.

---

## Module Clients

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| CLI-CDC-01 | 6 types CDC | `cdc.md` §5.9 | `CLIENT_TYPES`, `clients.type`, UI | `packages/contracts/tests/clients.test.ts` | Conforme |
| CLI-CDC-02 | Immeuble (référentiel) | Réf. §4.2 | `CLIENT_TYPES` | idem | Conforme |
| CLI-CDC-03 | Nom / raison sociale obligatoire | cdc §3.10 | `clientCreateSchema`, `clients.name` | tests contrats + UI | Conforme |
| CLI-CDC-04 | Téléphone obligatoire | cdc §3.10 | `clientCreateSchema`, `clients.phone NOT NULL` | tests contrats + migration 0003 | Conforme |
| CLI-CDC-05 | E-mail facultatif | cdc §3.10 | `clientCreateSchema`, `clients.email` | tests contrats | Conforme |
| CLI-CDC-06 | Préférence de notification | cdc §3.10 | `notification_preference`, UI | tests contrats + UI | Conforme (stockage) |
| CLI-CDC-07 | Adresses multiples | cdc §5.9 | `addresses`, fiche client | `check-requests`, E2E | Conforme |
| CLI-CDC-08 | Zone de service | Réf. §4.3 | `addresses.zone_id`, UI | `check-requests` | Conforme |
| CLI-CDC-09 | Repère / accès / contact sur place | Réf. §4.3 | `addresses.*`, UI | `check-requests` | Conforme |
| CLI-CDC-10 | Contacts multiples + principal | cdc §5.9 | `client_contacts`, UI | `check-requests` | Conforme |
| CLI-CDC-11 | Créer/modifier/consulter/désactiver | cdc §5.9 | routers `clients.*`, `active` | `check-referentials`/`check-requests`, E2E | Conforme |
| CLI-CDC-12 | Liste : recherche + filtres type/statut/zone + compteurs | UX §6.7 | `clients.list`, UI | E2E pages | Conforme |
| CLI-CDC-13 | Fiche : identité, lieux, demandes, historique, statut | UX §6.7 | `/gestion/clients/[id]` | E2E | Conforme |
| CLI-CDC-14 | Paiements/réclamations dans la fiche | UX §6.7 | Non livré — note dans la fiche | — | **Partiel** |
| CLI-CDC-15 | Documents contractuels | cdc §5.9 | Module fichiers non livré | — | **Non commencé** |
| CLI-CDC-16 | Snapshot client/adresse dans la demande | Réf. §4.2 | colonnes snapshot, UI | `check-requests` | Conforme |
| CLI-CDC-17 | Organisations multi-utilisateurs | cdc §3.10 | `client_users` (table), portail non livré | — | **Partiel / évolution** |

**Verdict Clients** : `CONFORME CDC` sur le périmètre MVP, avec deux évolutions
explicitement hors périmètre (paiements/réclamations, documents, multi-utilisateurs).

---

## Module Demandes / Devis

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| DEM-CDC-01 | Création d'une demande | cdc §3.4 | `requests.create`, UI | `check-requests`, E2E | Conforme (back-office) |
| DEM-CDC-02 | Quantité estimée + unité | cdc §3.4 | `estimated_quantity`, `quantity_unit` | `check-requests` | Conforme |
| DEM-CDC-03 | Localisation / zone / accès | cdc §3.4 / Réf. §4.3 | `addresses`, snapshot | `check-requests` | Conforme |
| DEM-CDC-04 | Date et créneau | cdc §3.4 | `slot_date`, `slot_window` | `check-requests` | Conforme (socle) |
| DEM-CDC-05 | Photos et précisions | cdc §3.4 | Non livré (Q-033) | — | **Non commencé** |
| DEM-CDC-06 | Récapitulatif + confirmation serveur | cdc §3.4 | détail demande | `check-requests` | Conforme |
| DEM-CDC-07 | Cycle de vie / transitions serveur | Réf. §5 | `canTransitionRequest`, router | tests domaine + `check-requests` | Conforme |
| DEM-CDC-08 | Devis / proposition tarifaire | cdc §3.6 | `quotes`, `createQuote` | `check-requests` | Conforme |
| DEM-CDC-09 | Acceptation / refus du devis | cdc §3.6 | `respondQuote` | `check-requests` | Conforme (assisté) |
| DEM-CDC-10 | Annulation / historique | Réf. §12 | Transition `cancelled` existe ; UI/raison à compléter | tests domaine | **Partiel** |

**Verdict Demandes/Devis** : `CONFORME CDC` sur le socle back-office ; photos,
annulation complète et portail client sont hors périmètre actuel.

---

## Socle transverse — Auth / RBAC

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| AUTH-CDC-01 | Cumul de plusieurs rôles | CDC §5.6 | `users.role` + `user_roles` lus par `loadAuthorization` | `check-rbac` (client+support) | Conforme |
| AUTH-CDC-02 | RBAC lu en base au runtime | Charte §5 / AUTH-06 | `permissionProcedure` sur `role_permissions` | `check-rbac` (retrait de permission) | Conforme |
| AUTH-CDC-03 | Refus serveur par rôle testé | Charte §5 | `permissionProcedure` | `check-rbac` | Conforme |

**Verdict Auth/RBAC** : cumul de rôles, permissions en base, refus serveur et
RLS des tables de liaison conformes (P1d.4, preuve `docs/VALIDATION-DB-2026-12-01.md`).

---

## Modules à venir

| Module | D0 requis | Statut |
|---|---|---|
| Collecteurs & prestataires | `docs/modules/collectors/00_D0_CADRAGE.md` | Non commencé |
| Missions & affectations | `docs/modules/missions/00_D0_CADRAGE.md` | Non commencé |
| Preuves & réception | `docs/modules/reception/00_D0_CADRAGE.md` | Non commencé |
| Paiements | `docs/modules/payments/00_D0_CADRAGE.md` | Non commencé |
| Réclamations | `docs/modules/complaints/00_D0_CADRAGE.md` | Non commencé |
| Notifications | `docs/modules/notifications/00_D0_CADRAGE.md` | Non commencé |
| Rapports | `docs/modules/reports/00_D0_CADRAGE.md` | Non commencé |

Aucun de ces modules ne peut être marqué `FAIT` sans D0, lignes de traçabilité et
preuves.
