# Security Policy — WasteConnect

## Secrets

- Aucun secret réel ne doit être commité. Le dépôt ne contient que des placeholders
  dans `.env.example`.
- Les fichiers `.env`, `.env.local`, `.env.*.local` et les dumps sont ignorés par Git.
- Toute valeur exposée accidentellement doit être considérée comme compromise et
  régénérée immédiatement.

## Signaler une vulnérabilité

Utiliser l'onglet **Security → Report a vulnerability** du dépôt GitHub pour un signalement
privé. Ne pas ouvrir d'issue publique contenant des données sensibles, des secrets ou
des détails d'exploitation.

## Périmètre

- Branches supportées : `main` (production) et `preview` (recette).
- Les données de test ne doivent jamais être des données client réelles.
- Les migrations sont append-only ; toute correction passe par une nouvelle migration.

## Rappel

Ce dépôt peut être public pour permettre l'exécution gratuite de GitHub Actions.
Il ne doit jamais contenir de secret, de dump de base, de fichier `.env` ou de donnée
personnelle réelle.
