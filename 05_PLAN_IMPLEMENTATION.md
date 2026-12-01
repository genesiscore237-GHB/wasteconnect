# 05 — Plan d'implémentation détaillé

**Projet** : WasteConnect  
**Version** : 1.0 — 30/11/2026  
**Référence** : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` (maître), `02_REFERENTIEL_METIER.md`,
`03_SPECIFICATIONS_UX_UI.md`, `cdc.md` (annexe), charte du groupe.

> Plan maître synthétique : `PLAN-IMPLEMENTATION.md`. Ce document détaille les phases,
> livrables, dépendances et portes de validation.

---

> **Recadrages SaaS et territorial (01/12/2026)** : l'ordre ci-dessous est
> suspendu à la validation de `docs/06-RECADRAGE-SAAS.md` et
> `docs/07-RECADRAGE-TERRITORIAL.md`. La couche identité/organisations/
> activités/territoires/publications/matching doit précéder les modules métier.

## 1. Principe directeur

Construire d'abord le **socle invariant** et le **back-office**, qui permettent de
valider les règles métier et les permissions. Ensuite la **PWA collecteur**, puis
l'**application mobile client**. Chaque phase se termine par une porte GO/NO-GO,
des tests exécutés et une mise à jour de `PROGRESS.md`.

Aucune fonctionnalité hors CDC. Toute ambiguïté va dans `QUESTIONS.md`. Toute
dérogation va dans `DECISIONS.md`.

---

## 2. Phase 0 — Cadrage et fondations (en cours)

**Objectif** : rendre le projet gouvernable, identifiable et prêt à coder.

| Livrable | Statut |
|---|---|
| Dossier renommé `wasteconnect`, scope `@wasteconnect/*` | FAIT |
| Bootstrap template + CI + docs | FAIT |
| Audit `04` + plan `05` | FAIT |
| CDC maître + ADR + questions + matrice | FAIT |
| Dépôt GitHub privé + `main`/`preview` + CI verte | À faire |
| Identité Genesis (verticale, solution, tenant, jeton) | En cours |
| Maquettes des 3 espaces validées | À faire |
| Décisions métier Q-001→Q-020 | Bloqué (humain) |

**Porte P0** : docs complets, CI verte, identité Genesis préparée, décisions
structurantes identifiées. Le métier ne démarre pas avant.

---

## 3. Phase 1 — Socle + back-office

**Objectif** : disposer d'une application web sécurisée, multi-tenant, avec les
référentiels et le centre de demandes.

### 3.1 Socle invariant

| Bloc | Contenu |
|---|---|
| M-AUTH | Login, session en base, 1 session active, `tokenVersion`, verrouillage 5 échecs, TOTP, reset |
| M-RBAC | Rôles/permissions en base, `can()`, guard serveur, refus testés |
| M-TENANT | `tenant_id`, contexte serveur, RLS deny-by-default |
| M-PARAMS | Paramètres typés + historique |
| M-AUDIT | Journal ajout seul + triggérs |
| M-FILES | Upload preuves, bucket par tenant, URLs signées |
| M-HEALTH | `/api/health`, `/api/genesis/status`, centre de santé |
| M-GENESIS | Context, gates, SSO, webhooks |
| M-UI | Tokens Genesis, composants, états, toasts |
| M-I18N | `fr.json` |
| M-SEC | Headers, rate limiting, secrets, rotation |
| M-BACKUP | `pg_dump` chiffré + test de restauration |

### 3.2 Back-office

| Module | Contenu |
|---|---|
| Tableau de bord | KPI opérationnels, financiers, environnementaux |
| Demandes | Liste, filtres, fiche, qualification, devis, statuts |
| Devis/tarifs | Conditions, acceptation, refus |
| Missions | Création, affectation, réaffectation, suivi |
| Clients/organisations | Comptes, adresses, historique |
| Collecteurs/prestataires | Comptes, zones, catégories, documents |
| Points de dépôt | Destinations, capacité, réception |
| Paiements | Déclaration, rapprochement, partiels |
| Réclamations | Création, suivi, résolution |
| Rapports | Filtres, exports PDF/Excel |
| Administration | Utilisateurs, rôles, paramètres, audit |

**Porte P1** : auth/RBAC/tenant/audit testés, back-office utilisable, CI verte,
aucun 0 sur C4/C5/C7/C8/C12/C13/C14.

---

## 4. Phase 2 — PWA collecteur

**Objectif** : permettre au collecteur de traiter ses missions sur mobile.

| Bloc | Contenu |
|---|---|
| Missions | Liste, filtres, détail, acceptation/refus |
| Intervention | Démarrage, arrivée, fin, navigation |
| Preuves | Photos, horodatage, GPS si autorisé |
| Incidents | Motif, photo, clôture |
| Réception | Dépôt, réserve, refus, quantités |
| Historique | Missions passées, rémunération |
| Profil | Compte, disponibilité, documents |
| Réseau | États de perte de connexion, idempotence, pas de faux succès |

**Porte P2** : parcours collecteur complet, permissions testées, E2E mobile, preuves
persistées et consultables.

---

## 5. Phase 3 — Application mobile client

**Objectif** : permettre au client de demander, suivre et payer une collecte.

| Bloc | Contenu |
|---|---|
| Compte | Inscription, connexion, profil, adresses |
| Demande | Étapes courtes, catégories, quantité, lieu, créneau, photos |
| Devis | Réception, acceptation, refus |
| Suivi | Statuts lisibles, historique |
| Paiements | Déclaration, statut réel, reçus |
| Réclamations | Création, suivi |
| Notifications | Push/e-mail, préférences |
| PWA | Manifest, icônes, installation, caméra, GPS |

**Porte P3** : parcours client complet, E2E, accessibilité AA, pas de faux succès.

---

## 6. Phase 4 — Consolidation et pilote

- Rapports complets et rapprochement financier.
- Tests de bout en bout sur les trois espaces.
- Formation et documentation utilisateur.
- Déploiement pilote (Preview puis Production).
- Mesure des indicateurs, corrections, recette client.
- Test de restauration prouvé et sauvegardes vérifiées.

**Porte P4** : grille de conformité ≥ 61/72, aucun 0 bloquant, PV de recette signé.

---

## 7. Phase 5 — Évolutions

Hors MVP : tournées, flotte, contrats professionnels, marketplace des matières,
gestion des lots, traçabilité renforcée, intégrations institutionnelles, automatisation
et IA selon besoins validés.

---

## 8. Stratégie de test

| Niveau | Contenu |
|---|---|
| Unitaire | Règles métier pures (statuts, éligibilité, quantités, paiements) |
| Intégration | API, persistance, permissions, transactions |
| E2E | Trois espaces, parcours nominaux et cas limites |
| Sécurité | Refus par rôle, isolation tenant, URLs signées, rate limiting |
| Performance | Seuils à définir (Q-018), jeu de charge réaliste |
| Restauration | `pg_dump` + restauration sur copie temporaire, preuve datée |

Les 20 scénarios du CDC §13 et les 13 scénarios du `00_INSTRUCTIONS` §9 doivent être
exécutés et consignés. Un test écrit mais jamais lancé ne constitue pas une preuve.

---

## 9. Dépendances et décisions bloquantes

| Dépendance | Impact | Statut |
|---|---|---|
| Q-019 technologie mobile | Architecture UI | Recommandation PWA + Capacitor |
| Q-020 tenancy | Schéma/RLS/Genesis | Recommandation mono-opérateur, schéma prêt |
| Q-022 plan Genesis | Facturation | À décider |
| Q-005 catégories | Référentiel et éligibilité | À décider |
| Q-006 collecteurs/destinations | Affectation | À décider |
| Q-009/Q-011 tarifs/paiements | Devis et paiements | À décider |
| Compte Vercel + domaine | Déploiement | À décider |

---

## 10. Règles de livraison

- Après chaque commit sur `main` : push `main`, puis `main:preview`, puis
  `git fetch . main:preview`. Preuve par SHAs.
- Aucun déploiement Vercel sans validation humaine.
- Variables d'environnement d'abord sur Preview, puis Production.
- Vercel Pro avant tout usage facturé.
- Chaque phase/met à jour `PROGRESS.md`, `CHANGELOG.md` et `CONFORMITE.md`.
