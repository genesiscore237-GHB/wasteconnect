# PLAN-IMPLEMENTATION.md — WasteConnect (plan maître groupe)

Version 1.0 — 30/11/2026.
Plan détaillé : `05_PLAN_IMPLEMENTATION.md`. Méthode : `00_INSTRUCTIONS_IMPLEMENTATION.md`
et `AGENTS.md`. Charte : `../CHARTE-CONFORMITE-NOUVEAU-PROJET.md`.

## Méthode par module — CDC-first (obligatoire)

Depuis l'incident CDC du 30/11/2026 (voir `docs/INCIDENTS/2026-11-30-CLIENT-CDC-GAP.md`) :

1. **D0** : `docs/modules/<module>/00_D0_CADRAGE.md` avec extraits CDC verbatim,
   types/champs/statuts/permissions, critères d'acceptation, mapping et questions.
2. **Validation D0** par le porteur.
3. **G0** : plan technique (schéma, migration, routers, UI, tests) validé.
4. **Implémentation** : statut `IMPLÉMENTÉ — À AUDITER CDC`.
5. **Audit CDC** : `docs/CDC-TRACEABILITY.md` entièrement `Conforme` avec preuves.
6. **Clôture** : `CONFORME CDC` puis `FAIT`, CI verte, preuves SHAs.

Aucun module ne démarre sans D0. Le prochain est **Collecteurs & missions**,
Q-034 (RBAC) étant validé et livré en P1d.4.

## Phase P0 — Cadrage et fondations (quasi clos — 3 points ouverts)

| # | Action | Sortie | Statut |
|---|---|---|---|
| P0-1 | Renommer le dossier, définir code/verticale/scope | Identité conforme | ✅ FAIT |
| P0-2 | Bootstrap `saas-template` + CI + docs | Monorepo initial | ✅ FAIT |
| P0-3 | Désigner le CDC maître et les ADR | `DECISIONS.md` | ✅ FAIT |
| P0-4 | Audit `04` + plan `05` + matrice `PROGRESS.md` | Dossier complet | ✅ FAIT |
| P0-5 | Créer le dépôt GitHub privé, `main` + `preview`, CI verte | Repo + CI | ✅ FAIT (dépôt public temporaire, CI verte) |
| P0-6 | Préparer la PR Genesis `dechets` + `wasteconnect` | Contrat + branche | ✅ FAIT (PR #2 ouverte, non mergée) |
| P0-7 | Enregistrer solution/customer/tenant + jeton haché | Identité Genesis | ⛔ Bloqué (validation + secrets) |
| P0-8 | Maquettes des 3 espaces validées | Maquettes | ⏳ À faire |
| P0-9 | Décisions métier Q-001→Q-020 | `QUESTIONS.md` clos | ⛔ Bloqué (humain) |

**Sortie P0** : dossier complet, CI verte, identité Genesis préparée, décisions
structurantes identifiées. Aucune ligne de métier avant.

## Phases de construction

| Phase | Contenu | Porte |
|---|---|---|
| P1 Socle + back-office | Auth, RBAC, tenant, audit, paramètres, santé, Genesis, back-office, **référentiels + clients + demandes/devis livrés** | GATE 1–8, aucun 0 bloquant |
| P2 PWA collecteur | Missions, intervention, preuves, incidents, réception | GATE 1–8, E2E mobile |
| P3 Application client | Demande, devis, suivi, paiements, réclamations, notifications | GATE 1–8, E2E client |
| P4 Consolidation/pilote | Rapports, rapprochement, recette, formation, pilote | Conformité ≥ 61/72, PV signé |
| P5 Évolutions | Tournées, flotte, marketplace, lots, IA | Backlog validé |

## Règles transverses

- Une seule transaction par opération multi-effets ; idempotence des mutations.
- Aucune suppression physique métier ; audit ajout seul.
- Aucune autorisation côté client ; guard serveur et refus testés.
- Aucun secret dans Git ; `.env.example` uniquement.
- Aucune ressource externe à l'exécution.
- Aucun texte/couleur en dur ; `fr.json` + tokens Genesis.
- Aucun `TODO`/`FIXME` dans un jalon terminé.

## Livraison

Après chaque commit sur `main` :

```bash
git push origin main
git push origin main:preview
git fetch . main:preview
```

Ne jamais laisser `preview` derrière `main`. Preuve = SHAs des deux remotes.
Aucun déploiement Vercel sans validation humaine explicite.

## Risques suivis

| Risque | Réponse |
|---|---|
| Deux CDC divergents | ADR-001, CDC maître, matrice unique |
| Application mobile mal cadrée | ADR-005, PWA + Capacitor si stores |
| Confusion abonnement/tarifs métier | ADR-006, séparation stricte |
| Données GPS/photos sensibles | ADR-012, URLs signées, permissions |
| Périmètre MVP qui s'élargit | Backlog, pas de code sans fiche |
| Absence de budget/calendrier | Q-017, GO/NO-GO avant P1 |
| Template incomplet | ADR-011, modules implémentés ici |
