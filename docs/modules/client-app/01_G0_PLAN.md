# G0 — Plan technique de l’application mobile client

**Module** : Application mobile client (CDC §8)

**Date** : 03/12/2026

**Statut** : **VALIDÉ — GO porteur du 03/12/2026**
(implémentation en cours ; D0 validé)

**D0** : `docs/modules/client-app/00_D0_CADRAGE.md`

---

## 1. Décisions techniques structurantes

| Sujet | Choix proposé | Justification |
|---|---|---|
| Route | `/espace-client` | Séparer le produit client du prototype marketplace `/app` |
| Auth | NextAuth existant, session DB | Ne pas dupliquer `M-AUTH` |
| Autorisation | `clientProcedure` + `client_users` + permission | Double contrôle : rôle + appartenance |
| Tenant | `app.tenant_id` dans chaque transaction | RLS existante |
| Données | Tables `requests`, `addresses`, `quotes` | Réutiliser le socle |
| Création | Service partagé back-office/client | Éviter deux logiques de création |
| Suivi | Nouvelle table `request_status_history` | Le CDC exige un historique fiable |
| Paiement | Lecture seule / état déclaré | Module Paiements non livré |
| Assistance | Router `complaints` client | Table existante, routeur à créer |
| i18n | `fr.clientApp` | Package existant |
| UI | 4 onglets CDC | Accueil, Mes demandes, Aide, Profil |

---

## 2. Routes

| Route | Écran | Auth |
|---|---|---|
| `/espace-client` | Accueil : demande en cours, historique récent, alertes | client |
| `/espace-client/demandes` | Mes demandes + filtres | client |
| `/espace-client/demandes/nouvelle` | Demande en 5 étapes | client |
| `/espace-client/demandes/[id]` | Détail et suivi | client propriétaire |
| `/espace-client/demandes/[id]/devis` | Proposition : accepter/refuser | client propriétaire |
| `/espace-client/aide` | Aide / réclamation | client |
| `/espace-client/profil` | Profil, lieux, préférences | client |

Le layout `/espace-client` exige une session et une liaison `client_users`.
Aucune route enfant ne doit être accessible sans ce guard.

---

## 3. API cible

### 3.1 Procédures client

| Procédure | Permission | Règle d’accès |
|---|---|---|
| `client.requests.current` | `requests.read` | client de la session |
| `client.requests.listMine` | `requests.read` | client de la session |
| `client.requests.byId` | `requests.read` | `request.clientId ∈ clients(user)` |
| `client.requests.create` | `requests.create` | `clientId` dérivé serveur, jamais du client |
| `client.requests.cancel` | `requests.create` (ou permission dédiée) | statut autorisé seulement |
| `client.quotes.respond` | `quotes.accept` | devis d’une demande du client |
| `client.me` (profil.get) | session + liaison | client de la session |
| `client.profile.update` | `client.profile.update` | téléphone, e-mail et préférence seulement |
| `client.addresses.list` | `requests.read` | adresses du client |
| `client.addresses.upsert` | `requests.create` | adresse du client |
| `client.payments.declare` | `payments.declare` | paiement déclaré, jamais rapproché |
| `client.complaints.create` | `complaints.write` | demande du client |
| `client.complaints.listMine` | `complaints.write` | client de la session |

### 3.2 Schémas

- `clientRequestCreateSchema = requestCreateSchema.omit({ clientId: true })`
  avec catégories actives, quantité, adresse, créneau.
- Le serveur dérive `clientId` depuis `client_users` et refuse toute valeur
  fournie par le client.
- `clientQuoteDecisionSchema` réutilise `quoteDecisionSchema` mais vérifie
  l’appartenance du devis.
- Aucune mutation client ne peut changer le statut hors transitions
  autorisées.

### 3.3 Service partagé

Extraire la création de demande dans un service serveur
(`apps/web/src/server/services/requests.ts`) utilisé par :

- `requests.create` back-office ;
- `client.requests.create`.

Le service conserve : validation client actif, catégories actives, zone,
snapshot adresse, référence, audit, transaction.

---

## 4. Autorisation et RLS

### `clientProcedure`

```text
session → user
permission(s) → RBAC DB
client_users → clientId(s)
resource.clientId ∈ clientId(s)
tenant → app.tenant_id
```

- Refus `UNAUTHORIZED` sans session.
- Refus `FORBIDDEN` sans permission.
- Refus `FORBIDDEN` si l’utilisateur n’est pas lié au client.
- Refus `NOT_FOUND` si la ressource appartient à un autre client/tenant.
- Aucune confiance au `clientId` d’entrée.

### RLS

- Continuer `app.tenant_id` par transaction.
- Vérifier que le rôle runtime n’a pas `BYPASSRLS`.
- Tester un client A qui tente de lire la demande du client B : refus.
- Tester un autre tenant : refus.

---

## 5. Schéma / migration

### Nécessaire avant le suivi complet

Nouvelle table append-only :

```text
request_status_history
- id
- tenant_id
- request_id
- from_status
- to_status
- actor_id
- reason
- visible_to_client
- created_at
```

- Écrite dans la même transaction que la transition.
- Lecture client limitée à `visible_to_client = true`.
- Aucune suppression.

### À ne pas créer maintenant

- Photos de demande : Q-033 non tranchée.
- Modèle de paiement client complet : dépend du module Paiements.
- Missions/preuves/réception : modules dépendants.
- Notifications externes : Q-015.

### Migrations

- Migration append-only Drizzle.
- Pas de backfill imaginaire : l’historique commence à la mise en service.
- Test sur base jetable PostgreSQL + rôle non-superuser.

---

## 6. Écrans et composants

| Écran | Composants | États |
|---|---|---|
| Accueil | `ClientHome`, `CurrentRequestCard`, `RecentRequests`, `AlertCard` | chargement, vide, demande en cours, erreur |
| Mes demandes | `RequestList`, `RequestFilters`, `EmptyState` | chargement, vide, filtré |
| Nouvelle demande | `RequestStepper`, `AddressPicker`, `CategoryPicker`, `QuantityField`, `SlotField`, `RequestSummary` | étape 1–5, validation, soumission, erreur |
| Détail | `RequestStatusTimeline`, `QuoteCard`, `MissionCard`, `PaymentStatus`, `AssistanceLink` | statut, proposition, collecte/réception, paiement |
| Proposition | `QuoteSummary`, `AcceptQuote`, `RefuseQuote` | chargement, envoyé, accepté/refusé, erreur |
| Aide | `ComplaintForm`, `ComplaintList` | module prêt / état « à venir » |
| Profil | `ProfileForm`, `AddressList`, `Preferences`, `LegalInfo` | lecture, édition, succès, erreur |

Règles : 4 onglets, 44 px, labels, focus, i18n, pas de faux succès, pas de
statut optimiste.

---

## 7. Tests

| Niveau | Tests |
|---|---|
| Domaine | transitions, états, quantité, éligibilité |
| Contrats | schémas client, refus `clientId` fourni |
| Intégration | création demande, référence, quote, ownership |
| RBAC | client autorisé, client non lié refusé, autre tenant refusé |
| RLS | A↔B, rôle non-superuser |
| UI | étapes, erreurs, états vides, acceptation/refus |
| E2E | login → demande → référence → suivi → devis |
| i18n | aucun texte en dur |
| Accessibilité | 44 px, focus, clavier, contraste |

---

## 8. Risques

| Risque | Parade |
|---|---|
| Fuite inter-client | guard ownership + tests A↔B |
| `clientId` falsifié | dérivation serveur uniquement |
| Statut affiché avant confirmation | mutations serveur + invalidate |
| Devis accepté deux fois | transition + transaction |
| Paiement affiché comme confirmé | état déclaré uniquement |
| Missions non prêtes | afficher « à venir », pas de faux suivi |
| Multi-client utilisateur | mono-client au pilote |
| Photos non validées | exclure du MVP |
| Route `/app` confondue | `/espace-client` distinct |

---

## 9. Porte G0

- [x] Routes et fichiers.
- [x] API et permissions.
- [x] Guards et RLS.
- [x] Migration envisagée.
- [x] Tests prévus.
- [x] Risques identifiés.
- [x] **D0 validé par le porteur (03/12/2026).**
- [x] **G0 validé par le porteur (03/12/2026).**
- [x] Code démarré après ces deux validations.

> **Écart de nommage tRPC** : le router est exposé sous `clientApp`
> (`api.clientApp.*`) et non `client`, car `client` entre en collision avec une
> propriété interne de tRPC. Les procédures et règles d’accès restent celles du
> G0. Décision consignée dans `DECISIONS.md` (ADR-021).
