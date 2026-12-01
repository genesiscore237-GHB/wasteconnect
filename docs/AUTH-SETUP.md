# AUTH-SETUP.md — Authentification et sessions

> Socle P1b : NextAuth v5, session PostgreSQL, Argon2id, verrouillage, RBAC serveur.
> À utiliser sur une base de test ou de développement, jamais sur la production
> sans validation humaine et secrets dédiés.

## 1. Variables d'environnement

Créer **`apps/web/.env.local`** (ignoré par Git) :

```env
DATABASE_URL=postgres://user:password@host:5432/wasteconnect
AUTH_SECRET=REPLACE_WITH_32_CHARACTERS_MINIMUM
AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
GENESIS_TENANT_CODE=ENT-WASTECONNECT
```

`AUTH_SECRET` doit faire **32 caractères minimum**. En production :
`openssl rand -base64 48`. Ne jamais utiliser la valeur de développement.

Pour les scripts DB (Drizzle, seed, tests), exporter les mêmes variables dans le
shell ou créer un `.env` local non commité.

## 2. Base et compte admin

```bash
pnpm db:migrate
SEED_ADMIN_EMAIL=admin@example.cm \
SEED_ADMIN_PASSWORD='UnMotDePasseFort!2026' \
SEED_TENANT_CODE=ENT-WASTECONNECT \
pnpm db:seed
```

Le seed ne crée **aucun mot de passe par défaut**. Sans `SEED_ADMIN_*`, il crée
uniquement le tenant, les rôles et les permissions.

## 3. Tests d'intégration

```bash
# Service auth (Argon2, session, révocation, 1 session active, verrouillage)
pnpm auth:check

# RBAC (admin autorisé, client refusé par le serveur)
pnpm rbac:check

# E2E HTTP (nécessite le serveur de dev)
pnpm --filter @wasteconnect/web dev
# dans un autre terminal :
E2E_EMAIL=admin@example.cm E2E_PASSWORD='...' pnpm auth:e2e
```

La CI exécute `auth:check`, `rbac:check`, l'immutabilité et la RLS dans le job
`db-integration` avec un PostgreSQL 17 éphémère.

## 4. Règles appliquées

- Mot de passe : Argon2id (mémoire 19 MiB, 2 passes, parallélisme 1).
- Verrouillage : 5 échecs → 15 minutes, journalisé en base (`failed_attempts`, `locked_until`).
- Session : en base, jeton opaque **haché SHA-256**, expiration absolue 24 h,
  inactivité 60 min, `lastSeenAt` throttlé.
- Une seule session active : toute nouvelle connexion révoque les précédentes.
- `tokenVersion` : révocation globale possible.
- Déconnexion : révoque la session en base puis supprime le cookie NextAuth.
- TOTP : module RFC 6238 et politique par rôle prêts ; le flux d'enrollment et
  l'exigence au login restent à brancher (C6).
- Aucune autorisation côté client : les procédures tRPC protégées revalident la
  session en base et les permissions serveur.
- RBAC runtime : `users.role` + `user_roles` sont chargés à chaque requête ;
  les permissions effectives viennent de `role_permissions`. Un rôle ajouté ou
  retiré s'applique sans reconnexion. Un compte sans rôle reconnu est refusé
  (`role_missing` / `NO_ROLE`).

## 5. Ce qui n'est pas encore fait

- Enrollment TOTP et vérification au login.
- Réinitialisation de mot de passe.
- Rate limiting sur `/api/auth/*`.
- Audit applicatif des connexions/déconnexions (table `audit_logs` prête).
- UI d'attribution des rôles multiples (ADM-02).
- Tests E2E Playwright (le test HTTP Node couvre le parcours de base).
