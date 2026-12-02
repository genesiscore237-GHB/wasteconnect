# G0 — Plan technique du site public

**Module** : Site public / présentation
**Date** : 01/12/2026
**Statut** : **G0 validé pour la tranche de présentation** (délégation du
porteur du 01/12/2026).
**D0** : `docs/modules/public-site/00_D0_CADRAGE.md`

> **Amendement S0.4 — 02/12/2026** : ajout de `MobileNav` (état client limité),
> du lien `/app` vers le prototype `noindex` et de la section Territoire.
> Aucun chiffre d’activité, aucune API/DB. Voir ADR-020 et le D0 app-mobile.

---

## 1. Fichiers

| Fichier | Changement |
|---|---|
| `packages/ui/src/tokens.css` | Tokens WasteConnect : couleurs, typographie, espacements, mouvement |
| `apps/web/src/app/globals.css` | Thème Tailwind, focus, sélection, mouvement, reduced-motion |
| `apps/web/src/components/ui/*` | Button, Badge, Field, Progress, Logo, SectionLabel |
| `apps/web/src/components/city-bin-illustration.tsx` | Illustration vectorielle de la landing |
| `apps/web/src/components/mobile-nav.tsx` | Menu mobile client, fermeture au clic/lien/Échap |
| `apps/web/src/components/territory-map.tsx` | Carte territoriale illustrative (héritage S0.1) |
| `apps/web/src/app/page.tsx` | Landing S0.4 |
| `apps/web/src/app/app/*` | Prototype mobile, documenté par son D0/G0 |
| `apps/web/src/app/prototype/onboarding/page.tsx` | Prototype mobile |
| `apps/web/src/components/onboarding-prototype.tsx` | Parcours en 5 étapes, sans serveur |
| `apps/web/src/app/layout.tsx` | Police Inter et métadonnées |
| `docs/03_SPECIFICATIONS_UX_UI.md` | Direction artistique et design system |
| `docs/09-IDENTITE-VISUELLE.md` | Palette et règles |
| `docs/08-PLAN-MISE-EN-OEUVRE.md` | Plan et tranche active |

Aucune migration, aucun routeur tRPC, aucune donnée.

---

## 2. Architecture

- Page serveur pour le contenu de `/`.
- Un état client limité au menu mobile (`MobileNav`) : ouverture/fermeture,
  fermeture au clic extérieur, à Échap et au clic d’un lien.
- Sections statiques, ancres, `<details>` pour la FAQ.
- Liens réels : `/login`, `/app` (prototype `noindex`).
- Aucune donnée d’activité sur `/`.
- Aucun appel DB/API sur `/`.
- Tokens via classes Tailwind (`bg-bg`, `text-ink`, `bg-accent`, etc.).
- SVG décoratif inline autorisé.
- Aucune dépendance externe à l’exécution.

---

## 3. Tests

| Test | Vérifie |
|---|---|
| `pnpm lint` | Style |
| `pnpm typecheck` | Types |
| `pnpm build` | Production |
| `curl /` | 200 + contenu clé |
| `curl /app` | 200 + `noindex` |
| CDP 360/390/1440 | Pas de débordement horizontal |
| CDP menu mobile | Ouverture, fermeture au clic d’un lien, à Échap et au clic extérieur |
| Revue contenu | Aucun prix, aucun chiffre d’activité, aucun faux bouton |

---

## 4. Risques

| Risque | Parade |
|---|---|
| Page trop prometteuse | Statut pilote explicite |
| Faux bouton d'inscription | Aucun bouton tant que le flux n'existe pas |
| Chiffres fictifs | Aucun chiffre d’activité sur `/` ; stats de la planche non reprises |
| Confusion `/app` / production | Lien « Démo mobile » + `noindex` + D0 dédié |
| État client | `MobileNav` limité au menu ; aucun appel API |
| Couleurs en dur | Tokens uniquement |
| Surcharge visuelle | Sections courtes, hiérarchie claire |
| Accessibilité | Contraste, focus, sémantique, audit AA à compléter |

---

## 5. Porte G0

- [x] Fichiers et impacts.
- [x] Aucun impact DB/API.
- [x] Tests prévus.
- [x] Risques identifiés.
- [x] Validation de la tranche.
