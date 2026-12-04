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

## Module Application client (CDC §8)

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| CLI-APP-01 | Espace authentifié `/espace-client` + liaison `client_users` | CDC §8.1 | layout, `clientProcedure`, activation admin `clients.portalUsers` | `check-requests` : me, refus sans liaison, link/unlink admin, multi-client | Conforme |
| CLI-APP-02 | Accueil : demande en cours, dernier statut, historique, alertes | CDC §8.2 | `ClientHome`, `clientApp.requests.current/listMine`, `clientApp.alerts` | E2E navigateur Chrome : accueil 390 px, 0 débordement | Conforme (MVP) |
| CLI-APP-03 | Accès évident à la demande de collecte | CDC §8.2 | CTA Accueil + Mes demandes | E2E navigateur : CTA et parcours | Conforme (MVP) |
| CLI-APP-04 | Lieu existant ou nouveau (zone, quartier, repère, accès) | CDC §8.3 | `ClientRequestCreate.addressId`, `addresses.upsert`, formulaire | `check-requests` (adresse portail) + E2E 5 étapes | Conforme (backend) |
| CLI-APP-05 | Catégories actives, quantité, unité, précisions | CDC §8.3 | `clientApp.referentials`, `clientApp.requests.create` | `check-requests` ; contrats ; E2E 5 étapes | Conforme (backend) |
| CLI-APP-06 | Créneau préféré non confirmé | CDC §8.3 / Q-049 | `slotDate`, `slotWindow`, UI | `check-requests` ; E2E | Conforme (MVP) |
| CLI-APP-07 | Récapitulatif avant soumission | CDC §8.3 | étape 4/5 du formulaire | E2E navigateur : étape Vérification | Conforme (MVP) |
| CLI-APP-08 | Référence uniquement après réponse serveur | CDC §8.3 | `createRequest` retourne `reference`, succès après mutation | `check-requests` ; tests contrats ; E2E référence `DEM-…` | Conforme |
| CLI-APP-09 | Suivi : statut, dates, étapes, proposition, collecte/réception | CDC §8.4 | détail, `request_status_history`, `mission/collection/reception` en lecture | `check-requests` (historique) ; E2E détail ; dépendances modules | Conforme (MVP) |
| CLI-APP-10 | Paiement : état déclaré, jamais confirmé sans rapprochement | CDC §8.4 / Q-051 | `clientApp.payments.declare`, badge + hint | `check-requests` (déclaration + doublon refusé) ; E2E paiement | Conforme (MVP) |
| CLI-APP-11 | Proposition : montant, conditions, validité, accepter/refuser | CDC §8.4 / Q-050 | `clientApp.quotes.respond`, UI détail | `check-requests` (acceptation portail) | Conforme (backend) |
| CLI-APP-12 | Liste des demandes, filtres, état vide, détail | CDC §8.5 | `ClientRequests`, recherche + statut, `RequestRow` | E2E navigateur : liste, 0 débordement | Conforme (MVP) |
| CLI-APP-13 | Assistance/réclamation | CDC §8.5 / Q-052 | `clientApp.complaints.create/listMine`, `/aide` | `check-requests` (création + liste) ; E2E page Aide | Conforme (backend) |
| CLI-APP-14 | Profil, coordonnées, lieux, préférences, mentions | CDC §8.1 | `ClientProfile`, `profile.update`, `addresses.upsert` | `check-requests` (profil) ; E2E modification coordonnées | Conforme (MVP) |
| CLI-APP-15 | Refus serveur sans liaison / hors ownership | CDC §8 / G0 §4 | `clientProcedure`, `byId` ownership | `check-requests` A→B `NOT_FOUND`, sans liaison, multi-client | Conforme |
| CLI-APP-16 | RLS tenant + `request_status_history` | CDC §8 / G0 §4 | migration 0005, policy, `withTenant` | `check-rls` (history A↔B) | Conforme |
| CLI-APP-17 | i18n, aucun texte utilisateur en dur | CDC §8 / Q-044 | `fr.clientApp` pour l’UI | Audit UI client ; messages serveur/back-office encore en dur | **Partiel** |
| CLI-APP-18 | Aucun faux succès / statut optimiste | CDC §8 / G0 §6 | mutations serveur, invalidation après succès | E2E : référence et paiement seulement après réponse serveur | Conforme (MVP) |
| CLI-APP-19 | Accessibilité 44 px, labels, focus, clavier | CDC §8 / UX | boutons `min-h-11`, labels, focus global | E2E Chrome + axe-core WCAG 2A/AA : 0 violation sur 6 pages, 0 cible < 44 px | Conforme (MVP) |
| CLI-APP-20 | Tests unitaires, intégration, refus, E2E | CDC §8 / G0 §7 | contrats + `check-requests` + `check-rls` + E2E navigateur CI | 93 tests, intégration, E2E Chrome CI (run `47108421324`) | Conforme |

**Verdict Application client** : `EN COURS — À AUDITER CDC`. Le socle backend,
l’ownership, la RLS, l’historique append-only, la déclaration de paiement et le
parcours mobile sont prouvés (tests d’intégration + E2E Chrome local). Restent
l’audit de contraste/clavier et les états confirmés des modules
Missions/Paiements/Réception. L’E2E navigateur est désormais branché en CI.
Le module ne peut pas être déclaré `FAIT`.

---

## Module Collecteurs et prestataires

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| COL-CDC-01 | Profil lié à un utilisateur existant | CDC §5.2 / §10.5 | `collectors.user_id`, `users` | `check-collectors` création + doublon | Conforme |
| COL-CDC-02 | Catégories acceptées | CDC §5.2 | `collector_categories` | `check-collectors` catégorie invalide refusée | Conforme |
| COL-CDC-03 | Zones | CDC §5.2 | `collector_zones` | `check-collectors` | Conforme |
| COL-CDC-04 | Capacité | CDC §5.2 / §10.5 | `collectors.capacity_kg` | contrats Zod + intégration | Conforme |
| COL-CDC-05 | Disponibilité | CDC §10.5 | `collectors.availability` | contrats Zod | Conforme |
| COL-CDC-06 | Documents vérifiés | CDC §10.5 | `collectors.documents_valid` | champ serveur ; vérification documentaire à faire | **Partiel** |
| COL-CDC-07 | Activation/suspension | CDC §10.5 | `collectors.active`, `collectors.update` | intégration + fiche détail | Conforme (MVP) |
| COL-CDC-08 | Fiche + historique missions | CDC §10.5 | `collectors.byId` | intégration + fiche détail | Conforme (MVP) |
| COL-CDC-09 | Permissions serveur | CDC §10.5 | `collectors.read/write` | `check-collectors` refus client | Conforme |
| COL-CDC-10 | Audit | Charte M-AUDIT | `COLLECTOR_CREATED/UPDATED` | `check-collectors` / audit | Conforme |
| COL-CDC-11 | Pas de suppression physique | AGENTS | `active=false` | revue de code | Conforme (socle) |

**Verdict Collecteurs** : `EN COURS` — backend, liste et création livrés ; fiche
détail, édition UI et vérification documentaire à finaliser.

---

## Module Missions et affectations

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| MIS-CDC-01 | Création / planification d’une mission | CDC §6.1 / §7.4 | `missions`, `missions.assign` | `check-missions` | Conforme (back-office) |
| MIS-CDC-02 | Affectation compatible | Réf. §6 | `evaluateCollectorEligibility`, `eligibleCollectors` | `check-missions` éligible/incompatible | Conforme |
| MIS-CDC-03 | Une mission courante par demande | Réf. §6 | contrôle serveur | `check-missions` doublon refusé | Conforme |
| MIS-CDC-04 | Historique d’affectation | CDC §12 | `mission_assignments` | `check-missions` + `byId` | Conforme |
| MIS-CDC-05 | Statut de la demande après affectation | CDC §7.4 | `accepted → to_plan` + historique | `check-missions` | Conforme |
| MIS-CDC-06 | Acceptation/refus collecteur | CDC §7.3 | PWA non livrée | — | **Non commencé** |
| MIS-CDC-07 | Exécution, incidents, preuves, collecte partielle | CDC §4.7–4.9 | PWA non livrée | — | **Non commencé** |
| MIS-CDC-08 | Confidentialité des missions collecteur | CDC §17 | liste staff protégée ; PWA à faire | refus client testé | **Partiel** |
| MIS-CDC-09 | UI back-office mission | CDC §10.3 | `/gestion/missions`, panneau demande | build/typecheck | Conforme (MVP) |
| MIS-CDC-10 | Audit | Charte M-AUDIT | `MISSION_ASSIGNED` | `check-missions` | Conforme |

**Verdict Missions** : `EN COURS` — affectation back-office et éligibilité
prouvées ; PWA collecteur, exécution et preuves restent à livrer.

---

## Module PWA collecteur

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| PWA-COL-01 | Espace authentifié collecteur | CDC §9.1 | `/espace-collecteur`, `collectorProcedure` | `check-collector-app` | Conforme (MVP) |
| PWA-COL-02 | Liste des missions du collecteur | CDC §9.2 | `collectorApp.missions.listMine` | `check-collector-app` | Conforme (MVP) |
| PWA-COL-03 | Détail mission | CDC §9.3 | `collectorApp.missions.byId` | `check-collector-app` ownership | Conforme (MVP) |
| PWA-COL-04 | Acceptation/refus motivé | CDC §9.3 | `missions.respond` | `check-collector-app` acceptation ; refus UI | Conforme (MVP) |
| PWA-COL-05 | Progression | CDC §9.3 | `missions.transition` | `check-collector-app` en_route | **Partiel** |
| PWA-COL-06 | Preuves et réception | CDC §9.4–9.5 | modules M-FILES/M06 non livrés | — | **Non commencé** |
| PWA-COL-07 | Profil collecteur | CDC §9.1 | `/espace-collecteur/profil` | build/typecheck | Conforme (MVP) |
| PWA-COL-08 | Confidentialité | CDC §17 | ownership mission | `check-collector-app` | Conforme |
| PWA-COL-09 | Aucun faux succès | CDC §14 | mutations serveur | revue + intégration | Conforme (socle) |
| PWA-COL-10 | Accessibilité/i18n | UX | `fr.collectorApp`, 44 px | audit axe à ajouter | **Partiel** |

**Verdict PWA collecteur** : `EN COURS` — authentification, missions,
acceptation/refus et transitions de base livrées ; preuves, incidents et
réception restent à faire.

---

## Module Réception à destination

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| REC-01 | Réception liée à mission/destination | CDC §7.5 / §10.6 | `receptions`, `receptions.create`, `/gestion/receptions` | `check-missions` création | Conforme (MVP) |
| REC-02 | Réserve/refus motivés | Réf. §7 | validation motif | `check-missions` refus sans motif | Conforme (backend) |
| REC-03 | Quantité reçue séparée | CDC §10.9 | `receptions.quantity`, `quantity_unit` | `check-missions` 9 kg | Conforme (MVP) |
| REC-04 | Traçabilité | Charte M-AUDIT | `RECEPTION_CREATED`, mission `validated` | audit et statut mission vérifiés | Conforme (MVP) |
| REC-05 | Catégories destination | CDC §10.6 | `destination_categories`, validation serveur, `/gestion/referentiels` | `check-referentials` association ; `check-missions` destination incompatible refusée | Conforme (MVP) |
| REC-06 | Une réception par mission | D0 REC-06 | contrainte unique | `check-missions` doublon refusé | Conforme |
| REC-07 | Audit | Charte M-AUDIT | `writeAudit` | `audit_logs` vérifié dans `check-missions` | Conforme |
| REC-08 | Collecte ≠ réception | CDC §7.5 / §14 | statut réception propre | code ; parcours complet à prouver | **Partiel** |
| REC-09 | Permissions serveur | CDC §17 | `reception.write` | client refusé ; RBAC operations/destination | Conforme |
| REC-10 | UI liste/formulaire/fiche/correction | D0 REC-10 | `/gestion/receptions`, `/gestion/receptions/[id]` | `check-missions` correction ; E2E navigateur création/liste/fiche | Conforme (MVP) |

**Verdict Réception** : `EN COURS` — création, unicité, quantité, motif,
catégories destination, audit, correction et permissions livrés ; preuves et
E2E restent à faire.

---

## Module Paiements & rapprochement

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| PAY-BO-01 | Liste des paiements du tenant | CDC §10.7 | `payments.list`, `/gestion/paiements` | `check-requests` liste admin | Conforme (MVP) |
| PAY-BO-02 | Déclaration ≠ confirmation | CDC §14 | statut `declared` | `check-requests` avant rapprochement | Conforme |
| PAY-BO-03 | Rapprochement manuel | CDC §7.4 / §10.7 | `payments.reconcile` | `check-requests` `reconciled` + acteur/date | Conforme (MVP) |
| PAY-BO-04 | Pas de double rapprochement | D0 PAY-BO-04 | contrôle statut | `check-requests` refus | Conforme |
| PAY-BO-05 | Permissions | CDC §17 | `payments.read/reconcile` | RBAC + refus client | Conforme |
| PAY-BO-06 | Audit | Charte M-AUDIT | `PAYMENT_RECONCILED` | `check-requests` audit | Conforme |
| PAY-BO-07 | UI liste/action | D0 PAY-BO-07 | `/gestion/paiements` | E2E navigateur rapprochement + statut | Conforme (MVP) |
| PAY-BO-08 | Rejet motivé | Réf. §10 | `payments.reject` | `check-requests` statut failed + motif | Conforme (MVP) |
| PAY-BO-09 | Paiement partiel | Réf. §10 | `payments.partial`, `confirmed_amount_xaf` | `check-requests` montant confirmé 6000 | Conforme (MVP) |
| PAY-BO-10 | Reçu interne | D0 PAY-BO-10 | `/gestion/paiements/[id]/recu` | `payments.byId` + build | Conforme (MVP) |
| PAY-BO-11 | Export CSV | D0 PAY-BO-11 | `payments.exportCsv` | `check-requests` CSV + audit | Conforme (MVP) |

**Verdict Paiements** : `EN COURS` — déclaration client, rapprochement,
partiel, rejet motivé, reçu et export CSV prouvés ; rémunération et E2E
partiel restent à faire.

---

## Module Réclamations & incidents back-office

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| RECL-BO-01 | Liste back-office | CDC §10.8 | `complaints.list`, `/gestion/reclamations` | `check-requests` liste admin | Conforme (MVP) |
| RECL-BO-02 | Affectation | CDC §10.8 | `complaints.assign` | `check-requests` statut assigned | Conforme (MVP) |
| RECL-BO-03 | Priorité | CDC §10.8 | `complaints.setPriority` | `check-requests` priorité high | Conforme (MVP) |
| RECL-BO-04 | Transitions | Réf. §11 | domaine `complaints`, `complaints.transition` | tests domaine + intégration | Conforme (MVP) |
| RECL-BO-05 | Résolution obligatoire | Réf. §11 | validation serveur | `check-requests` refus sans résolution | Conforme |
| RECL-BO-06 | Réouverture motivée | Réf. §11 | validation serveur | `check-requests` refus sans motif | Conforme |
| RECL-BO-07 | Audit | Charte M-AUDIT | `COMPLAINT_*` | `check-requests` audit | Conforme |
| RECL-BO-08 | Permissions | CDC §17 | `complaints.read/write` | `check-requests` refus client | Conforme |
| RECL-BO-09 | UI | D0 RECL-BO-09 | `/gestion/reclamations` | E2E navigateur prise en charge → clôture | Conforme (MVP) |
| RECL-BO-10 | Catégorie normalisée | CDC §10.8 | `complaints.category`, `setCategory`, UI | `check-requests` catégorie security_damage | Conforme (MVP) |
| RECL-BO-11 | Notes internes | CDC §10.8 | `complaints.notes`, `addNote`, UI | `check-requests` note auteur/date | Conforme (MVP) |

**Verdict Réclamations** : `EN COURS` — traitement back-office, affectation,
priorité, catégorie, notes, cycle de vie, résolution et E2E prouvés ; SLA,
pièces jointes et incidents collecteur restent à faire.

---

## Module Notifications in-app

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| NOTIF-01 | Destinataires portail du client | CDC §11 | `client_users`, `notifyClientPortal` | `check-collector-app`, `check-requests` | Conforme (MVP) |
| NOTIF-02 | Mission acceptée | CDC §11 | `mission_accepted` | `check-collector-app` | Conforme |
| NOTIF-03 | Réception | CDC §11 | `reception_recorded` | `check-missions` notification de réception | Conforme |
| NOTIF-04 | Paiement rapproché | CDC §11 | `payment_reconciled` | `check-requests` | Conforme |
| NOTIF-05 | Réclamation | CDC §11 | `complaint_status` | `check-requests` | Conforme |
| NOTIF-06 | Isolation tenant/utilisateur | CDC §17 | `clientApp.alerts` | `check-requests` multi-client | Conforme |
| NOTIF-07 | Aucun canal externe simulé | CDC §11 | service in-app | revue de code | Conforme |
| NOTIF-08 | Pas de doublon par événement | D0 NOTIF-08 | `event_key` + index unique | `check-requests` doublon `payment_reconciled` supprimé | Conforme |

**Verdict Notifications** : `EN COURS` — notifications in-app branchées et
testées sur mission/paiement/réclamation ; réception à prouver, canaux
externes et modèles non livrés.

---

## Module Rapports

| ID | Exigence | Source | Code / données | Preuve | Statut |
|---|---|---|---|---|---|
| RPT-BO-01 | Période | CDC §10.9 | `reports.overview`, sélecteur | `check-reports` 7/30/90/0 | Conforme (MVP) |
| RPT-BO-02 | Demandes/missions | CDC §10.9 | agrégations SQL | `check-reports` totaux/statuts | Conforme (MVP) |
| RPT-BO-03 | Paiements | CDC §10.9 | montants déclarés/confirmés séparés | `check-reports` montants | Conforme (MVP) |
| RPT-BO-04 | Réclamations | CDC §10.9 | total, ouvertes, statuts | `check-reports` | Conforme (MVP) |
| RPT-BO-05 | Réceptions | CDC §10.9 | compteurs + quantités par unité | `check-reports` unités | Conforme (MVP) |
| RPT-BO-06 | Transparence | CDC §10.9 | définitions/limites affichées | UI + revue | Conforme (MVP) |
| RPT-BO-07 | Permissions | CDC §17 | `reports.read` | RBAC + modules | Conforme |
| RPT-BO-08 | UI | D0 RPT-BO-08 | `/gestion/rapports` | build/typecheck | Conforme (MVP) |

**Verdict Rapports** : `EN COURS` — compteurs descriptifs et période livrés ;
taux de performance, SLA, valorisation et exports restent à définir.

---

## Modules à venir

| Module | D0 requis | Statut |
|---|---|---|
| Application mobile client | `docs/modules/client-app/00_D0_CADRAGE.md` | **D0/G0 validés — implémentation en cours** |
| Collecteurs & prestataires | `docs/modules/collectors/00_D0_CADRAGE.md` | Non commencé |
| Missions & affectations | `docs/modules/missions/00_D0_CADRAGE.md` | Non commencé |
| Preuves & réception | `docs/modules/reception/00_D0_CADRAGE.md` | **D0/G0 validés — réception en cours ; preuves différées** |
| Paiements | `docs/modules/payments/00_D0_CADRAGE.md` | **D0/G0 validés — rapprochement en cours** |
| Réclamations | `docs/modules/complaints/00_D0_CADRAGE.md` | **D0/G0 validés — traitement back-office en cours** |
| Notifications | `docs/modules/notifications/00_D0_CADRAGE.md` | **D0/G0 validés — in-app en cours ; canaux externes différés** |
| Rapports | `docs/modules/reports/00_D0_CADRAGE.md` | **D0/G0 validés — rapports descriptifs livrés** |

Aucun de ces modules ne peut être marqué `FAIT` sans D0, lignes de traçabilité et
preuves.

---

## S0 — Présentation et prototype marketplace (hors CDC métier)

> Ces lignes tracent la tranche de présentation et le prototype `/app`. Elles
> ne valent **pas** conformité CDC métier : le prototype marketplace est
> distinct de l’application client CDC §8. Voir ADR-020,
> `docs/modules/public-site/00_D0_CADRAGE.md` et
> `docs/modules/app-mobile/00_D0_CADRAGE.md`.

| ID | Exigence | Source | Code / donnée | Preuve | Statut |
|---|---|---|---|---|---|
| S0-PUB-01 | Landing `/` accessible sans session | PUB-01 | `apps/web/src/app/page.tsx` | HTTP 200 | N/A CDC — vérifié |
| S0-PUB-02 | Aucun chiffre d’activité sur `/` | PUB-17 | `page.tsx` (pillars sans chiffres) | Revue + capture | N/A CDC — vérifié |
| S0-PUB-03 | Territoire/matching expliqué | PUB-04 | section `#territoire` | Capture | N/A CDC — vérifié |
| S0-PUB-04 | Lien `/app` prototype documenté | PUB-15 | `page.tsx`, D0 app | D0 + `noindex` | N/A CDC — vérifié |
| S0-PUB-05 | Menu mobile limité au client | PUB-16 | `components/mobile-nav.tsx` | CDP clic/Échap/extérieur | N/A CDC — vérifié |
| S0-APP-01 | 6 écrans planche 1 | APP-PROTO-01 | `apps/web/src/app/app/*` | Captures | N/A CDC — vérifié |
| S0-APP-02 | 5 onglets prototype | APP-PROTO-02 | `bottom-nav.tsx` | Capture | N/A CDC — vérifié |
| S0-APP-03 | Aucun faux succès | APP-PROTO-11 | `need-form.tsx`, `proposal-form.tsx` | Texte + CDP | N/A CDC — vérifié |
| S0-APP-04 | Données fictives signalées | APP-PROTO-10 | `demo-banner.tsx`, `noindex` | Capture + HTML | N/A CDC — vérifié |
| S0-APP-05 | Aucun backend/DB/API | APP-PROTO-12 | `lib/demo.ts` | Revue de code | N/A CDC — vérifié |
| S0-DESIGN-01 | Direction planches 1-3 | ADR-020 | `09-IDENTITE-VISUELLE.md`, `03` §17 | ADR + captures | N/A CDC — vérifié |
