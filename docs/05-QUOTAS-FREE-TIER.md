# 05 — Quotas free tier (audit réel du 16/11/2026)

> Audit exécuté avec les CLI (`gh`, `neonctl`, `vercel`) + sources officielles.
> Contexte : exploitation 100 % gratuite (GitHub Free, Vercel Hobby, Supabase Free,
> Neon Free) — cf. `GENESIS-CORE/04-ENVIRONNEMENT-ET-EXPLOITATION.md`.

## 1. Synthèse

| Plateforme | Plan | Usage actuel | Limite free | Verdict |
|---|---|---|---|---|
| GitHub | Free | 4 repos privés, **551 runs Actions / 30 j** | Repos privés illimités ; **2 000 min Actions/mois** | ⚠️ **Actions à saturation** (≈ 2 100 min estimés) |
| Vercel | Hobby (équipe `arnaud-nagues-projects`) | 4 projets | **200 projets**, 6 000 build-min/mois, 100 déploys/j, 1 build concurrent | ✅ Large marge. ⚠️ **ToS non-commercial** + 2FA non activée |
| Supabase | Free | 1 projet actif (LibraCore + schéma `platform`) | **2 projets actifs** (pausés non comptés), 0,5 GB/projet, pause après ~7 j d'inactivité | ⚠️ 1 slot restant ; CLI au token invalide → **déconseillé pour les nouvelles solutions** |
| Neon | Free (org `org-plain-cell-90276572`) | 3 projets | **100 projets**, 10 branches/projet, 1 GB/projet, 100 CU-h/projet/mois | ✅ **Cible retenue pour les nouvelles solutions** |

## 2. GitHub — le point de tension

- Repos privés illimités ✅ ; protection de branche indisponible sur privés (règle
  `main`/`preview` appliquée par le processus, preuves SHAs).
- Mesures (30 jours, au 16/11/2026) :
  - atelierone : **289 runs × 5,7 min ≈ 1 650 min**
  - libracore-platform : 154 × 1,9 ≈ 293 min
  - church-os : 62 × 1,9 ≈ 118 min · genesis-core : 46 × 1 ≈ 46 min
  - **Total ≈ 2 100 min vs 2 000 inclus** → Actions peut se bloquer en cours de mois.
- **Causes réelles** (corrigé après lecture des workflows, 16/11/2026) : la CI ne
  déclenchait **déjà pas** sur `preview` (triggers `[main, develop]`, `develop`
  n'existant pas) — les 289 runs d'atelierone viennent **tous de pushes sur `main`**
  (~10/jour, ~5,7 min chacun, builds monorepo) ; les commits **docs-only**
  déclenchaient aussi la CI complète.
- **Garde-fous appliqués le 16/11/2026 sur les 4 repos** (local, commit à la demande) :
  1. Triggers normalisés : `push: [main]` + `pull_request: [main]` uniquement
     (Vercel construit déjà `preview` ; la CI sur preview est redondante).
  2. `paths-ignore` : `docs/**`, `**/*.md` → plus de run sur commit docs-only.
  3. `concurrency.cancel-in-progress: true` → les runs supplantés sont annulés.
  4. `backup-db.yml` passé en **hebdomadaire** (lundi 02:00 UTC) sur libracore-platform
     et church-os ; `workflow_dispatch` conservé ; la sauvegarde principale reste le
     `pg_dump` local planifié.
- **Résultat attendu** : ≈ −45 % de minutes Actions → ~1 100–1 200 min/mois, sous le
  plafond des 2 000.

## 3. Vercel Hobby

- 4/200 projets ; 6 000 build-min/mois (un build Next.js ≈ 1–3 min ; chaque livraison
  construit prod + preview) → marge confortable.
- Limites structurelles : 1 build concurrent, 45 min/build, 100 déploys/jour,
  bande passante ~100 Go/mois (dashboards de supervision OK ; sites client lourds
  à surveiller), fonctions 300 s max.
- **⚠️ ToS : Hobby est non-commercial** → avant toute mise en production facturée
  (LIPABMONT), **Plan Pro requis** (≈ 20 $/mois/utilisateur) — déjà listé dans
  `GENESIS-CORE/06-ACTIONS-EN-ATTENTE.md`.
- **⚠️ Sécurité : 2FA non activée** sur le compte (le CLI le signale) — action P0 du
  référentiel sécurité : `https://vercel.com/account/settings/authentication`.

## 4. Supabase Free

- 2 projets actifs max (pausés non comptés) — 1 utilisé (LibraCore, qui porte aussi le
  schéma `platform`) ; 0,5 GB/projet ; **pause automatique après ~7 jours d'inactivité**
  (incompatible avec une réplique « dernier signal » fiable) ; CLI bloquée
  (token invalide, documenté).
- **Décision : ne pas consommer le dernier slot pour les nouvelles solutions** ;
  réservé en secours (migration Neon → Supabase possible via dump/restore).

## 5. Neon Free — cible des nouvelles solutions

- **100 projets** / org — **4 utilisés** (church-os, atelierone-free, atelierone,
  **lipabmont** `misty-bonus-81826617` créé le 16/11/2026, aws-eu-central-1,
  branches `main` + `preview`).
- 10 branches/projet (incl. `default`/`production`/`preview`), 1 Go stockage/projet,
  **100 CU-heures/projet/mois**, autoscale jusqu'à 2 CU, mise en veille après 5 min.
  - ✅ atelierone **purgé le 16/11/2026** : le backup sans expiration
    (`backup-2026-10-29_113936`) supprimé → **9/10 branches**. Les 2 backups
    archivés restants expirent seuls le **29/11** et le **01/12** (retour à 7/10).
    `preview` et `[default] production` sont « never » par nature : à conserver.
  - ⚠️ Une synchro cloud toutes les 5 min maintient le compute réveillé :
    0,25 CU × 720 h ≈ 180 CU-h > 100 inclus. Pour une réplique de **supervision**,
    régler `sync_intervalle_minutes` ≥ 15–30 (paramètre DOC-1) et/ou accepter des
    interruptions de compute (les données restent locales, maître du magasin).

## 6. Décisions du 16/11/2026 (validées par le responsable)

| # | Action | Statut |
|---|---|---|
| Q1 | Garde-fous CI sur les 4 repos existants (triggers main+PR, paths-ignore docs, concurrency, backup hebdo) | ✅ **Appliqué en local** — commit/push à la demande (règle de livraison) |
| Q2 | Purge Neon d'atelierone : le backup sans expiration `backup-2026-10-29_113936` supprimé (10→9 branches) | ✅ **Appliqué** |
| Q3 | Activer la 2FA Vercel (navigateur) | ⏸️ **Reporté** (16/11/2026 — on reste en gratuit) — lien prêt : `https://vercel.com/account/settings/authentication` |
| Q4 | Vercel **Pro** (~20 $/mois) avant facturation LIPABMONT | ⏸️ **Reporté** (16/11/2026 — on reste en gratuit) — à activer impérativement **avant** toute mise en production commerciale (ToS Hobby non-commercial) |
| Q5 | lipabmont : DB = **Neon** (projet `misty-bonus-81826617` créé, `main`+`preview`) + profil Edge PostgreSQL portable | ✅ **Appliqué** — projet Vercel restant en P0-5 |
