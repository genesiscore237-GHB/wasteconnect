# Checklist — ouverture d'un module (D0 → G0 → livraison)

> À copier dans `docs/modules/<module>/00_D0_CADRAGE.md` et à remplir avant tout code.

## 1. D0 — Extraction CDC

- [ ] Sections CDC lues et citées **verbatim** (fichier + §).
- [ ] Types / catégories listés exhaustivement.
- [ ] Champs obligatoires vs facultatifs identifiés.
- [ ] Statuts et transitions listés.
- [ ] Rôles et permissions listés.
- [ ] Règles de gestion et cas limites listés.
- [ ] Écrans / UX attendus listés.
- [ ] Contraintes de données (snapshot, audit, suppression, unicité).
- [ ] Exigences normalisées avec IDs.
- [ ] Mapping esquisse : exigence → table/champ → API → écran → test.
- [ ] Questions ouvertes → `QUESTIONS.md`.
- [ ] Simplifications éventuelles → ADR **avant** code.
- [ ] **Validation D0 par le porteur.**

## 2. G0 — Plan technique

- [ ] Schéma / migration / RLS.
- [ ] Routers / permissions serveur.
- [ ] Audit des mutations sensibles.
- [ ] Écrans + états loading/empty/error/toasts/recherche/filtres.
- [ ] Tests unitaires / intégration / E2E.
- [ ] Impacts sur les modules existants.
- [ ] **Validation G0 par le porteur.**

## 3. Implémentation

- [ ] Code + migration append-only.
- [ ] Guards serveur + refus testés par rôle.
- [ ] Audit.
- [ ] UI conforme aux tokens et aux règles UX.
- [ ] Aucun bouton fictif, aucune donnée de démo en production.
- [ ] `IMPLÉMENTÉ — À AUDITER CDC` dans `PROGRESS.md`.

## 4. Audit CDC

- [ ] Chaque ligne de `docs/CDC-TRACEABILITY.md` est `Conforme` avec preuve.
- [ ] Aucun type/champ/statut omis.
- [ ] Aucun champ inventé sans ADR.
- [ ] Tests exécutés (pas seulement écrits).
- [ ] E2E du parcours principal.
- [ ] CI verte.

## 5. Clôture

- [ ] `PROGRESS.md` : `CONFORME CDC` puis `FAIT`.
- [ ] `CONFORMITE.md` à jour.
- [ ] `CHANGELOG.md` à jour.
- [ ] Post-mortem si écart détecté.
- [ ] Commit + push `main` + `main:preview` + preuve SHAs.
