# D0 — Cadrage CDC du module Clients

**Module** : Clients & organisations  
**Date** : 30/11/2026  
**Statut** : D0 rétroactif — **à valider par le porteur**  
**Sources lues** : `cdc.md` §3.10, §5.9 ; `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §5.1 ;
`02_REFERENTIEL_METIER.md` §4.2, §4.3 ; `03_SPECIFICATIONS_UX_UI.md` §6.7.

> Règle : ce document est produit **avant** le code d'un module. Le code ne commence
> qu'après validation D0 (ou décision explicite de continuer sur les parties non bloquées).

---

## 1. Extraits CDC (verbatim)

### 1.1 Types de clients — `cdc.md` §5.9

> « Créer, modifier, consulter et désactiver des comptes selon les permissions.
> Types :
> - Particulier.
> - Ménage.
> - Commerce.
> - Entreprise.
> - Organisation.
> - Institution.
>
> Chaque compte peut comporter plusieurs lieux de collecte lorsque nécessaire.
>
> Conserver :
> - Coordonnées.
> - Contacts.
> - Adresses.
> - Historique des demandes.
> - Historique des paiements.
> - Réclamations.
> - Documents contractuels éventuels. »

### 1.2 Type configurable — `02_REFERENTIEL_METIER.md` §4.2

> « Le type précis de client (ménage, particulier, commerce, entreprise, immeuble,
> institution) doit être configurable ou modélisé selon les capacités existantes et
> le périmètre réellement activé. »

### 1.3 Profil client — `cdc.md` §3.10

> « Informations :
> - Nom ou raison sociale.
> - Téléphone.
> - Adresse électronique facultative.
> - Type de client.
> - Adresses enregistrées.
> - Préférences de notification.
> - Historique.
> - Paramètres du compte.
>
> Pour les organisations, prévoir une évolution permettant plusieurs utilisateurs
> et plusieurs sites. »

### 1.4 Lieu de service — `02_REFERENTIEL_METIER.md` §4.3

> « Lieu où les déchets doivent être enlevés. Peut comprendre :
> - libellé/adresse libre ;
> - ville, quartier ou zone ;
> - repère ou indication d'accès ;
> - coordonnées géographiques si disponibles et autorisées ;
> - instructions d'accès ;
> - contact sur place si nécessaire.
>
> Une adresse postale complète ne doit pas être obligatoire si le contexte local ne
> le permet pas. Le minimum de précision nécessaire doit être défini pour chaque zone
> et prestation. »

### 1.5 Écran clients — `03_SPECIFICATIONS_UX_UI.md` §6.7

> « Liste : - recherche ; - filtres type/statut/zone ; - identité ; - contact ; -
> nombre de demandes ; - dernière activité ; - statut.
>
> Fiche : - identité et coordonnées ; - lieux de service ; - demandes ; - paiements
> et réclamations selon droits ; - historique ; - statut du compte. »

### 1.6 Snapshot — `02_REFERENTIEL_METIER.md` §4.2

> « Un client peut avoir plusieurs lieux de service. Les demandes doivent conserver
> un instantané des informations opérationnelles utiles au moment de leur création
> afin qu'une modification ultérieure du profil ne réécrive pas l'historique. »

---

## 2. Exigences normalisées

| ID | Exigence | Critère d'acceptation | Source |
|---|---|---|---|
| CLI-CDC-01 | Types de clients | Les 6 types CDC sont acceptés et affichés : particulier, ménage, commerce, entreprise, organisation, institution | cdc §5.9 |
| CLI-CDC-02 | Type immeuble | `immeuble` est modélisé (référentiel) et activable selon le pilote | Réf. §4.2 |
| CLI-CDC-03 | Nom / raison sociale | Champ obligatoire à la création | cdc §3.10 |
| CLI-CDC-04 | Téléphone | Champ **obligatoire** ; seul l'e-mail est explicitement facultatif | cdc §3.10 |
| CLI-CDC-05 | E-mail | Facultatif | cdc §3.10 |
| CLI-CDC-06 | Préférence de notification | Canal stocké (`email`, `sms`, `whatsapp`, `none`) | cdc §3.10 |
| CLI-CDC-07 | Adresses multiples | Plusieurs lieux par client | cdc §5.9 |
| CLI-CDC-08 | Zone de service | Chaque lieu peut être rattaché à une zone | Réf. §4.3 |
| CLI-CDC-09 | Repère / accès / contact | Repère, instructions d'accès et contact sur place | Réf. §4.3 |
| CLI-CDC-10 | Contacts | Contacts multiples + contact principal | cdc §5.9 |
| CLI-CDC-11 | Créer / modifier / consulter / désactiver | Les quatre opérations existent, avec permissions serveur | cdc §5.9 |
| CLI-CDC-12 | Liste | Recherche + filtres type/statut/zone + identité/contact + nombre de demandes + dernière activité + statut | UX §6.7 |
| CLI-CDC-13 | Fiche | Identité/coordonnées + lieux + demandes + historique + statut | UX §6.7 |
| CLI-CDC-14 | Paiements / réclamations | Affichage dans la fiche selon droits | UX §6.7 |
| CLI-CDC-15 | Documents contractuels | Conservation/consultation des documents éventuels | cdc §5.9 |
| CLI-CDC-16 | Snapshot demande | Nom/téléphone/e-mail client + adresse figés à la création | Réf. §4.2 |
| CLI-CDC-17 | Organisations multi-utilisateurs | Évolution prévue pour plusieurs utilisateurs et sites | cdc §3.10 |

---

## 3. Mapping code / données (état actuel)

| Exigence | Implémentation | Statut |
|---|---|---|
| CLI-CDC-01/02 | `CLIENT_TYPES` (7), `clients.type`, UI | Conforme |
| CLI-CDC-03/04/05 | `clientCreateSchema`, `clients.name/phone/email`, UI | Conforme |
| CLI-CDC-06 | `clients.notification_preference`, UI | Conforme (stockage ; envoi à brancher) |
| CLI-CDC-07/08/09 | `addresses`, `zone_id`, `access_instructions`, `site_contact_*` | Conforme |
| CLI-CDC-10 | `client_contacts`, UI fiche | Conforme |
| CLI-CDC-11 | Routers `clients.create/update/byId`, `active`, permissions | Conforme |
| CLI-CDC-12 | `clients.list` (agrégats), UI filtres | Conforme |
| CLI-CDC-13 | `/gestion/clients/[id]` | Conforme |
| CLI-CDC-14 | Note « à venir » dans la fiche ; modules paiements/réclamations non livrés | **Partiel** |
| CLI-CDC-15 | Module fichiers non livré | **Non commencé** |
| CLI-CDC-16 | Colonnes snapshot + test de non-réécriture | Conforme |
| CLI-CDC-17 | `client_users` existe ; portail multi-utilisateurs non livré | **Partiel / évolution** |

---

## 4. Décisions et questions

- **ADR-013** : modèle client (7 types, téléphone obligatoire, contacts, adresses,
  snapshot, organisation = type de client).
- **Q-031** : quels types activer au pilote ?
- **Q-032** : faut-il une entité `organizations` distincte du client ?
- **Q-033** : photos de demande obligatoires au MVP ?

---

## 5. Plan de tests d'acceptation

| Test | Vérifie |
|---|---|
| `packages/contracts/tests/clients.test.ts` | 7 types, 4 canaux, téléphone obligatoire, email facultatif |
| `check-requests.ts` | création client + contacts + adresse zone + snapshot + non-réécriture |
| `check-referentials.ts` | zones utilisables dans les adresses |
| E2E HTTP | `/gestion/clients`, `/gestion/clients/[id]`, création client |
| CI `db-integration` | migrations 0001→0003, seed, RLS runtime, modules |

---

## 6. Porte D0

- [ ] Extraits CDC validés par le porteur.
- [ ] Liste des 7 types validée pour le pilote.
- [ ] Champs obligatoires validés (nom, téléphone).
- [ ] Contacts/adresses/zone validés.
- [ ] Périmètre « partiel / évolution » accepté (paiements, documents, multi-users).
- [ ] Aucun code supplémentaire avant cette validation.
