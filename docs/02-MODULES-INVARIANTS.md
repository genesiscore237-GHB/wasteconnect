# 02 — Modules invariants (qui ne changent jamais) et modules métier

> **Principe** : ~17 modules sont **identiques dans toutes les solutions**. Ils vivent
> dans `packages/*`, sont testés une fois, et toute nouvelle solution les **consomme**
> sans les réimplémenter. Ce qui change d'une solution à l'autre = le **domaine**
> (packages/domain) : catalogue, ventes, stock, achats, clients, trésorerie, rapports.
>
> Règle : interdit de dupliquer un module invariant dans une solution. Toute évolution
> se fait dans le template puis se propage (voir `04-CI-CD-ET-EXPLOITATION.md` §4).

## A. Modules invariants

| Code | Module | Contenu verrouillé | Ce qui varie |
|---|---|---|---|
| **M-AUTH** | Identité & accès | NextAuth v5, session en base, JWT court, 1 session active, `tokenVersion`, verrouillage après 5 échecs, TOTP (accès distant + rôles sensibles), PIN de caisse comme facteur local, Argon2id/bcryptjs, préfixe d'écran de connexion | Textes de l'écran de connexion |
| **M-RBAC** | Rôles & permissions | Rôles + permissions **en base**, matrice éditable, guard serveur central (`can()`), élévation contrôlée et journalisée, masquage des entrées non permises (jamais grisé) | Le catalogue des permissions métier (défini par la solution) |
| **M-TENANT** | Multi-tenant | `tenant_code`, contexte tenant injecté côté serveur, RLS deny-by-default, `tenant_instances`, isolation stricte par client | Rien (nom du tenant seulement) |
| **M-PARAMS** | Paramétrage système | Table `parametre` (clé, valeur typée, historique des changements), devise/fuseau/langue, mentions légales, **feature flags** | La liste des paramètres métier (la solution en ajoute, le mécanisme ne change pas) |
| **M-AUDIT** | Journal d'audit | Registre **ajout seul** (déclencheurs), acteur/IP/UA, avant/après, motif, consultation filtrable | Les actions sensibles à tracer (déclarées par la solution) |
| **M-NOTIFY** | Notifications & feedback | Notifications internes non bloquantes, toasts `sonner`, bandeaux (synchro en retard, données arrêtées à), centre de notifications | Les événements déclencheurs (créance échue, stock bas…) |
| **M-FILES** | Pièces jointes | Upload vers Storage, bucket par tenant, quotas, téléversement sécurisé, liens signés | Rien |
| **M-IO** | Import/Export | Import CSV/Excel avec **aperçu**, rapport d'erreurs ligne à ligne, **lot annulable** ; export CSV standard de chaque liste | Les gabarits de colonnes (définis par la solution) |
| **M-PRINT** | Impression | Moteur d'impression : A4 + ticket 58/80 mm, en-tête/pied, logo, « DUPLICATA », CSS kiosque, impression silencieuse, page de test imprimante | Les gabarits (ticket de vente, facture, rapport Z…) |
| **M-BACKUP** | Sauvegardes & continuité | Quotidienne (heure paramétrable) via `pg_dump` chiffré AES-256, rétention (7 quotidiennes + mensuelles), copie Cloud, export USB, **assistant de restauration + test de restauration mensuel prouvé**, sauvegarde automatique avant toute migration | Rien |
| **M-HEALTH** | Santé & observabilité | `/api/health` + `/api/genesis/status`, centre de santé (DB, disque, horloge, dernière sauvegarde/synchro), journaux techniques avec rotation | Les indicateurs spécifiques (dernier signal hôte…) |
| **M-GENESIS** | Connecteur plan de contrôle | `GET /api/genesis/v1/context`, `/api/genesis/status`, gates `GENESIS_ENFORCE_*`, jeton de service haché, redirection portail SSO, webhooks HMAC signés | Rien |
| **M-BILLING** | Abonnement & limites | Lecture de l'état d'abonnement **depuis Genesis uniquement** (`PLAN_DEFINITIONS`), limites de sièges, état de suspension, relances visibles côté console | Rien (aucune grille locale) |
| **M-SYNC** | Outbox & synchronisation (profil edge) | Table `outbox` écrite **dans la même transaction** que l'effet métier, UUID idempotent, projection Cloud en ordre + idempotente, contrôle journalier des totaux, bandeau « arrêtées à », reprise après coupure, blocage + choix explicite après restauration ancienne | Les types d'événements (définis par la solution) |
| **M-UI** | Design system & UX socle | Tokens Genesis (`design-tokens.json`), composants Radix, layouts (liste/fiche/formulaire/document/tableau de bord), **états vide/chargement/erreur**, recherche globale `Ctrl+K`, focus visible, cibles tactiles, chiffres tabulaires | La palette d'icônes métier, les gabarits de gabarits écran |
| **M-I18N** | Internationalisation | `fr.json` externalisé, aucun texte en dur, prêt pour `en` | Rien |
| **M-ONBOARD** | Assistant d'installation | Première configuration guidée : établissement, logo, devise, fuseau, mentions, premier compte propriétaire, données d'ouverture (inventaire/soldes), vérification finale | Les étapes métier ajoutées par la solution |
| **M-SEC** | Sécurité transverse | HSTS/CSP, rate limiting, validation Zod à chaque route, secrets + `.env.example`, rotation, 2FA comptes cloud, aucune suppression physique | Rien |
| **M-CICD** | Outillage qualité | `ci.yml`, `verify-deployment.yml`, `backup-db.yml`, Dependabot, rule main/preview, conventional commits, tsc strict | Rien |

## B. Modules métier (partie variable — construits par chaque solution)

Chaque solution implémente son domaine **dans `packages/domain` + ses propres écrans**,
en s'appuyant sur les invariants. Exemples :

| Verticale | Modules métier |
|---|---|
| `libraire` (LibraCore / LIPABMONT) | Articles & conditionnements, stocks/CMP/inventaires, ventes & caisse, clients & crédits, achats & fournisseurs, trésorerie, rapports |
| `garage` (AtelierOne) | Dossiers véhicules, devis, travaux, stock pièces, facturation garage |
| `eglise` (ChurchOS) | Membres, cultes, finances d'église, groupes |

**Règle de construction** : une exigence métier est d'abord comparée aux invariants —
si elle est générique (ex. « import avec aperçu », « journal d'audit », « impression »),
elle va dans le template ; si elle est métier, elle reste dans la solution.

## C. Portes de validation d'un module invariant

Un module invariant est « prêt » quand : schéma + migrations OK (GATE 2), règles testées
(GATE 3), permissions serveur testées par rôle (GATE 4), écrans conformes aux tokens
(GATE 5), tests d'intégration (GATE 6), et ligne `PROGRESS.md` avec preuve (GATE 8).
La grille complète de conformité est dans `../CONFORMITE.md`.
