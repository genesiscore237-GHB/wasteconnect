# Validation — Site public et identité visuelle

> **Note** : la palette et l'audit visuel ont été révisés le 02/12/2026
> (direction « Cadastre vivant », design system, prototype). Voir
> `docs/VALIDATION-DESIGN-2026-12-02.md`.
>
> **Succession (02/12/2026)** : la landing publique a ensuite été alignée sur
> la direction validée S0.3/S0.4. Voir `docs/09-IDENTITE-VISUELLE.md` et
> `docs/RAPPORT-LANDING-2026-12-02.md`. Ce document reste l'audit historique du
> 01/12/2026.

**Date** : 01/12/2026
**Périmètre** : Sprint 0.1 — page publique `/`, palette écologique, D0/G0.
**Environnement** : PostgreSQL local non requis pour la page ; build de
production Next.js ; serveur `next start` sur le port 3102.

---

## 1. Commandes exécutées

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
next start -p 3102
curl http://localhost:3102/
curl http://localhost:3102/login
curl http://localhost:3102/gestion
```

---

## 2. Résultats

| Contrôle | Résultat |
|---|---|
| `pnpm lint` | Vert |
| `pnpm typecheck` | 7/7 packages |
| `pnpm test` | 82 tests / 13 fichiers |
| `pnpm build` | Vert, `/` statique |
| `/` sans session | 200 |
| `/login` | 200 |
| `/gestion` anonyme | 307 (redirection) |
| Hero présent | Oui |
| Trois moteurs présents | Oui |
| Mention « Pilote en préparation » | Oui |
| Lien `/register` | Absent |
| Lien `/signup` | Absent |
| Lien `/login` | Présent |
| Couleurs en dur dans la page | Aucune (tokens uniquement) |
| Ressources externes | Aucune |

---

## 3. Contrastes vérifiés

| Paire | Ratio |
|---|---|
| `ink` / `bg` | 13,29:1 |
| `muted` / `bg` | 6,05:1 |
| `accent` / blanc | 8,11:1 |
| `mark` / blanc | 4,95:1 |
| `navy-ink` / `navy` | 6,44:1 |

---

## 4. Contenu et honnêteté

- Aucun prix affiché.
- Aucun partenaire nommé.
- Aucun chiffre d'activité.
- Aucun témoignage.
- Aucun bouton d'inscription factice.
- L'ouverture progressive est annoncée.
- Les exemples de zones sont marqués comme illustrations.

---

## 5. Limites

- La page est statique : pas d'inscription, de recherche ou de publication.
- Le logo, les polices embarquées et les illustrations restent à valider.
- La palette doit être revue sur appareil réel et avec le porteur.
- Aucun test visuel automatisé (pas de Playwright branché).
