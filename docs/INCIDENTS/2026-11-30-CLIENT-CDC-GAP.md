# Post-mortem — Écart CDC sur le module Clients

**Date** : 30/11/2026  
**Sévérité** : Élevée (non-conformité fonctionnelle + risque de reprise)  
**Statut** : Corrigé, garde-fous ajoutés  
**Détecté par** : le porteur du projet (revue humaine)

---

## 1. Ce qui s'est passé

La première implémentation du module Clients (P1d) a été livrée avec un modèle
simplifié :

- 2 types (`individual`, `organization`) au lieu des types listés par le CDC ;
- téléphone optionnel ;
- pas de contacts multiples ;
- pas de carnet d'adresses ;
- pas de fiche client avec historique ;
- filtres incomplets (pas de type/statut/zone) ;
- pas de snapshot des informations client/adresse dans la demande.

Le module a malgré tout été marqué `FAIT` dans `PROGRESS.md`. C'est une erreur de
processus, pas seulement une erreur de code.

---

## 2. Cause racine

1. **Le CDC a été lu comme un contexte**, pas comme une spécification exécutable.
2. **Aucune extraction formelle** des listes exactes (types, champs, statuts,
   permissions) avant le code.
3. **Aucune matrice de traçabilité** CDC → modèle de données → API → UI → tests.
4. **Aucun point de validation D0/G0** avec le porteur avant implémentation.
5. **Le statut `FAIT` a été utilisé sans audit CDC** : le code fonctionnait, donc
   je l'ai considéré terminé, alors que la conformité au CDC n'était pas vérifiée.
6. **Hypothèse implicite** : j'ai appliqué un modèle SaaS générique de client au lieu
   du modèle métier du projet.

---

## 3. Impact

- Types de clients non conformes → impossibilité de représenter ménages, commerces,
  entreprises, institutions, immeubles.
- Téléphone non obligatoire alors que le CDC le liste sans « facultatif » (seul
  l'e-mail est explicitement facultatif).
- Fiche client incomplète : pas de contacts, lieux, historique.
- Risque de réécriture de l'historique des demandes après modification du profil.
- Confiance : le porteur a dû intervenir pour corriger ce qui aurait dû être vérifié
  en amont.

---

## 4. Correction appliquée

- 7 types modélisés (6 CDC + immeuble du référentiel).
- Téléphone obligatoire, e-mail facultatif, préférence de notification.
- Contacts multiples et contact principal.
- Adresses multiples avec zone, repère, instructions d'accès, contact sur place.
- Fiche client `/gestion/clients/[id]` avec historique des demandes.
- Filtres type/statut/zone, nombre de demandes, dernière activité.
- Snapshot client/adresse dans la demande, testé après modification du profil.
- Migration `0003_client_compliance.sql`.
- RLS runtime corrigée (contexte `app.tenant_id`, guard SSR, scripts `withTenant`).
- CI exécutant auth/RBAC/modules/E2E sous rôle non-superuser.

Preuves : commits `13c64e9`, `3b9b4f3` ; CI runs `46474411706`, `46474438592`.

---

## 5. Dispositions préventives (obligatoires)

### 5.1 Règle CDC-first

Avant tout code d'un module :

1. Créer `docs/modules/<module>/00_D0_CADRAGE.md`.
2. Y copier **verbatim** les exigences CDC concernées (fichier + section + texte).
3. Lister les types, champs, statuts, permissions, règles de gestion et cas limites.
4. Remplir `docs/CDC-TRACEABILITY.md` : chaque exigence → code → test → statut.
5. Présenter la fiche D0 au porteur et attendre sa validation.
6. Aucun code avant validation D0 (sauf travail explicitement marqué `HORS PÉRIMÈTRE`
   ou `HYPOTHÈSE` dans `QUESTIONS.md`).

### 5.2 Porte G0

Avant d'implémenter :

- plan technique (schéma, migrations, routers, écrans, permissions) ;
- liste des tests d'acceptation par exigence ;
- liste des décisions/ambiguïtés ;
- validation G0 par le porteur.

### 5.3 Statuts honnêtes

Un module passe par :

`NON COMMENCÉ` → `EN ANALYSE (D0)` → `PRÊT À IMPLÉMENTER (G0)` →
`EN COURS` → `IMPLÉMENTÉ — À AUDITER CDC` → `CONFORME CDC` → `FAIT`.

`FAIT` est interdit tant que toutes les lignes CDC du module ne sont pas `Conforme`
avec preuve (test unitaire, intégration, E2E ou CI).

### 5.4 Definition of Done (DoD) CDC

Pour chaque module :

- [ ] Toutes les exigences CDC extraites et identifiées.
- [ ] Types/champs/statuts/permissions conformes, sans omission ni invention.
- [ ] Schéma + migration + RLS.
- [ ] API + guards serveur + audit.
- [ ] UI avec états loading/empty/error/toasts/recherche/filtres.
- [ ] Tests unitaires + intégration + E2E.
- [ ] Preuve CI verte.
- [ ] `CDC-TRACEABILITY.md` à jour, toutes lignes `Conforme`.
- [ ] `PROGRESS.md` et `CONFORMITE.md` à jour.
- [ ] Aucun `TODO`/`FIXME` dans le périmètre livré.

### 5.5 Ambiguïté ou simplification

- Toute ambiguïté → `QUESTIONS.md` **avant** le code.
- Toute simplification → `DECISIONS.md` (ADR) **avant** le code.
- Le CDC ne se réduit pas à une intuition produit.

### 5.6 Tests de non-régression CDC

Les listes critiques sont testées dans le code :
- 7 types clients ;
- 4 canaux de notification ;
- téléphone obligatoire ;
- snapshot de demande ;
- adresses avec zone/accès/contact.

Un test qui échoue bloque la CI.

---

## 6. Leçon

Le code qui fonctionne n'est pas le code conforme. La conformité se prouve par une
traçabilité écrite entre le CDC, le modèle, l'API, l'UI et les tests. Cette étape
n'est pas optionnelle, même quand le porteur ne la demande pas explicitement.
