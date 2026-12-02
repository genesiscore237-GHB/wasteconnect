# G0 — Plan technique du prototype mobile `/app`

**Module** : Prototype application mobile marketplace

**Date** : 02/12/2026

**Statut** : **G0 de prototype validé sous GO porteur du 02/12/2026**

**D0** : `docs/modules/app-mobile/00_D0_CADRAGE.md`

---

## 1. Fichiers

| Fichier | Rôle |
|---|---|
| `apps/web/src/app/app/layout.tsx` | Shell, `DemoBanner`, bottom nav, `noindex` |
| `apps/web/src/app/app/page.tsx` | Accueil |
| `apps/web/src/app/app/besoin/page.tsx` | Entrée du besoin |
| `apps/web/src/components/app/need-form.tsx` | Formulaire simulé |
| `apps/web/src/app/app/explorer/page.tsx` | Explorer |
| `apps/web/src/components/app/explorer.tsx` | Recherche, filtres, onglets |
| `apps/web/src/app/app/annonces/[id]/page.tsx` | Détail d’annonce |
| `apps/web/src/app/app/annonces/[id]/proposition/page.tsx` | Proposition |
| `apps/web/src/components/app/proposal-form.tsx` | Formulaire simulé |
| `apps/web/src/app/app/collecteurs/page.tsx` | Collecteurs |
| `apps/web/src/components/app/collectors-view.tsx` | Recherche, filtres, fiches |
| `apps/web/src/app/app/activites/page.tsx` | Activités de démonstration |
| `apps/web/src/app/app/messages/page.tsx` | Messages de démonstration |
| `apps/web/src/app/app/profil/page.tsx` | Profil de démonstration |
| `apps/web/src/lib/demo.ts` | Données fictives |
| `apps/web/src/components/app/*` | Cartes, header, nav, carte, média, chips |
| `apps/web/src/components/icons.tsx` | Icônes locales |

Aucune migration, aucun routeur tRPC, aucune écriture DB.

---

## 2. Architecture

- Routes Next.js App Router sous `/app`.
- Layout serveur ; `DemoBanner` et `BottomNav` client uniquement pour la
  navigation active.
- Aucun appel réseau pour les données : tout vient de `lib/demo.ts`.
- Formulaires client avec état local, sans mutation serveur.
- `metadata.robots = noindex, nofollow`.
- `viewportFit: cover` et safe area.
- Aucune ressource externe à l’exécution.

---

## 3. Tests

| Test | Vérifie |
|---|---|
| `pnpm lint` | Style |
| `pnpm typecheck` | Types |
| `pnpm test` | 82 tests existants |
| `pnpm build` | Build de production |
| `curl /app` | 200 + `noindex` |
| CDP 360/390 | Pas de débordement horizontal |
| CDP interactions | Besoin, filtres, collecteurs, proposition, messages |
| Captures | `docs/screenshots/mobile-2026-12-02/` |

---

## 4. Risques

| Risque | Parade |
|---|---|
| Confondre le prototype avec l’app client CDC | D0 dédié + bandeau + documentation |
| Faux succès | Feedback explicite « non envoyé » |
| Données fictives prises pour réelles | Bandeau + `noindex` + rapport |
| Faux bouton | Tous les CTA ont une action locale ou une page cible |
| Débordement mobile | Audit CDP 360/390 |
| Accessibilité incomplète | Reste à auditer (P1 de S0-09) |
| i18n | Dette identifiée ; à brancher avant conformité |

---

## 5. Porte G0

- [x] Fichiers et impacts.
- [x] Aucun impact DB/API.
- [x] Tests prévus.
- [x] Risques identifiés.
- [x] D0 de prototype validé.
- [x] Périmètre distinct de l’application client CDC.
