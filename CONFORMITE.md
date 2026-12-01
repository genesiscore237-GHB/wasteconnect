# CONFORMITE.md — WasteConnect vs charte Genesis

Évaluation au **01/12/2026** — projet en **P1d.2** (socle + back-office partiel).
Grille alignée sur le template (`C1→C24`).
Notation 0 = absent · 1 = ébauche · 2 = partiel/non vérifié · 3 = complet et testé.
`—` = non applicable au profil SaaS.

> **Note de gouvernance** : la charte §10 définit 18 critères (max 54) avec un seuil
> “Conforme ≥ 46/54”. Le template et cette grille utilisent 24 critères (max 72).
> Le seuil interne retenu est provisoirement **61/72**, en attendant l'alignement
> officiel (voir `DECISIONS.md` ADR-010).

> **Recadrages SaaS et territorial (01/12/2026)** : la grille C1→C24 couvre le
> socle technique et les opérations, pas encore la couche SaaS (profils,
> organisations, offres, abonnements, paiements d'accès, entitlements) ni le
> moteur territorial (publications, matching, propositions, accords, matières,
> transport). Voir `docs/06-RECADRAGE-SAAS.md` et
> `docs/07-RECADRAGE-TERRITORIAL.md`. Aucun critère SaaS/territorial n'est
> réputé conforme avant validation et implémentation.

| # | Critère | Module | Note | Preuve / écart |
|---|---|---|---|---|
| C1 | Dossier + docs obligatoires présents | — | 3 | `README`, `AGENTS`, `CONFORMITE`, `DECISIONS`, `QUESTIONS`, `PROGRESS`, `CHANGELOG`, `PLAN-IMPLEMENTATION`, `04_AUDIT`, `05_PLAN`, `docs/`, `.env.example` |
| C2 | Identité enregistrée (solution, CUS-, ENT-, jeton) | M-GENESIS | 0 | Non enregistré ; PR Genesis à préparer, jeton non généré |
| C3 | Monorepo conforme au template, TS strict, scope npm | M-CICD | 3 | Monorepo pnpm/Turbo, TS strict, scope `@wasteconnect/*` ; typecheck 7/7, 82 tests, build, lint et CI GitHub verts |
| C4 | Auth : sessions révocables + 5 échecs + 1 session active | M-AUTH | 3 | NextAuth v5 + session DB + 1 active + révocation + verrouillage + Argon2id ; `auth:check` et E2E HTTP |
| C5 | RBAC en base, guard serveur, refus testés par rôle | M-RBAC | 3 | Guard serveur + `permissionProcedure` lisant `role_permissions` à chaque requête ; cumul `users.role` + `user_roles` ; RLS `user_roles`/`role_permissions` ; `rbac:check` union + retrait immédiat |
| C6 | TOTP sur accès distant / rôles sensibles | M-AUTH | 1 | TOTP RFC 6238 + politique par rôle testés ; enrollment et exigence au login à faire |
| C7 | Journal d'audit ajout seul (déclencheurs) | M-AUDIT | 3 | Triggers testés + écritures d'audit référentiels/clients/contacts/adresses/demandes testées |
| C8 | Secrets hors Git + `.env.example` + rotation | M-SEC | 2 | `.env.example` placeholders, `.gitignore` ; rotation non planifiée |
| C9 | Headers HSTS/CSP + rate limiting | M-SEC | 1 | HSTS/CSP/X-Frame/Permissions-Policy dans `next.config.ts` ; rate limiting absent |
| C10 | Tokens Genesis + UX minimale (sonner, états, recherche) | M-UI | 3 | Tokens + login/back-office + référentiels : recherche, toasts, loading/empty/error, Enregistrer explicite |
| C11 | Accessibilité AA + clavier + formats d'affichage | M-UI | 1 | Labels, focus visible, formats français ; audit AA complet à faire |
| C12 | Connecteur Genesis (context, status, gates, SSO, webhooks) | M-GENESIS | 1 | Connecteur préparé (types/health) ; gates/SSO/webhooks à implémenter |
| C13 | Plan officiel `PLAN_DEFINITIONS` uniquement | M-BILLING | 1 | Aucune grille locale ; mapping à valider (ADR-006) |
| C14 | Sauvegarde quotidienne + test de restauration prouvé | M-BACKUP | 0 | À mettre en place au P1 |
| C15 | CI `main` + livraison `main`/`preview` alignées | M-CICD | 3 | CI verte sur `main` et `preview`, `db-integration` PostgreSQL + `verify-deployment` verts, branches alignées |
| C16 | Hébergement conforme ToS (Vercel Pro si facturé) | M-CICD | 0 | Aucun déploiement ; Vercel Pro avant facturation |
| C17 | Migrations append-only + sauvegarde pré-migration | M-BACKUP/M-DB | 2 | Migrations `0000` + `0001_rls` appliquées et validées sur PostgreSQL 17 ; sauvegarde pré-migration non branchée |
| C18 | Aucune suppression physique de données métier | M-SEC | 2 | Règle projet ; aucun modèle de données encore |
| C19 | Isolation tenant (RLS deny-by-default) vérifiée | M-TENANT | 3 | RLS active + contexte `app.tenant_id` par transaction + auth/RBAC/modules exécutés avec un rôle non-superuser (aucune fuite A↔B) |
| C20 | Import/Export avec aperçu + lot annulable | M-IO | 0 | À planifier |
| C21 | Impression A4 + ticket 58/80 + DUPLICATA | M-PRINT | 0 | Reçus/PDF à planifier |
| C22 | Assistant d'installation (M-ONBOARD) complet | M-ONBOARD | 0 | À planifier |
| C23 | Profil edge : outbox idempotente + bandeau “arrêtées à” | M-SYNC | — | **Non applicable** : profil SaaS sans hors ligne (ADR-003/009) |
| C24 | Perf prouvée sur le jeu de charge du CDC | — | 0 | Seuils à définir (Q-018) |

**Score indicatif : 35/72 (C23 non applicable au profil SaaS) — sous le seuil cible 61/72.**
Le socle P1b/P1c/P1d (auth, sessions, RLS, back-office, référentiels, clients,
demandes/devis, RBAC DB-backed et multi-rôle) est livré et testé. Les modules
missions, paiements, réclamations, notifications, rapports, les sauvegardes,
Genesis et le déploiement restent à livrer. Aucun critère de sécurité n'est
réputé conforme tant que le code et les tests correspondants n'existent pas.

**Bloquants avant facturation** : C4, C5, C7, C8, C12, C13, C14.

> **Audit RBAC (01/12/2026)** : C5 repassé à 3 après correction P1d.4.
> Le runtime lit `user_roles` + `role_permissions` à chaque requête, avec RLS
> sur les tables de liaison. Preuves : `docs/VALIDATION-DB-2026-12-01.md`.

## Note — conformité métier CDC

La grille C1–C24 couvre le socle technique et la sécurité, pas la conformité
fonctionnelle au CDC. Celle-ci est suivie dans `docs/CDC-TRACEABILITY.md` :
chaque exigence métier a une source CDC, un mapping code et une preuve. Un module
n'est `FAIT` que si toutes ses lignes sont `Conforme`.

## Prochaines révisions

1. P1e : D0 collecteurs/missions, puis implémentation.
2. Fin P0 : identité Genesis, maquettes, décisions Q-001→Q-020.
3. Fin P1 : missions, collecteurs, paiements, réclamations, rapports, sauvegardes, Genesis.
4. Fin P2/P3 : PWA collecteur, application client, tests E2E.
5. Avant pilote facturé : grille ≥ 61/72, aucun 0 bloquant, test de restauration prouvé.
