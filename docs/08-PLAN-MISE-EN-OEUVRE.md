# 08 — Plan de mise en œuvre du recadrage

> **Statut** : plan actif — décisions commerciales encore ouvertes.
> **Date** : 01/12/2026.
> **Objet** : transformer la conception 04-06 en tranches implémentables, avec
> dépendances, critères d'acceptation et preuves.

---

## 1. Principes d'exécution

1. **Une seule tranche active à la fois.**
2. **Tranche verticale** : un parcours utilisable de bout en bout, pas une
   collection d'écrans vides.
3. **Aucune fausse fonctionnalité** : pas de bouton sans action, pas de donnée
   fictive présentée comme réelle.
4. **D0/G0 avant code** pour chaque module significatif.
5. **Tests exécutés** et preuves consignées avant de déclarer une tranche
   terminée.
6. **Droits serveur** : l'UI ne protège rien.
7. **Tokens Genesis** : aucune couleur/taille en dur dans les écrans.
8. **Décisions ouvertes** : les tarifs, catégories, partenaires et
   autorisations ne sont pas inventés.

---

## 2. Séquence recommandée

| Phase | Contenu | Dépendances | Critère de sortie | Statut |
|---|---|---|---|---|
| **0. Cadrage** | Valider D1→D16, T1→T15, M1→M15 ; aligner 01/02/03/05 | — | Décisions tracées | En cours |
| **1. Identité visuelle + site public + design system** | Palette écologique, design system, page de découverte, prototype d'onboarding, profils, fonctionnement, FAQ, CTA login | 0 partiel | Page publique accessible, build vert, aucun faux bouton, prototype mobile testable | **IMPLÉMENTÉ — À AUDITER** |
| **2. Comptes, organisations, activités** | Schéma, memberships, rôles par org, vérification, invitations | 1 | Un compte peut créer/rejoindre une org, changer d'activité, être vérifié | À faire |
| **3. Territoires, publications, matching** | Zones, besoins/offres, recherche, matching, intérêts, propositions | 2 | Un besoin trouve des offreurs ; une offre trouve des demandeurs | À faire |
| **4. Offres, abonnements, droits** | Catalogue, souscriptions, entitlements, paiements d'accès, expiration | 2 | Paiement confirmé → activation ; expiration → restriction | À faire |
| **5. Marché matières** | Catégories, lots, prix, propositions, accords | 3 | Lot publié, proposition, accord, pas de double vente | À faire |
| **6. Logistique, pesée, traçabilité** | Transport, pesée, réception, preuves, custody | 5 | Quantité réelle, preuve, litige traçable | À faire |
| **7. Espaces et opérations** | App client, PWA collecteur, web régie, missions, réceptions | 2, 3 | Parcours nominal par profil | À faire |
| **8. Admin, modération, KPI** | Organisations, vérifications, offres, paiements, modération, KPI | 4, 5 | Admin peut piloter sans code | À faire |
| **9. Consolidation** | Tests E2E, accessibilité, performance, sauvegardes | Toutes | Recette pilote | À faire |

---

## 3. Tranche active — Sprint 0.1

### 3.1 Objectif

Poser l'identité visuelle écologique et une page publique de découverte qui
explique le produit sans promettre de fonctionnalité non disponible.

### 3.2 Livrables

- `docs/09-IDENTITE-VISUELLE.md` : palette, typographie, usages.
- `packages/ui/src/tokens.css` : déclinaison écologique des tokens.
- `apps/web/src/components/ui/*` : boutons, badges, champs, progression, logo.
- `apps/web/src/components/territory-map.tsx` : carte territoriale.
- `apps/web/src/app/page.tsx` : page publique.
- `apps/web/src/app/prototype/onboarding/page.tsx` : prototype mobile.
- `apps/web/src/components/onboarding-prototype.tsx` : parcours en 5 étapes.
- `apps/web/src/app/layout.tsx` : polices et métadonnées.
- `docs/modules/public-site/00_D0_CADRAGE.md` et `01_G0_PLAN.md`.

### 3.3 Hors périmètre

- Inscription réelle.
- Tarifs réels.
- Recherche/publication réelles.
- Données de démonstration présentées comme réelles.
- Connexion à Genesis.

### 3.4 Critères d'acceptation

1. La page `/` répond 200 sans session.
2. Elle présente les trois moteurs, les profils, le territoire, la confiance et
   la FAQ.
3. Aucun prix, partenaire ou chiffre inventé.
4. Le CTA principal mène à `/login` (action réelle).
5. Aucun bouton “Créer un compte” factice : l'ouverture est annoncée comme
   progressive.
6. La palette respecte AA sur les textes principaux.
7. `pnpm lint`, `pnpm typecheck`, `pnpm build` verts.
8. Aucune ressource externe.

### 3.5 Preuves du Sprint 0.1

- `pnpm lint` : vert.
- `pnpm typecheck` : 7/7.
- `pnpm test` : 82 tests.
- `pnpm build` : vert, `/` et `/prototype/onboarding` statiques.
- `curl /` : 200 ; `/login` : 200 ; `/gestion` anonyme : 307.
- Captures desktop/mobile dans `docs/screenshots/`.
- Métriques CDP : mobile 390/390, desktop 1440/1425, aucun débordement.
- Palette et contrastes documentés dans `docs/09-IDENTITE-VISUELLE.md`.

### 3.6 Sprint 0.1b — Design system et prototype

- Tokens : couleurs, typographie, espacements, rayons, ombres, mouvement,
  z-index.
- Composants : `Button`, `ButtonLink`, `Badge`, `Field`, `Progress`, `Logo`,
  `SectionLabel`, `TerritoryMap`.
- Prototype `/prototype/onboarding` : 5 étapes, mobile-first, sans serveur,
  `noindex`, aucune donnée enregistrée.
- Audit visuel Chrome headless + CDP : captures et métriques.
- Skills installés : `frontend-design`, `design-system`, `mobile-native`,
  `animation-performance` ; licences conservées.
- Figma MCP et Penpot non disponibles ; Vercel skills non installés faute de
  licence explicite.

---

## 4. Tranche suivante — Sprint 0.2

### 4.1 Objectif

Poser le socle des comptes, organisations, activités et vérifications.

### 4.2 Décisions préalables

- Catégories activées au MVP.
- Niveaux de vérification.
- Multi-organisations autorisé.
- Propriété des organisations.
- Rôles internes.

### 4.3 Livrables

- Migration `organizations`, `memberships`, `activities`, `verification_cases`.
- RLS par organisation.
- Routes tRPC de création/consultation.
- Écrans minimaux d'organisation/activité.
- Tests d'intégration et de permissions.

### 4.4 Critère de sortie

Un utilisateur peut créer un compte, une organisation, inviter un membre,
activer deux activités et changer de contexte sans voir les données d'une autre
organisation.

---

## 5. Portes de décision

| Porte | Décisions | Bloque |
|---|---|---|
| G1 | Modèle commercial, catégories payantes, tarifs | Phase 4 |
| G2 | Catégories de matières, acheteurs, qualité | Phase 5 |
| G3 | Zones, vérification, modération | Phase 3 |
| G4 | Paiement Mobile Money, commissions | Phase 6 |
| G5 | MVP pilote, profils activés | Phase 9 |

---

## 6. Definition of Done d'une tranche

- Périmètre écrit et validé.
- Code + migration append-only.
- Guards serveur + refus testés.
- UI avec états loading/vide/erreur/succès.
- Aucun faux bouton, aucune donnée fictive.
- Tests unitaires/intégration/E2E pertinents exécutés.
- `lint`, `typecheck`, `build` verts.
- Documentation et preuves à jour.
- `PROGRESS.md` et `CONFORMITE.md` mis à jour.
- Commit + push `main`/`preview` avec SHAs.

---

## 7. Risques de mise en œuvre

| Risque | Réponse |
|---|---|
| Périmètre trop large | Tranches verticales, MVP T1-T6 |
| Décisions commerciales absentes | Portes G1-G5, pas de tarif inventé |
| Schéma org trop tardif | Sprint 0.2 avant publications |
| RLS org complexe | Tests A↔B dès la migration |
| Surcharge UX | Un contexte actif, menus adaptés |
| Paiements non disponibles | Manuel au MVP |
| Fausse conformité | Preuves et tests obligatoires |

---

## 8. Prochaine action

Sprint 0.1 livré (à auditer). Ouvrir le D0/G0 du Sprint 0.2
(comptes/organisations/activités) après validation des décisions de catégorie,
vérification et multi-organisation.
