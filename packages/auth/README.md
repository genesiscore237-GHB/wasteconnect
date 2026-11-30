# packages/auth — M-AUTH (identité & accès, invariant)

- NextAuth v5 beta : credentials + JWT court + **session en base**.
- 1 session active par compte ; révocation globale via `tokenVersion`.
- Verrouillage après 5 échecs (15 min), tentatives journalisées (M-AUDIT).
- TOTP obligatoire pour l'accès distant et les rôles sensibles.
- PIN de caisse : facteur local court, haché (Argon2id), jamais un remplaçant de session.
- Mots de passe ≥ 12 caractères pour tout accès distant.
