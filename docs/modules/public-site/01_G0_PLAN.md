# G0 — Plan technique du site public

**Module** : Site public / présentation
**Date** : 01/12/2026
**Statut** : **G0 validé pour la tranche de présentation** (délégation du
porteur du 01/12/2026).
**D0** : `docs/modules/public-site/00_D0_CADRAGE.md`

---

## 1. Fichiers

| Fichier | Changement |
|---|---|
| `packages/ui/src/tokens.css` | Tokens WasteConnect : couleurs, typographie, espacements, mouvement |
| `apps/web/src/app/globals.css` | Thème Tailwind, focus, sélection, mouvement, reduced-motion |
| `apps/web/src/components/ui/*` | Button, Badge, Field, Progress, Logo, SectionLabel |
| `apps/web/src/components/territory-map.tsx` | Carte territoriale illustrative |
| `apps/web/src/app/page.tsx` | Page publique complète |
| `apps/web/src/app/prototype/onboarding/page.tsx` | Prototype mobile |
| `apps/web/src/components/onboarding-prototype.tsx` | Parcours en 5 étapes, sans serveur |
| `apps/web/src/app/layout.tsx` | Polices next/font et métadonnées |
| `docs/03_SPECIFICATIONS_UX_UI.md` | Direction artistique et design system |
| `docs/09-IDENTITE-VISUELLE.md` | Palette et règles |
| `docs/08-PLAN-MISE-EN-OEUVRE.md` | Plan et tranche active |

Aucune migration, aucun routeur tRPC, aucune donnée.

---

## 2. Architecture

- Page serveur (`page.tsx`), aucun état client.
- Sections statiques, ancres, `<details>` pour la FAQ.
- Liens réels : `/login`.
- Aucune dépendance externe.
- Tokens via classes Tailwind (`bg-bg`, `text-ink`, `bg-accent`, etc.).
- SVG décoratif inline autorisé.

---

## 3. Tests

| Test | Vérifie |
|---|---|
| `pnpm lint` | Style |
| `pnpm typecheck` | Types |
| `pnpm build` | Production |
| `curl /` | 200 + contenu clé |
| Revue contraste | AA |
| Revue contenu | Aucun prix/chiffre/faux bouton |

---

## 4. Risques

| Risque | Parade |
|---|---|
| Page trop prometteuse | Statut pilote explicite |
| Faux bouton d'inscription | Aucun bouton tant que le flux n'existe pas |
| Couleurs en dur | Tokens uniquement |
| Surcharge visuelle | Sections courtes, hiérarchie claire |
| Accessibilité | Contraste, focus, sémantique |

---

## 5. Porte G0

- [x] Fichiers et impacts.
- [x] Aucun impact DB/API.
- [x] Tests prévus.
- [x] Risques identifiés.
- [x] Validation de la tranche.
