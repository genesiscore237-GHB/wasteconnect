# Validation — Direction artistique et prototype

**Date** : 02/12/2026
**Périmètre** : page publique `/`, design system, prototype `/prototype/onboarding`, audit visuel et responsive.
**Environnement** : build de production Next.js, serveur local port 3100, Chrome headless avec CDP.

> **Note de succession (02/12/2026)** : la direction « Cadastre vivant » et la
> palette de cette validation ont été remplacées par la direction validée
> S0.3 (planches 1-3) : Inter, feuille vectorielle, palette verte accessible.
> La landing publique a été migrée en S0.4. Voir
> `docs/09-IDENTITE-VISUELLE.md`, `docs/RAPPORT-PROTOTYPE-MOBILE-2026-12-02.md`
> et `docs/RAPPORT-LANDING-2026-12-02.md`. Les captures et métriques de ce
> document restent des preuves de l'audit S0.2.

---

## 1. Skills et outils

### Installés et vérifiés

| Skill | Source | Licence | Usage |
|---|---|---|---|
| `frontend-design` | github.com/anthropics/skills | Apache-2.0 | Direction artistique, anti-générique |
| `design-system` | github.com/nextlevelbuilder/ui-ux-pro-max-skill | MIT | Tokens, composants, états |
| `mobile-native` | github.com/emilkowalski/skills | MIT | Mobile, viewport, inputs |
| `animation-performance` | github.com/emilkowalski/skills | MIT | Propriétés animées, frame budget |

### Étudiés, non installés

| Ressource | Statut | Raison |
|---|---|---|
| `ui-ux-pro-max` (skill principal) | Non installé | Redondance avec `design-system` |
| `rcs-frontend` | Non installé | Workflow large, risque de conflit |
| Vercel Agent Skills | Non installé | Aucune licence explicite dans le dépôt |
| OpenAI `figma-implement-design` | Non installé | Figma MCP non connecté |

### Outils

| Outil | Statut |
|---|---|
| Chrome headless + CDP | Utilisé pour captures et métriques |
| Figma MCP | Non connecté |
| Penpot | Non installé |
| Storybook | Non installé |
| Playwright | Non branché |

---

## 2. Captures

Les captures sont dans `docs/screenshots/` :

- `public-desktop-0.png` à `public-desktop-4500.png` ;
- `public-mobile-0.png` à `public-mobile-7500.png` ;
- `onboarding-mobile.png`.

---

## 3. Métriques

| Contexte | Largeur | Scroll width | Hauteur |
|---|---|---|---|
| Mobile | 390 | 390 | 8258 |
| Desktop | 1440 | 1425 | 4783 |

Aucun débordement horizontal détecté. Les captures ont été produites après
`Emulation.setDeviceMetricsOverride`.

---

## 4. Routes

| Route | Résultat |
|---|---|
| `/` | 200 |
| `/login` | 200 |
| `/gestion` anonyme | 307 |
| `/prototype/onboarding` | 200, `noindex` |

---

## 5. Corrections issues de l'audit

- Header mobile : bouton de connexion déplacé dans le menu pour éviter le
  débordement.
- Carte : largeur contrainte, ratio carré, `min-w-0` sur les colonnes.
- Garde `overflow-x-clip` sur la page.
- Contrastes vérifiés et documentés.
- Focus visible, `prefers-reduced-motion`, zones tactiles, inputs 16 px,
  `min-h-dvh`, `safe-area-inset-bottom` dans le prototype.
- Palette révisée : fond chalk froid, encre forêt, accent forêt, terre rare.
  Le combo crème + serif + terracotta + cartes a été évité.

---

## 6. Contenu et honnêteté

> Cette section décrit le prototype `/prototype/onboarding` et la page
> publique de S0.2. Le prototype `/app` de S0.3 contient des prix et des noms
> de démonstration, mais les signale en permanence par le bandeau
> « Démonstration — données fictives ».

- Aucun prix affiché sur la page publique et le prototype d'onboarding.
- Aucun partenaire nommé.
- Aucun chiffre d'activité.
- Aucun témoignage.
- Aucun bouton d'inscription factice.
- Le prototype indique explicitement qu'aucune donnée n'est enregistrée.
- Les exemples de zones sont marqués comme illustrations.

---

## 7. Limites

- Pas de test sur appareil physique réel.
- Pas de test visuel automatisé (Playwright non branché).
- Pas de Figma/Penpot : conception directement dans le code.
- `next/font` télécharge les polices au build ; fallbacks système définis.
- Le prototype ne réalise aucune inscription ni paiement.
- Les composants du back-office existant n'ont pas encore été migrés vers le
  nouveau design system ; la page publique et le prototype servent de référence.
