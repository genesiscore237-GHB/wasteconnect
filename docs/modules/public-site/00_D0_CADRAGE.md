# D0 — Site public de découverte WasteConnect

**Module** : Site public / présentation
**Date** : 01/12/2026
**Statut** : **D0 validé pour la tranche de présentation** (délégation du
porteur du 01/12/2026). Les décisions commerciales (tarifs, catégories,
partenaires) restent ouvertes.
**Sources** : `01_CDC §8.1`, `03_UX §4.3`, documents 04, 05, 07, `09-IDENTITE-VISUELLE`.

---

## 1. Objectif

Créer une page publique qui permet à un visiteur de comprendre rapidement :

- ce qu'est WasteConnect ;
- les trois moteurs (publier un besoin, proposer une solution, suivre) ;
- les profils concernés ;
- le rôle des zones ;
- le modèle de confiance (vérification, modération, preuves) ;
- l'état réel du pilote ;
- comment se connecter s'il a déjà un compte.

La page ne doit pas promettre d'inscription immédiate, de tarif ou de service
non disponible.

---

## 2. Périmètre

### Inclus

- Page `/` publique, sans authentification.
- Sections : hero, trois moteurs, fonctionnement, profils, territoire,
  confiance, offres (sans prix), FAQ, pied de page.
- CTA réel vers `/login`.
- Design system : tokens, boutons, badges, champs, progression, logo.
- Prototype `/prototype/onboarding` : parcours visuel en 5 étapes, mobile-first,
  sans enregistrement serveur, `noindex`.
- Palette écologique appliquée.
- Responsive, accessibilité AA, focus visible.
- Aucune ressource externe.

### Exclu

- Inscription réelle.
- Recherche/publication réelles.
- Tarifs, paiement, abonnement.
- Chiffres, témoignages ou partenaires inventés.
- Connexion Genesis.
- Données de démonstration présentées comme réelles.

---

## 3. Exigences normalisées

| ID | Exigence | Critère d'acceptation |
|---|---|---|
| PUB-01 | Page publique | `/` répond 200 sans session |
| PUB-02 | Trois moteurs | Les trois sont expliqués |
| PUB-03 | Profils | Les familles d'acteurs sont présentées |
| PUB-04 | Territoire | Le rôle des zones et du matching est expliqué |
| PUB-05 | Confiance | Vérification, modération, preuves expliquées |
| PUB-06 | Offres | Modèles annoncés sans prix inventé |
| PUB-07 | CTA | `Se connecter` mène à `/login` |
| PUB-08 | Honnêteté | Aucun bouton d'inscription factice, statut pilote explicite |
| PUB-09 | Accessibilité | Contraste AA, focus, hiérarchie, responsive |
| PUB-10 | Tokens | Aucune couleur en dur dans la page |
| PUB-11 | Aucune ressource externe | Pas de CDN, police, image distante |
| PUB-12 | Build | lint/typecheck/build verts |
| PUB-13 | Design system | Tokens et composants réutilisables, aucune couleur en dur |
| PUB-14 | Prototype | 5 étapes, mobile-first, aucune donnée enregistrée, mention explicite |

---

## 4. Parcours

1. Le visiteur arrive sur `/`.
2. Il lit la promesse et les trois moteurs.
3. Il parcourt les profils.
4. Il comprend le rôle du territoire et de la confiance.
5. Il consulte la FAQ.
6. S'il a un compte, il clique sur `Se connecter`.
7. Sinon, il comprend que l'inscription sera progressive.

---

## 5. Règles de contenu

- Pas de prix.
- Pas de partenaire nommé.
- Pas de chiffre d'activité.
- Pas de témoignage.
- Pas de promesse de couverture géographique.
- Mention explicite : « pilote en préparation », « inscription progressive »,
  « fonctionnalités activées progressivement ».
- Les exemples de zones sont marqués comme exemples.

---

## 6. Critères de sortie

- Page accessible et lisible sur mobile.
- Aucun faux bouton.
- Aucune donnée fictive.
- Palette conforme.
- Build vert.
- Preuve : capture/curl + tests.

---

## 7. Porte D0

- [x] Périmètre inclus/exclu.
- [x] Sources citées.
- [x] Exigences et critères d'acceptation.
- [x] Décision de la tranche de présentation.
- [x] Aucune décision commerciale inventée.
