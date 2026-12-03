# QUESTIONS.md — WasteConnect

> Questions ouvertes à arbitrer par le porteur du projet / le responsable.
> Aucune réponse ne doit être inventée. Les décisions déjà prises sont dans `DECISIONS.md`.
> Format : `Q-xxx | date | question | options | recommandation | décision humaine`.

## 1. Produit et métier

| ID | Date | Question | Options | Recommandation | Décision |
|---|---|---|---|---|---|
| Q-001 | 30/11/2026 | Qui est le porteur juridique et financier du projet ? | Société existante / nouvelle structure / partenariat | À renseigner avant contractualisation | |
| Q-002 | 30/11/2026 | Quel est le nom commercial définitif ? | WasteConnect / autre | Garder “WasteConnect” comme nom de travail | |
| Q-003 | 30/11/2026 | Quelle est la zone pilote exacte ? | Yaoundé Biyem-Assi / autre quartier | Confirmer Biyem-Assi et délimiter les zones | |
| Q-004 | 30/11/2026 | Quels segments clients sont activés au lancement ? | Ménages / entreprises / institutions / mixte | Ménages + petites organisations | |
| Q-005 | 30/11/2026 | Quelles catégories de déchets sont admises ? | Ménagers non dangereux / recyclables / autres | Ménagers non dangereux + recyclables validés | |
| Q-006 | 30/11/2026 | Quels collecteurs et destinations sont validés ? | Liste à fournir | Inventaire terrain obligatoire | |
| Q-007 | 30/11/2026 | Quelles sont les responsabilités contractuelles de chaque partie ? | Opérateur / collecteur / destination / client | À formaliser avant pilote | |
| Q-008 | 30/11/2026 | Le service est-il ponctuel, programmé ou récurrent ? | Ponctuel / programmé / récurrent / mixte | Ponctuel + programmé au MVP | |
| Q-009 | 30/11/2026 | Quelles sont les règles de tarification des collectes ? | Forfait / poids / volume / abonnement | À définir avec le client | |
| Q-010 | 30/11/2026 | Qui fixe le prix et qui encaisse ? | Plateforme / collecteur / destination | À définir | |
| Q-011 | 30/11/2026 | Quels modes de paiement sont retenus ? | Espèces / Mobile Money / virement / carte | Enregistrement manuel + Mobile Money confirmé | |
| Q-012 | 30/11/2026 | Quelles preuves sont obligatoires à chaque étape ? | Photo / signature / pesée / document | Photo + horodatage + géolocalisation au minimum | |
| Q-013 | 30/11/2026 | Quelles règles pour annulations, remboursements et litiges ? | À définir | Politique écrite avant pilote | |
| Q-014 | 30/11/2026 | Quelles langues au lancement ? | Français / anglais / bilingue | Français au MVP | |
| Q-015 | 30/11/2026 | Quel fournisseur/canal de notifications ? | Push / SMS / e-mail / WhatsApp | Push + e-mail au MVP, SMS selon coût | |
| Q-016 | 30/11/2026 | Quel fournisseur de cartographie ? | Google Maps / Mapbox / OSM | À arbitrer selon coût et couverture | |
| Q-017 | 30/11/2026 | Quel budget et quel calendrier ? | À renseigner | À renseigner avant P1 | |
| Q-018 | 30/11/2026 | Quels seuils de performance du pilote ? | À définir | Définir avant recette | |
| Q-019 | 30/11/2026 | Quelles plateformes mobiles et publication ? | PWA / App Store / Play Store / les deux | PWA d'abord, wrapper Capacitor si stores | |
| Q-020 | 30/11/2026 | Mono-opérateur ou multi-opérateur ? | Un opérateur / plusieurs sociétés | Mono-opérateur pilote, schéma prêt au multi | |

## 2. Technique et Genesis

| ID | Date | Question | Options | Recommandation | Décision |
|---|---|---|---|---|---|
| Q-021 | 30/11/2026 | Quel code de verticale Genesis ? | `dechets` / `environnement` / `collecte` | `dechets` | |
| Q-022 | 30/11/2026 | Quel plan officiel de démarrage ? | Essentiel / Connecté / Premium | Essentiel en essai, puis selon sièges | |
| Q-023 | 30/11/2026 | Combien de sièges au lancement ? | 3 / 5 / 15 / plus | À chiffrer selon l'équipe pilote | |
| Q-024 | 30/11/2026 | Faut-il activer RLS dès la première migration ? | Oui / plus tard | Oui, deny-by-default | |
| Q-025 | 30/11/2026 | Quel fournisseur de stockage des preuves ? | Supabase Storage / S3 / autre | Supabase Storage si Supabase retenu | |
| Q-026 | 30/11/2026 | Quelle politique de conservation GPS et photos ? | Durée à définir | À définir avec le juridique | |
| Q-027 | 30/11/2026 | Quel compte Vercel et quel projet ? | Compte principal / secondaire | Compte principal, projet `wasteconnect` | |
| Q-028 | 30/11/2026 | Quel domaine public ? | `wasteconnect.cm` / `app.wasteconnect.cm` / autre | À confirmer | |
| Q-029 | 30/11/2026 | Quelles données de démonstration sont autorisées ? | Aucune / jeu de démo séparé | Jeu de démo séparé, jamais en production | |
| Q-030 | 30/11/2026 | Quels modules Genesis inclure dans chaque plan ? | Socle seul / + collectes / + missions / + paiements | À définir avec Genesis | |
| Q-031 | 30/11/2026 | Quels types de clients activer au pilote ? | Tous les 7 / sous-ensemble | Modéliser les 7, activer seulement les segments validés | |
| Q-032 | 30/11/2026 | Faut-il une entité Organisation distincte du client ? | Client + type organization / table organizations séparée | Garder le client typé + contacts/adresses pour le MVP ; séparer si facturation multi-entités | |
| Q-033 | 30/11/2026 | Les photos de demande sont-elles obligatoires au MVP ? | Oui / non | Non au MVP ; preuves de collecte prioritaires | |
| Q-034 | 01/12/2026 | Le RBAC runtime doit-il lire rôles/permissions en base et supporter le cumul de rôles (CDC §5.6) ? | A. DB-backed + multi-rôle maintenant / B. DB-backed mono-rôle / C. Statique mono-rôle assumé | A, avant P1e — voir `docs/AUDITS/2026-12-01-RBAC-RUNTIME.md` | **A validée le 01/12/2026 — implémentée P1d.4** |
| Q-035 | 01/12/2026 | Valider le recadrage SaaS et les décisions D1→D16 | Oui / Oui avec modifications / Non | Voir `docs/06-RECADRAGE-SAAS.md` §13 | |
| Q-036 | 01/12/2026 | Valider le moteur territorial et les décisions T1→T15 | Oui / Oui avec modifications / Non | Voir `docs/07-RECADRAGE-TERRITORIAL.md` §18 | |
| Q-037 | 01/12/2026 | Valider la série de conception approfondie 04-06 | Oui / Oui avec modifications / Non | Voir les trois documents et leurs registres de décisions | |
| Q-038 | 01/12/2026 | Valider la palette écologique et la page publique | Oui / Oui avec modifications / Non | Voir `docs/09-IDENTITE-VISUELLE.md` et `/` | **Remplacée par Q-040** |
| Q-039 | 02/12/2026 | Valider la direction « Cadastre vivant », le design system et le prototype onboarding | Oui / Oui avec modifications / Non | Voir `03_SPECIFICATIONS_UX_UI.md` §17-20, `docs/09`, `/prototype/onboarding` | **Remplacée par Q-040** |
| Q-040 | 02/12/2026 | Valider la direction planches 3/1/2 : Inter, palette accessible, logo feuille, cartes, 5 onglets | Oui / Oui avec modifications / Non | Oui, avec ADR et mise à jour de `03_SPECIFICATIONS_UX_UI.md` et `docs/09` | **GO porteur 02/12/2026 — ADR-020** |
| Q-041 | 02/12/2026 | Les chiffres 25k+ / 1 200+ / 87 % sur la landing publique | Retirer du public / garder en interne ou prototype / amender le D0 | Retirer du public ; ne jamais présenter comme résultats réels | **Retirés de `/` le 02/12/2026** |
| Q-042 | 02/12/2026 | Statut de `/app` : prototype interne, prototype public ou futur produit | Interne `noindex` / public avec D0 dédié / futur produit CDC | Prototype interne `noindex` jusqu'à D0 dédié ; retirer le lien public sinon | **Prototype public `noindex` avec D0/G0 dédiés, GO 02/12/2026** |
| Q-043 | 02/12/2026 | 4 onglets client CDC ou 5 onglets marketplace | 4 onglets CDC / 5 onglets marketplace / hybride | 5 onglets pour le prototype marketplace, avec D0 distinct ; ne pas confondre avec le flux client CDC | **5 onglets prototype + 4 onglets CDC cible ; ADR-020** |
| Q-044 | 02/12/2026 | Priorité de l'internationalisation `M-I18N` | Créer `packages/i18n` maintenant / reporter | Maintenant : invariant AGENTS, aucun texte en dur | **Package créé ; landing, UI `/app` et données de démo externalisées le 03/12/2026 ; pages back-office/login encore à migrer** |
| Q-045 | 02/12/2026 | Canal de contact public | Attendre une adresse validée / formulaire dédié / ne pas publier | Attendre une adresse validée ; ne pas inventer | |
| Q-046 | 03/12/2026 | Un utilisateur client peut-il être lié à plusieurs clients ? | Mono-client / multi-client | Mono-client au pilote, contrainte de données | **GO 03/12/2026 — mono-client au pilote ; refus si plusieurs liaisons actives** |
| Q-047 | 03/12/2026 | Comment un client obtient-il son compte ? | Auto-inscription / invitation / activation admin | Invitation ou activation admin au pilote | **GO 03/12/2026 — activation par l’administrateur depuis la fiche client, pas d’auto-inscription publique** |
| Q-048 | 03/12/2026 | Les photos de demande sont-elles requises au MVP ? | Oui / non | Non, conformément à Q-033 ; preuves de collecte prioritaires | **GO 03/12/2026 — pas de photos au MVP** |
| Q-049 | 03/12/2026 | Le créneau est-il une préférence ou une confirmation ? | Préférence / confirmation | Préférence explicite, confirmation après affectation | **GO 03/12/2026 — créneau préféré, non confirmé** |
| Q-050 | 03/12/2026 | Une demande peut-elle avoir plusieurs devis ? | Un devis courant / plusieurs | Un devis courant au MVP | **GO 03/12/2026 — un seul devis courant au MVP** |
| Q-051 | 03/12/2026 | Le client peut-il déclarer un paiement ? | Oui, état déclaré / non | Oui, état déclaré sans confirmation automatique | **GO 03/12/2026 — déclaration possible, jamais confirmée automatiquement ; rapprochement réservé au back-office** |
| Q-052 | 03/12/2026 | L’assistance est-elle une réclamation complète ou un contact simple ? | Réclamation / contact | Réclamation simple si le module est livré | **GO 03/12/2026 — réclamation simple (module Aide)** |
| Q-053 | 03/12/2026 | Quelle route pour l’application client ? | `/espace-client` / `/app` | `/espace-client`, distincte du prototype marketplace | **GO 03/12/2026 — route `/espace-client` distincte de `/app`** |
## 3. Points bloquants avant production

- Q-001, Q-005, Q-006, Q-009, Q-011, Q-019, Q-022 sont **bloquants** pour un pilote facturé.
- Q-040, Q-041, Q-042, Q-043 et Q-044 sont **bloquants avant toute
  revendication de conformité CDC ou de mise en production publique** du
  prototype S0.3/S0.4 (voir `docs/AUDIT-CONFORMITE-S0.3-S0.4.md`).
- Tant qu'ils ne sont pas tranchés, le travail continue sur le socle technique et les
  écrans non dépendants, conformément à la règle “continuer sur ce qui n'est pas bloqué”.
