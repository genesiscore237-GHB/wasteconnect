# D0 — Prototype application mobile marketplace `/app`

**Module** : Prototype de démonstration mobile (hors application client CDC)

**Date** : 02/12/2026

**Statut** : **D0 de prototype validé sous GO porteur du 02/12/2026**. Ce
document ne vaut **pas** D0 de l’application client CDC §8. Il encadre
uniquement un prototype visuel et interactif, sans backend.

**Sources** :

- planche 1 « parcours mobile marketplace » ;
- `docs/RAPPORT-MAQUETTES-2026-12-02.md` ;
- `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §8 (pour mémoire, hors périmètre) ;
- `03_SPECIFICATIONS_UX_UI.md` §4.2/4.4/17 (mise à jour direction) ;
- `AGENTS.md`, `docs/CHECKLIST-MODULE.md` ;
- décisions Q-040, Q-041, Q-042, Q-043.

---

## 1. Objectif

Valider avec le porteur la structure, le langage visuel et les interactions
d’un **parcours marketplace mobile** inspiré de la planche 1, avant tout
branchement backend.

Le prototype doit permettre de :

- parcourir les annonces et les collecteurs ;
- simuler une demande de collecte ;
- simuler une proposition sur une annonce ;
- vérifier la navigation à 5 onglets ;
- montrer les états vides, les filtres et les feedbacks ;
- ne jamais faire croire qu’une action serveur a eu lieu.

---

## 2. Périmètre

### Inclus

- Routes `/app`, `/app/besoin`, `/app/explorer`,
  `/app/annonces/[id]`, `/app/annonces/[id]/proposition`,
  `/app/collecteurs`, `/app/activites`, `/app/messages`, `/app/profil`.
- Shell mobile max. 430 px, bottom nav 5 onglets, `DemoBanner`.
- Données fictives locales dans `apps/web/src/lib/demo.ts`.
- Annotation `Démonstration — données fictives` et `noindex`.
- Lien depuis la landing publique, clairement libellé « Démo mobile ».
- Recherche, filtres, formulaires locaux, feedbacks de prototype.
- Captures de référence et rapport.

### Exclu

- Authentification et comptes réels.
- Création, lecture ou écriture de demandes en base.
- Devis, missions, preuves, réception, paiements, réclamations.
- Messagerie réelle, notifications, upload de photos.
- RLS, guards serveur, tRPC métier pour ces écrans.
- Fiche collecteur détaillée.
- Application client CDC §8 complète (accueil demande en cours, suivi,
  historique, assistance).
- Toute promesse de disponibilité, de prix ou de couverture.
- Production et référencement public.

---

## 3. Exigences normalisées

| ID | Exigence | Critère d’acceptation |
|---|---|---|
| APP-PROTO-01 | 6 écrans de la planche 1 | Routes et captures présentes |
| APP-PROTO-02 | Navigation 5 onglets | Accueil, Explorer, Activités, Messages, Profil ; `aria-current` |
| APP-PROTO-03 | Accueil de démonstration | Salutation, lieu, hero, actions rapides, annonces proches |
| APP-PROTO-04 | Besoin simulé | Type, catégorie, quantité, localisation ; feedback explicite « non envoyée » |
| APP-PROTO-05 | Explorer | Recherche, filtres, bascule Besoins/Offres, états vides |
| APP-PROTO-06 | Détail d’annonce | Média, badges, prix, description, disponibilité, CTA |
| APP-PROTO-07 | Collecteurs | Carte illustrative, recherche, filtres, fiches démo |
| APP-PROTO-08 | Proposition simulée | Type d’offre, prix, transport, estimation, message, feedback « non envoyée » |
| APP-PROTO-09 | Activités / messages / profil | Écrans de démonstration, états « Bientôt », pas de faux envoi |
| APP-PROTO-10 | Données fictives signalées | `DemoBanner` + `noindex` + note sur les écrans |
| APP-PROTO-11 | Aucun faux succès | Les formulaires indiquent explicitement qu’aucun serveur n’est appelé |
| APP-PROTO-12 | Aucune ressource externe | Aucune image, police ou carte distante à l’exécution |
| APP-PROTO-13 | Responsive / tactile | 360 et 390 px sans débordement ; cibles ≥ 44 px pour les actions |
| APP-PROTO-14 | Preuves | Captures, rapport, lint/typecheck/test/build |
| APP-PROTO-15 | Hors production | `noindex`, aucun lien d’inscription ou paiement |

---

## 4. Mapping

| Exigence | Écran / composant | Test / preuve |
|---|---|---|
| APP-PROTO-01/03 | `app/app/page.tsx` | `home.png` |
| APP-PROTO-04 | `components/app/need-form.tsx` | `besoin.png`, `besoin-submitted.png` |
| APP-PROTO-05 | `components/app/explorer.tsx` | `explorer*.png` |
| APP-PROTO-06 | `app/app/annonces/[id]/page.tsx` | `detail.png` |
| APP-PROTO-07 | `components/app/collectors-view.tsx` | `collecteurs*.png` |
| APP-PROTO-08 | `components/app/proposal-form.tsx` | `proposition*.png` |
| APP-PROTO-09 | `activities-view.tsx`, `messages-view.tsx`, `profil/page.tsx` | captures + CDP |
| APP-PROTO-10/11/15 | `app/app/layout.tsx`, `demo-banner.tsx` | `noindex` + texte |
| APP-PROTO-13 | audit CDP 360/390 | métriques `scrollWidth` |

---

## 5. Décisions liées

- **Q-040** : direction planche 3/1/2 validée par GO porteur.
- **Q-041** : chiffres retirés de la landing publique.
- **Q-042** : `/app` reste un prototype public `noindex`, avec ce D0.
- **Q-043** : 5 onglets pour le prototype marketplace, sans remplacer le flux
  client CDC cible.

---

## 6. Limites

- Le prototype n’est pas l’application client CDC §8.
- Les formulaires ne créent aucune donnée.
- Les messages, activités et profil sont des coquilles de démonstration.
- La carte est illustrative.
- Les photos sont remplacées par des visuels locaux.
- Aucun test sur appareil physique.
- L’UI du prototype est externalisée dans `packages/i18n` ; les données de
  démonstration (`lib/demo.ts`) restent à migrer.

---

## 7. Porte D0

- [x] Périmètre inclus/exclu.
- [x] Sources citées.
- [x] Exigences et critères d’acceptation.
- [x] Mapping routes/composants/preuves.
- [x] Décisions Q-040 à Q-043 rattachées.
- [x] GO porteur du 02/12/2026.
- [x] Confirmation explicite : **ce D0 ne vaut pas D0 CDC de l’application
  client**.
