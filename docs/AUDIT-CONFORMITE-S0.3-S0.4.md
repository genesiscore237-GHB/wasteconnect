# Audit d’écart — S0.3 / S0.4 vs CDC, UX/UI et AGENTS

**Date** : 02/12/2026

**Périmètre** : direction visuelle validée, landing publique `/`, prototype
mobile `/app`, livraison `8c056d7`

**Nature** : audit documentaire et technique, **sans modification de code ni
de statut de module**

> **État initial** : cet audit décrit l’état au commit `8c056d7`, avant les
> corrections S0.6. Voir la mise à jour §8 avant de lire la matrice comme un
> état courant.

**Verdict général** :

- **Fidélité aux planches** : bonne, avec écarts documentés.
- **Conformité CDC** : **non atteinte**.
- **« Sans faille »** : **non**. Le prototype est présentable, mais il ne peut
  pas être déclaré conforme CDC ni prêt pour la production.

---

## 1. Sources de contrôle

| Source | Usage |
|---|---|
| `AGENTS.md` | Règles projet, CDC-first, invariants, i18n, tokens, démo, RLS |
| `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §8 | Application mobile client |
| `03_SPECIFICATIONS_UX_UI.md` §4, 11, 12, 17 | Navigation, accueil, demande, suivi, accessibilité, direction |
| `docs/modules/public-site/00_D0_CADRAGE.md` | D0 validé du site public |
| `docs/modules/public-site/01_G0_PLAN.md` | G0 du site public |
| `docs/CHECKLIST-MODULE.md` | Portes D0/G0/audit |
| `docs/CDC-TRACEABILITY.md` | Traçabilité des exigences |
| `docs/RAPPORT-MAQUETTES-2026-12-02.md` | Arbitrages et limites des planches |
| `docs/RAPPORT-PROTOTYPE-MOBILE-2026-12-02.md` | Périmètre du prototype |
| `docs/RAPPORT-LANDING-2026-12-02.md` | Périmètre de la landing |
| `PROGRESS.md`, `CHANGELOG.md`, `CONFORMITE.md` | Statuts et preuves |

Hiérarchie appliquée : décision humaine explicite > CDC maître > charte du
groupe > annexe `cdc.md` > hypothèse de travail.

---

## 2. Résumé exécutif

### Ce qui est solide

- Stack respectée : Next.js 15, TypeScript strict, pnpm/Turborepo.
- Aucun secret, aucune ressource externe à l’exécution.
- Aucune suppression physique.
- Build, lint, typecheck et tests verts.
- Aucun faux succès serveur : les formulaires de démonstration disent
  explicitement qu’ils n’envoient rien.
- `/app` est `noindex`.
- Le bandeau « Démonstration — données fictives » est présent dans `/app`.
- Les statuts `S0-07` et `S0-08` sont bien `IMPLÉMENTÉ — À AUDITER`, pas `FAIT`.
- Aucun déploiement Vercel n’a été lancé.

### Ce qui bloque une revendication de conformité

1. **Chiffres fictifs sur la landing publique** : 25k+, 1 200+, 87 %.
   Le D0 du site public exclut explicitement les chiffres d’activité et les
   données fictives. Le libellé « démonstration » ne suffit pas à lever une
   exclusion de périmètre D0.
2. **Aucun D0/G0 dédié à `/app`** : le D0 public-site ne couvre pas le
   prototype mobile. Le lien « Démo mobile » étend le périmètre public sans
   avenant D0.
3. **Aucune traçabilité CDC** pour la landing ou `/app` : les exigences ne sont
   pas mappées dans `CDC-TRACEABILITY.md`.
4. **Contradiction documentaire non tranchée** : `03_SPECIFICATIONS_UX_UI.md`
   décrit encore 4 onglets, Manrope/IBM Plex Mono, le « Cadastre vivant » et
   des sections par filets ; le livré utilise 5 onglets, Inter, des cartes et
   la planche 3.
5. **Textes en dur** : l’invariant `M-I18N` et `AGENTS.md` exigent
   `packages/i18n/fr.json`. Le package n’existe pas et les textes sont dans les
   composants TSX.
6. **Le prototype mobile n’est pas le flux client du CDC** : l’accueil est un
   marketplace, sans demande en cours ; le parcours de demande est réduit ;
   le suivi, l’historique et l’assistance ne sont pas couverts.
7. **G0 obsolète** : le G0 public-site prévoit « page serveur, aucun état
   client ». La landing contient maintenant `MobileNav`, composant client.
8. **Accessibilité incomplète** : quelques cibles tactiles sous 44 px, tailles
   de texte arbitraires, pas d’audit lecteur d’écran ni WCAG complet.
9. **Backend/guards/RLS absents** pour les parcours `/app` : acceptable pour
   un prototype, bloquant si l’interface est présentée comme fonctionnelle.
10. **Section territoire/matching absente** de la landing alors que
    `PUB-04` l’exige.

---

## 3. Matrice de conformité

Légende : **C** = conforme, **P** = partiel, **NC** = non conforme,
**N/A** = non applicable au périmètre prototype, **B** = bloqué par une
décision.

### 3.1 Processus CDC-first et périmètre

| ID | Exigence | Source | Preuve / écart | Statut | Sévérité |
|---|---|---|---|---|---|
| P-01 | D0 public-site validé | Checklist §1 | `00_D0_CADRAGE.md` validé le 01/12/2026 | C | — |
| P-02 | D0 mis à jour pour S0.4 | Checklist §1 | Le D0 parle encore de la version S0.1 ; stats, `/app`, MobileNav non couverts | NC | P0 |
| P-03 | D0 dédié au prototype mobile | Checklist §1 | Aucun `docs/modules/app-mobile/00_D0_CADRAGE.md` | NC | P0 |
| P-04 | G0 dédié au prototype mobile | Checklist §2 | Aucun G0 ; pas de mapping routes/états/tests | NC | P0 |
| P-05 | G0 public-site actualisé | Checklist §2 | G0 prévoit « page serveur, aucun état client » ; `MobileNav` est client | NC | P0 |
| P-06 | Traçabilité des exigences | AGENTS CDC-first | `CDC-TRACEABILITY.md` ne contient que Clients, Demandes/Devis et Auth/RBAC | NC | P0 |
| P-07 | Questions/ADR avant simplification | AGENTS | ADR de direction encore absent ; Q-040 ouverte avec GO du 02/12/2026 | P | P0 |
| P-08 | Checklist module appliquée | `CHECKLIST-MODULE.md` | Aucune checklist D0/G0 pour S0-07/S0-08 | NC | P1 |
| P-09 | Aucun module déclaré `FAIT` sans preuve | AGENTS | S0-07/S0-08 sont `IMPLÉMENTÉ — À AUDITER` | C | — |
| P-10 | Périmètre `/app` couvert par un D0 | AGENTS | Le D0 public-site inclut `/` et `/prototype/onboarding`, pas `/app` | NC | P0 |

### 3.2 Landing publique — D0 public-site

| ID | Exigence | Source | Preuve / écart | Statut | Sévérité |
|---|---|---|---|---|---|
| L-01 | `/` répond 200 sans session | PUB-01 | Vérifié 200 | C | — |
| L-02 | Trois moteurs expliqués | PUB-02 | Solutions + étapes « Publier / Recevoir / Suivre » | P | P1 |
| L-03 | Profils présentés | PUB-03 | Producteurs, collecteurs, marché, partenaires | C | — |
| L-04 | Rôle des zones et matching expliqué | PUB-04 | Aucune section dédiée ; « réseau territorial » reste générique | NC | P1 |
| L-05 | Confiance expliquée | PUB-05 | Vérification, modération, preuves, données | C | — |
| L-06 | Offres sans prix inventé | PUB-06 | Aucun prix ; badges « à valider » | C | — |
| L-07 | CTA `Se connecter` vers `/login` | PUB-07 | Présent | C | — |
| L-08 | Aucun chiffre d’activité | D0 §5 | 25k+, 1 200+, 87 % sur `/` | NC | P0 |
| L-09 | Aucune donnée fictive sur le public | D0 §6 | Stats de démonstration sur `/` | NC | P0 |
| L-10 | Statut pilote explicite | PUB-08 | Mention « Pilote en préparation » | C | — |
| L-11 | Aucun faux bouton d’inscription | PUB-08 | « Commencer » ouvre `/app`, pas une inscription | C | — |
| L-12 | Accessibilité AA / focus / responsive | PUB-09 | Responsive oui ; AA complet non audité | P | P1 |
| L-13 | Aucune couleur en dur dans la page | PUB-10 | Page en variables/tokens | C | — |
| L-14 | Aucune taille de texte arbitraire | AGENTS / UX 17 | 29 occurrences `text-[…]` au total dans S0.3/S0.4, dont 6 sur la landing | NC | P1 |
| L-15 | Aucune ressource externe à l’exécution | PUB-11 | Aucun asset distant ; `next/font` au build | C | — |
| L-16 | Build/qualité verts | PUB-12 | lint/typecheck/test/build verts | C | — |
| L-17 | Design system réutilisable | PUB-13 | Composants/tokens ; tailles arbitraires persistent | P | P1 |
| L-18 | Prototype onboarding inchangé | PUB-14 | Toujours présent, `noindex` | C | — |
| L-19 | Page serveur, aucun état client | G0 §2 | `MobileNav` est un composant client | NC | P0 |
| L-20 | Aucun impact DB/API | G0 §2 | Aucun appel DB/API sur `/` | C | — |
| L-21 | Lien `/app` dans le périmètre public | D0 §2 | `/app` n’est pas dans le D0 | NC | P0 |
| L-22 | Canal de contact | D0 §5 | Aucun canal inventé ; section honnête mais non opérationnelle | P | P2 |

### 3.3 Prototype mobile — CDC §8 et UX §4

| ID | Exigence | Source | Preuve / écart | Statut | Sévérité |
|---|---|---|---|---|---|
| M-01 | Six écrans de la planche 1 | Décision design | Accueil, besoin, explorer, détail, collecteurs, proposition | C | — |
| M-02 | Navigation client | UX §4.2 | 5 onglets livrés ; UX recommande 4 (Accueil, Mes demandes, Aide, Profil) | NC, à arbitrer | P0 |
| M-03 | Accueil : demande en cours / dernier statut | CDC §8.2, UX §4.4 | Accueil marketplace, aucune demande en cours | NC | P0 |
| M-04 | Accès évident à la demande | CDC §8.2 | Action « Demander une collecte » visible | C | — |
| M-05 | Demande : lieu, catégorie, quantité, précisions | CDC §8.3 | Type, catégorie, quantité, localisation fixe | P | P1 |
| M-06 | Demande : créneau, photos, récapitulatif | CDC §8.3 | Absents | NC | P1 |
| M-07 | Référence après soumission serveur | CDC §8.3, UX §4.5 | Aucun serveur ; feedback « non envoyée » | N/A prototype | — |
| M-08 | Suivi : statut, étapes, paiement, réception | CDC §8.4 | Écran Activités de démonstration partiel | NC | P1 |
| M-09 | Historique et assistance | CDC §8.5 | Activités et messages partiels ; pas de réclamation | P | P1 |
| M-10 | Proposition tarifaire : accepter/refuser, conditions | UX §4.7 | Formulaire d’offre sur annonce, pas de cycle accepter/refuser | NC | P1 |
| M-11 | Profil : coordonnées, lieux, préférences, déconnexion | UX §4.10 | Profil statique, menus « Bientôt » | NC | P1 |
| M-12 | Compte / connexion | CDC §8.1 | `/app` public, sans compte ; `/login` existe mais non relié | N/A prototype | — |
| M-13 | Aucun faux succès | UX §16 | Feedback explicite « prototype non envoyé » | C | — |
| M-14 | Données fictives signalées | AGENTS | Bandeau `/app` + `noindex` | C | — |
| M-15 | Contenu neutre, pas « Ahmed » en production | Rapport maquettes §6.2 | « Ahmed » affiché ; acceptable seulement en démo interne | P | P2 |
| M-16 | Permissions et guards serveur | AGENTS | Aucun serveur/guard/RLS sur `/app` | N/A prototype | P0 si production |
| M-17 | Cibles tactiles ≥ 44 px | UX §12 | Plusieurs filtres/segments à 32–36 px | P | P1 |
| M-18 | Textes externalisés | AGENTS / M-I18N | Textes français dans les TSX | NC | P0 |

### 3.4 Règles AGENTS transverses

| ID | Règle | Preuve / écart | Statut | Sévérité |
|---|---|---|---|---|
| A-01 | Pile Next.js/tRPC/Drizzle/PostgreSQL/NextAuth/Turbo | Respectée | C | — |
| A-02 | Modules invariants consommés | `packages/i18n` absent ; `sonner` absent ; M-UI partiellement custom | P | P1 |
| A-03 | Logique métier dans `packages/domain` | Aucune logique métier ajoutée ; présentation seule | C / N/A | — |
| A-04 | Guards serveur et refus testés | Aucun guard sur `/app` ; N/A pour la démo | N/A prototype | P0 si production |
| A-05 | RLS runtime | Aucun appel DB/API sur les nouveaux écrans | N/A prototype | P0 si production |
| A-06 | Aucune suppression physique | Aucune opération de suppression | C / N/A | — |
| A-07 | Aucun secret dans Git | Aucun secret ajouté | C | — |
| A-08 | Aucun texte en dur | Textes dans `app/page.tsx`, `components/app/*`, `city-bin-illustration.tsx`, `mobile-nav.tsx` | NC | P0 |
| A-09 | Aucune couleur/taille en dur | Couleurs via tokens ; 29 tailles arbitraires dans S0.3/S0.4 | P | P1 |
| A-10 | Aucune ressource externe à l’exécution | Aucun asset distant | C | — |
| A-11 | Aucune donnée fictive présentée comme réelle | `/app` : bandeau ; landing : stats labellisées mais exclues par D0 | P | P0 |
| A-12 | Aucune fonctionnalité hors CDC | `/app` et ses écrans messages/activités/profil sont hors D0 public | P | P1 |
| A-13 | Aucun `TODO`/`FIXME` | Aucun dans les fichiers livrés | C | — |
| A-14 | Mutations : backend + `invalidate()` + toast | Les formulaires sont des simulations locales, feedback inline | N/A prototype / P | P1 |
| A-15 | Listes ≥ 10 : recherche + filtres | Listes < 10 ; recherche/filtres présents | N/A | — |
| A-16 | États chargement/empty/erreur | Empty states oui ; pas de loading/error serveur | P | P2 |
| A-17 | Actions destructives confirmées | Aucune action destructive | N/A | — |
| A-18 | Permissions sincères | Aucune permission réelle sur `/app` | N/A prototype | P1 |
| A-19 | Build/lint/typecheck/test | Verts (82 tests) | C | — |
| A-20 | Push `main` + `preview` | `8c056d7` aligné sur les deux | C | — |
| A-21 | Aucun déploiement Vercel | Aucun lancement | C | — |
| A-22 | Performance prouvée (C24) | Non mesurée ; aucune métrique LCP/CLS | NC | P2 |
| A-23 | Accessibilité AA complète | Partielle ; pas de lecteur d’écran | P | P1 |
| A-24 | Test mobile réel | Chrome headless/CDP seulement | NC | P2 |

---

## 4. Constats détaillés

### 4.1 Bloquant P0 — chiffres de la landing

Le D0 du site public est explicite :

- §2 « Exclu » : « Chiffres, témoignages ou partenaires inventés. »
- §5 : « Pas de chiffre d’activité. »
- §6 : « Aucune donnée fictive. »

La landing affiche **25k+ utilisateurs actifs**, **1 200+ missions réalisées**
et **87 % de taux de réussite**, avec la mention « chiffres de démonstration,
non contractuels ». La mention est honnête, mais elle ne transforme pas une
exclusion de périmètre en autorisation. Le rapport maquettes dit d’ailleurs :
« Stats 25k/1 200/87 %/12,5 M : données fictives, interdites en production. »

**Décision requise** : soit retirer les chiffres de `/`, soit amender le D0
avec une validation humaine explicite. Ne pas choisir silencieusement.

### 4.2 Bloquant P0 — `/app` hors D0

Le D0 public-site inclut `/` et `/prototype/onboarding`; il exclut
l’inscription, la recherche/publication réelles et les données de démo
présentées comme réelles. Le prototype `/app` :

- est public et accessible sans session ;
- contient des écrans de besoin, proposition, collecteurs, messages,
  activités et profil ;
- n’a ni D0, ni G0, ni lignes de traçabilité.

Il est donc **hors périmètre D0**. Le lien « Démo mobile » sur `/` étend
officiellement la surface publique sans avenant.

### 4.3 Bloquant P0 — contradiction des spécifications design

`03_SPECIFICATIONS_UX_UI.md` reste sur :

- Manrope + IBM Plex Mono (§17.3) ;
- « Cadastre vivant », fond chalk, sections par filets (§17.1/17.4) ;
- 4 onglets Accueil / Mes demandes / Aide / Profil (§4.2) ;
- accueil client avec demande en cours (§4.4).

Le livré utilise :

- Inter ;
- palette planche 3 ;
- cartes ;
- 5 onglets Accueil / Explorer / Activités / Messages / Profil ;
- un accueil marketplace.

Le rapport maquettes recommande la nouvelle direction et le porteur a donné
son GO, mais **aucun ADR ne formalise ce remplacement** et `03` n’a pas été
mis à jour. Pour un auditeur, la source de vérité documentaire contredit le
code.

### 4.4 Bloquant P0 — i18n et textes en dur

`AGENTS.md` : « Aucun texte en dur (`packages/i18n/fr.json`) ».
`M-I18N` : « `fr.json` externalisé, aucun texte en dur, prêt pour `en` ».

Or :

- `packages/i18n` n’existe pas ;
- les textes de la landing et de `/app` sont dans les TSX ;
- le `fr.json` n’existe pas.

Ce n’est pas une dette cosmétique : c’est un invariant de la charte.

### 4.5 Majeur P1 — le prototype mobile n’est pas le flux client CDC

Le prototype est fidèle à la **planche 1 marketplace**, mais le CDC §8 décrit
une application client de collecte :

- accueil avec demande en cours, dernier statut, historique ;
- demande en 5 étapes avec lieu, créneau, photos, récapitulatif, référence ;
- suivi de statut, paiement, réception ;
- historique, réclamation, assistance ;
- profil et lieux.

Le prototype :

- accueil marketplace ;
- formulaire réduit ;
- suivi simulé ;
- proposition commerciale sur une annonce ;
- profil statique.

Il faut soit **repositionner `/app` comme prototype marketplace** avec un D0
distinct, soit **l’aligner sur le flux client CDC**. Les deux ne peuvent pas
être revendiqués sous le même nom.

### 4.6 Majeur P1 — landing incomplète sur le territoire

`PUB-04` exige « Le rôle des zones et du matching est expliqué ». La landing
parle de « réseau territorial » et de « Cameroun », mais n’explique pas :

- les zones ;
- la correspondance besoin/capacité ;
- la couverture réelle du pilote.

Il manque une section ou un bloc explicite, ou un avenant D0 de descoopage.

### 4.7 Majeur P1 — tailles et accessibilité

- 29 occurrences de tailles de texte arbitraires (`text-[10px]`,
  `text-[11px]`, etc.) dans S0.3/S0.4, contre la règle « tokens uniquement ».
- Plusieurs filtres/segments sont à 32–36 px, sous la cible de 44 px de
  `03 §12`.
- L’audit AA est partiel ; pas de test lecteur d’écran, pas de test
  `prefers-reduced-motion` complet, pas de test de zoom 200 %.
- `C11` est déjà noté **1/3** dans `CONFORMITE.md` ; les nouveaux écrans ne
  relèvent pas la note.

### 4.8 Majeur P1 — retours et mutations

`AGENTS.md` et `M-NOTIFY` exigent `sonner` / toasts pour les mutations.
Les prototypes utilisent des bandeaux inline (`role="status"`), ce qui est
correct pour un prototype sans backend, mais ne respecte pas la règle de
mutation (écriture backend + `invalidate()` + toast). À trancher : prototype
explicitement non fonctionnel ou implémentation réelle.

### 4.9 Mineur P2 — assets, contact, appareil réel

- Photos/illustrations définitives absentes ; illustration vectorielle locale.
- Carte illustrative, pas de fournisseur validé (Q-016).
- Canal de contact non publié.
- Pas de test sur mobile réel.
- Pas de mesure de performance.

---

## 5. Ce qui est déjà conforme

| Élément | Preuve |
|---|---|
| Pile technique | Next.js 15, tRPC, Drizzle, PostgreSQL, NextAuth, Turborepo, TS strict |
| Build et CI | lint/typecheck/test/build verts ; CI preview verte ; verify-deployment main vert |
| Tests | 82 tests / 13 fichiers |
| Navigation et routes | `/`, `/app` et sous-routes répondent 200 |
| `noindex` sur `/app` | Métadonnées vérifiées |
| Absence de secrets | Aucun secret ajouté |
| Absence de ressources externes | Aucun asset distant à l’exécution |
| Absence de faux succès | Feedback « prototype non envoyé » |
| Absence de module `FAIT` | S0-07/S0-08 restent à auditer |
| Livraison Git | `main` et `preview` alignés sur `8c056d7` |
| Vercel | Aucun déploiement |

---

## 6. Plan de correction priorisé

### P0 — avant toute revendication de conformité ou communication publique

| # | Action | Critère d’acceptation | Preuve |
|---|---|---|---|
| P0-01 | Trancher les chiffres de `/` : retrait ou amendement D0 validé | `/` sans chiffre d’activité, ou D0 amendé et validé | Capture + D0 + décision |
| P0-02 | Créer le D0 du prototype `/app` (ou retirer son lien public) | D0 validé : périmètre, données, auth, `noindex`, hors production | D0 + validation |
| P0-03 | Créer le G0 `/app` | Routes, composants, états, tests, absence de DB/API | G0 + checklist |
| P0-04 | Mettre à jour `03_SPECIFICATIONS_UX_UI.md` et écrire l’ADR de direction | Inter, palette, cartes, 5 onglets, accueil marketplace justifiés | ADR + `03` |
| P0-05 | Trancher 4 vs 5 onglets et le sens de l’accueil | Décision écrite, `03` et code alignés | ADR + capture |
| P0-06 | Créer `packages/i18n/fr.json` et externaliser les textes | Aucun texte utilisateur en dur dans les nouveaux TSX | `rg` + tests |
| P0-07 | Ajouter les lignes de traçabilité S0-07/S0-08 (ou N/A justifié) | Mapping exigence → code → preuve | `CDC-TRACEABILITY.md` |
| P0-08 | Mettre à jour le G0 public-site pour `MobileNav` et `/app` | G0 aligné sur l’architecture réelle | G0 |
| P0-09 | Ajouter la section territoire/matching | `PUB-04` couvert | Page + capture |
| P0-10 | Décider du positionnement `/app` : prototype marketplace ou flux client CDC | D0 distinct ou alignement §8 | D0 + ADR |

### P1 — avant audit de conformité complet

| # | Action | Critère d’acceptation |
|---|---|---|
| P1-01 | Remplacer les tailles arbitraires par l’échelle de tokens | Aucun `text-[…]` dans les nouveaux écrans |
| P1-02 | Passer les filtres/segments à 44 px | Audit tactile |
| P1-03 | Compléter les états loading/error/empty des parcours | Revue UX |
| P1-04 | Ajouter les toasts ou documenter l’exception prototype | Règle mutations |
| P1-05 | Audit AA complet (zoom 200 %, lecteur d’écran, reduced motion) | Rapport accessibilité |
| P1-06 | Ajouter un test visuel/E2E landing + mobile | CI |
| P1-07 | Neutraliser « Ahmed » ou le déclarer explicitement démo | Contenu |
| P1-08 | Ajouter un canal de contact validé | D0 + page |
| P1-09 | Mesurer LCP/CLS et le budget mobile | C24 |
| P1-10 | Tester sur Android réel | Rapport |

### P2 — avant pilote

| # | Action |
|---|---|
| P2-01 | Remplacer les placeholders par des assets validés |
| P2-02 | Implémenter les écrans desktop de la planche 2 |
| P2-03 | Brancher messagerie, demandes, propositions sur le backend |
| P2-04 | Guards serveur, RLS, tests de refus par rôle |
| P2-05 | Paiements/abonnements selon décisions D1→D16 |
| P2-06 | Contact, CMS, analytics et mentions légales |

---

## 7. Décisions à ouvrir

| ID proposé | Décision | Recommandation |
|---|---|---|
| Q-040 | Valider la direction planche 3/1/2 et remplacer la direction « Cadastre vivant » | Oui, avec ADR et mise à jour de `03` |
| Q-041 | Les chiffres 25k/1 200/87 % sur `/` | Les retirer du public ; les garder éventuellement en interne/prototype |
| Q-042 | `/app` : prototype public, prototype interne ou futur produit | Prototype interne/noindex jusqu’à D0 ; lien public retiré ou clairement cadré |
| Q-043 | 4 ou 5 onglets, et accueil client ou marketplace | 5 onglets pour le prototype marketplace ; D0 distinct ; ne pas confondre avec le flux client CDC |
| Q-044 | Priorité i18n | Obligatoire avant conformité ; créer `packages/i18n` |
| Q-045 | Canal de contact public | Attendre une adresse validée ; ne pas inventer |

---

## 8. Mise à jour post-corrections S0.6 — 02/12/2026

Les corrections suivantes ont été appliquées sans changer le statut des
modules CDC :

| Point | État |
|---|---|
| P0-01 chiffres de la landing | **Fait** : retirés, remplacés par 3 piliers sans chiffres |
| P0-02 D0 `/app` | **Fait** : `docs/modules/app-mobile/00_D0_CADRAGE.md` |
| P0-03 G0 `/app` | **Fait** : `docs/modules/app-mobile/01_G0_PLAN.md` |
| P0-04 spécification / ADR design | **Fait** : ADR-020 + `03` §17 aligné |
| P0-05 4 vs 5 onglets | **Fait** : prototype marketplace à 5 onglets, CDC client à 4 onglets |
| P0-06 i18n | **Conforme pour S0.3/S0.4** : `packages/i18n` créé, landing, UI `/app` et données de démo externalisées ; pages back-office/login hors périmètre encore à migrer |
| P0-07 traçabilité | **Partiel** : bloc S0 ajouté dans `CDC-TRACEABILITY.md`, pas de conformité CDC |
| P0-08 G0 public-site | **Fait** : `MobileNav`, `/app`, absence de chiffres documentés |
| P0-09 territoire/matching | **Fait** : section `#territoire` |
| P0-10 positionnement `/app` | **Fait** : D0 prototype distinct ; application client CDC reste à faire |
| P1-01 tailles arbitraires | **Fait** : `text-micro`, `text-2xs`, `text-3xs` |
| P1-02 cibles tactiles | **Partiel** : actions principales à 44 px ; audit exhaustif à finir |
| P1-04 toasts | **Ouvert** |
| P1-05 audit AA | **Ouvert** |
| P1-06 E2E visuel CI | **Partiel** : CDP manuel, pas dans la CI |
| P1-07 contenu « Ahmed » | **Ouvert** : prototype `noindex` uniquement |
| P1-08 canal de contact | **Ouvert** |
| P1-09 performance | **Ouvert** |
| P1-10 appareil réel | **Ouvert** |

### Ce qui reste bloquant

- **i18n** : `packages/i18n` existe, la landing, l’UI `/app` et les données de
  démonstration sont externalisées ; les pages back-office/login restent hors
  périmètre S0.3/S0.4 et doivent être migrées séparément.
- **Application client CDC §8** : non implémentée ; `/app` est un prototype
  marketplace distinct.
- **Backend, guards et RLS** : absents sur les parcours de démonstration.
- **Audit AA complet, lecteur d’écran, zoom 200 %** : à faire.
- **Performance et test mobile réel** : non mesurés.
- **Assets définitifs** : absents.
- **Canal de contact** : non publié.
- **Desktop planche 2** : non implémenté.
- **Toasts** : non branchés.

### Conclusion après corrections

La landing respecte désormais le D0 sur les chiffres, le territoire et le lien
`/app`. Le prototype `/app` dispose d’un D0/G0 distinct et n’est plus confondu
avec le flux client CDC. **La conformité CDC complète n’est toujours pas
atteinte** ; le statut reste `IMPLÉMENTÉ — À AUDITER`.

---

## 9. Conclusion

Le livré est un **bon prototype visuel** et un **mauvais dossier de
conformité** si on le présente comme terminé. La fidélité aux planches est
réelle ; la conformité CDC ne l’est pas.

Le statut correct reste :

- **S0-07** : `IMPLÉMENTÉ — À AUDITER`
- **S0-08** : `IMPLÉMENTÉ — À AUDITER`
- **S0-09** : audit livré, corrections partielles
- **S0-10** : corrections post-audit
- **Aucun module CDC `FAIT`**
- **Aucune revendication « sans faille »**

La prochaine action n’est plus d’ajouter un écran. L’i18n S0.3/S0.4 est
externalisée ; le **D0/G0 de l’application client CDC** est proposé dans
`docs/modules/client-app/` et attend la validation du porteur (Q-046→Q-053)
avant tout code.
