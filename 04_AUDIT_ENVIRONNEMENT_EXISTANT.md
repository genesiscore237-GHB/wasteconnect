# 04 — Audit de l'environnement existant

**Projet** : WasteConnect (`wasteconnect`)  
**Date** : 30/11/2026  
**Auteur** : agent IA, sous contrôle humain  
**Méthode** : `00_INSTRUCTIONS_IMPLEMENTATION.md` §2 et §3.

---

## 1. Objet

Le document `00_INSTRUCTIONS_IMPLEMENTATION.md` demande de considérer le répertoire
fourni comme une application existante, de l'explorer, puis de produire un audit avant
toute implémentation métier.

Or le dossier `SAAS\wasteconnect` ne contient **aucune application**. Il contient
uniquement cinq documents de conception. Cet audit constate cet état, identifie les
conséquences et fixe la stratégie de démarrage.

---

## 2. Inventaire constaté

### 2.1 Fichiers présents avant le P0

| Fichier | Rôle | État |
|---|---|---|
| `00_INSTRUCTIONS_IMPLEMENTATION.md` | Instructions générales, méthode, interdictions | Présent |
| `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` | CDC fonctionnel | Présent |
| `02_REFERENTIEL_METIER.md` | Règles métier et cycles de vie | Présent |
| `03_SPECIFICATIONS_UX_UI.md` | Spécifications UX/UI | Présent |
| `cdc.md` | CDC détaillé / annexe technique | Présent |

### 2.2 Éléments absents

- Aucun `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `turbo.json`.
- Aucun code source (`apps/`, `packages/`, `src/`).
- Aucune base de données, migration, schéma Drizzle.
- Aucun test, aucune CI, aucun déploiement.
- Aucun fichier `.git`, aucun dépôt Git.
- Aucun `README.md`, `AGENTS.md`, `CONFORMITE.md`, `DECISIONS.md`, `QUESTIONS.md`,
  `PROGRESS.md`, `CHANGELOG.md`, `PLAN-IMPLEMENTATION.md`, `.env.example`.
- Aucun design system, maquette ou token.
- Aucun document `04_AUDIT_ENVIRONNEMENT_EXISTANT.md` ni `05_PLAN_IMPLEMENTATION.md`.

### 2.3 Constat

**Le projet est un dossier de conception, pas une application existante.**
L'hypothèse du `00_INSTRUCTIONS` (“une application, une architecture et une ossature
déjà établies”) n'est pas satisfaite. Le point de départ technique doit donc être
construit à partir de la politique du groupe.

---

## 3. Analyse des documents existants

### 3.1 Forces

- Le périmètre MVP est clair : trois espaces, moteur central, clients, collecteurs,
  demandes, missions, preuves, réception, paiements, réclamations, rapports, audit.
- Les cycles de vie (demande, mission, collecte, réception) sont décrits avec des
  statuts et des règles de transition.
- Les cas limites sont explicitement listés (adresse imprécise, collecteur
  incompatible, client absent, quantité excessive, destination saturée, paiement non
  rapproché, perte de connexion, preuve manquante).
- Les exigences de sécurité, de traçabilité et de séparation des quantités sont
  présentes.
- Les spécifications UX couvrent les trois espaces, les états, l'accessibilité et les
  critères de recette.

### 3.2 Faiblesses et ambiguïtés

| ID | Constat | Impact |
|---|---|---|
| AUD-01 | Deux CDC coexistent (`01_...` et `cdc.md`) | Risque de divergence ; un maître doit être désigné (ADR-001) |
| AUD-02 | Aucune stack technique décidée | La charte du groupe s'applique par défaut |
| AUD-03 | Le CDC exige une “vraie” application mobile, la charte impose Next.js | Conflit à arbitrer (ADR-005) |
| AUD-04 | Aucun modèle de tenancy | Impact sur RLS, Genesis et facturation (ADR-004) |
| AUD-05 | Aucune identité Genesis | Non facturable, non supervisable |
| AUD-06 | Aucune décision sur les catégories, tarifs, paiements, prestataires | Bloque le métier, pas le socle |
| AUD-07 | Aucun budget, calendrier ni seuil de performance | Bloque la recette et l'engagement |
| AUD-08 | Aucune maquette validée | Le CDC exige une validation avant développement |
| AUD-09 | Aucun test, aucune preuve | Rien ne peut être déclaré conforme |

---

## 4. Contraintes confirmées

- **Pas de mode hors ligne métier** : connexion obligatoire ; gérer les pertes de
  connexion, l'idempotence et les doubles soumissions.
- **Déchets ménagers ordinaires non dangereux** au pilote ; biomédicaux et dangereux
  exclus tant que les autorisations, opérateurs et destinations ne sont pas validés.
- **Zone pilote** : Yaoundé / Biyem-Assi (à confirmer).
- **Trois espaces** : application mobile client, PWA collecteur, back-office web.
- **Aucune invention** de partenaire, tarif, destination, autorisation ou règle
  réglementaire.

---

## 5. Stratégie de démarrage retenue

1. **Partir du `saas-template`** pour la structure, les docs, la CI et les conventions
   (charte §3.0).
2. **Implémenter les modules invariants** dans le projet (auth, RBAC, tenant, params,
   audit, fichiers, santé, Genesis), en s'inspirant des patterns de `lipabmont` sans
   copier les produits historiques (ADR-011).
3. **Construire le back-office d'abord**, puis la PWA collecteur, puis l'application
   client (ADR-008).
4. **Préparer Genesis** : nouvelle verticale `dechets`, solution `wasteconnect`,
   tenant `ENT-WASTECONNECT`, plan officiel.
5. **Ne pas coder le métier** tant que les décisions Q-001→Q-020 ne sont pas tranchées ;
   le socle technique et les écrans non dépendants peuvent avancer.

---

## 6. Risques identifiés

| Risque | Probabilité | Impact | Réponse |
|---|---|---|---|
| Divergence entre les deux CDC | Moyenne | Moyen | ADR-001 + matrice `PROGRESS.md` |
| Confusion entre abonnement Genesis et tarifs métier | Moyenne | Fort | ADR-006, séparation explicite |
| Application mobile repoussée ou mal cadrée | Moyenne | Fort | ADR-005 + validation client |
| Données GPS/photos sensibles mal protégées | Moyenne | Fort | ADR-012, URLs signées, permissions |
| Multiplication des statuts et des exceptions | Moyenne | Moyen | Cycles de vie du `02_REFERENTIEL_METIER.md` |
| Périmètre MVP qui s'élargit | Forte | Moyen | Backlog hors MVP, pas de code sans fiche |
| Absence de budget/calendrier | Moyenne | Fort | Q-017, GO/NO-GO avant P1 |

---

## 7. Conclusion

L'audit ne trouve **aucune dette technique préexistante** puisqu'il n'y a pas de code.
La dette est **documentaire et décisionnelle** : deux CDC, des arbitrages métier
ouverts, aucune identité Genesis, aucune stack formalisée dans le dossier client.

Le P0 a comblé la partie documentaire et technique de base. La suite dépend des
décisions humaines listées dans `QUESTIONS.md`, mais le socle peut avancer sans elles.
