# D0 — Socle Auth / RBAC (cumul de rôles et permissions en base)

**Module** : Socle transverse Auth / RBAC
**Date** : 01/12/2026
**Statut** : **D0 validé** — Q-034 option A (01/12/2026)
**Sources** : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §5.6, §6 ; charte §5 ;
`docs/AUDITS/2026-12-01-RBAC-RUNTIME.md`.

---

## 1. Extraits CDC (verbatim)

### 1.1 Cumul de rôles — CDC maître §5.6

> « Une personne ou organisation peut cumuler plusieurs rôles, à condition
> que les permissions et les périmètres de données soient contrôlés. »

### 1.2 Contrôle des accès — CDC maître §6.1

> « Comptes clients, collecteurs et utilisateurs internes ; authentification
> et contrôle des accès. »

### 1.3 Charte §5 (rappel)

> RBAC en base, guard serveur, refus testés par rôle ; aucune autorisation
> côté client.

---

## 2. Exigences normalisées

| ID | Exigence | Critère d'acceptation | Source |
|---|---|---|---|
| RBAC-01 | Cumul de rôles | Un utilisateur peut avoir `users.role` + plusieurs `user_roles` ; l'union est utilisée | CDC §5.6 |
| RBAC-02 | Permissions en base | `permissionProcedure` lit `role_permissions` pour les rôles effectifs | Charte §5 / AUTH-06 |
| RBAC-03 | Refus serveur | Une permission absente → `FORBIDDEN`, jamais un simple masquage UI | Charte §5 |
| RBAC-04 | Effet immédiat | Un ajout/retrait de rôle ou permission s'applique sans reconnexion | CDC §5.6 |
| RBAC-05 | RLS des liaisons | `user_roles` et `role_permissions` filtrées par tenant | ADR-004 / §5 |
| RBAC-06 | Compatibilité mono-rôle | Les utilisateurs existants (`users.role` seul) continuent de fonctionner | Reprise P1b |
| RBAC-07 | Refus par défaut | Aucun rôle reconnu → session refusée (`role_missing`) | Sécurité |

---

## 3. Mapping code / données

| Exigence | Implémentation | Test |
|---|---|---|
| RBAC-01 | `loadAuthorization` : `users.role` + `user_roles` | `check-rbac` (union client+support) |
| RBAC-02 | `role_permissions` → `permissions` par transaction | `check-rbac` (retrait d'une permission) |
| RBAC-03 | `permissionProcedure` sur `ctx.permissions` | `check-rbac`, `check-referentials` |
| RBAC-04 | Rechargement à chaque `validateSession` | `check-rbac` (sans reconnexion) |
| RBAC-05 | Migration `0004_rbac_multirole.sql` | `check-rls` + requêtes sous rôle applicatif |
| RBAC-06 | Fallback `users.role` si `user_roles` vide | `check-auth`, `check-requests` |
| RBAC-07 | `validateSession` → `role_missing` | test d'intégration dédié |

---

## 4. Décisions de conception

- **Rôle primaire** : `users.role` reste le rôle principal (affichage, compatibilité) ;
  il est toujours inclus dans l'union s'il est valide.
- **Rôles additionnels** : `user_roles` ; les codes inconnus sont ignorés (`isRole`).
- **Permissions** : lues depuis `role_permissions` pour tous les rôles effectifs ;
  la matrice statique `ROLE_PERMISSIONS` ne sert plus qu'au seed et aux tests purs.
- **Aucun rôle** : la session est refusée (`role_missing`), pas de fallback implicite.
- **Pas de cache** : les permissions sont relues à chaque requête protégée ; le coût
  est borné et l'effet immédiat est requis par le CDC.

---

## 5. Porte D0

- [x] Extraits CDC cités verbatim.
- [x] Rôles, permissions et cas limites listés.
- [x] Mapping exigence → code → test.
- [x] Décision Q-034 option A validée par le porteur (01/12/2026).
- [x] Aucun code avant cette validation.
