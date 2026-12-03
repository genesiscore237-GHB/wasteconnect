# Avancement global — 03/12/2026

> Estimation honnête, séparée de la conformité CDC. Une ligne `FAIT` dans
> `PROGRESS.md` n’est valable qu’avec sa preuve ; le module Application client
> reste `EN COURS — À AUDITER CDC`.

## 1. Trois indicateurs

| Indicateur | Valeur | Lecture |
|---|---:|---|
| **Avancement global pondéré par l’effort** | **≈ 56 %** | Meilleure estimation pour le CDC complet |
| Taux de lignes de la matrice d’avancement | **66 %** (112,5 / 171) | Comptage des lignes, non pondéré |
| Périmètre pilote (socle + clients + demandes/devis + espace client + UX) | **≈ 86 %** | Presque utilisable en pilote fermé |

La différence entre 56 % et 66 % s’explique par les modules restants, très
lourds : Missions (8 exigences), Réception (4), Paiements back-office (6),
Rapports (5), Administration (6), Sécurité/exploitation (7), Tests de recette
(7), Genesis (6).

## 2. Méthode

- Base : 171 lignes suivies dans `PROGRESS.md`.
- Score de ligne : `FAIT` = 1 ; `IMPLÉMENTÉ — À AUDITER` = 0,8 ;
  `EN COURS` = 0,45 ; `EN ANALYSE` = 0,1 ; `NON COMMENCÉ`/`BLOQUÉ` = 0.
- Score global matrice : **112,5 / 171 = 65,8 %**.
- Score global pondéré : poids par effort approximatif des modules
  (socle 25 %, clients/demandes 16 %, espace client 12 %, missions/réception
  18 %, paiements/réclamations/notifications 17 %, reste 12 %).
  Résultat : **≈ 56 %**.

## 3. Par périmètre

| Périmètre | Avancement | Commentaire |
|---|---:|---|
| Socle technique, auth, RBAC, RLS, CI | ≈ 95 % | Preuves CI et rôles non-superuser |
| Back-office clients / demandes / devis | ≈ 82 % | MVP solide ; annulation complète, photos et certains états restent à faire |
| Application client CDC §8 | ≈ 95 % | 4 onglets, 5 étapes, devis, aide, profil, paiement déclaré, activation admin ; E2E CI et audit AA à finaliser |
| Missions / collecteurs / preuves | ≈ 5 % | Tables et D0, pas de flux livré |
| Réception / traçabilité matière | ≈ 5 % | Tables, pas de flux livré |
| Paiements / rapprochement | ≈ 25 % | Déclaration client ; rapprochement, reçus, rémunération à faire |
| Réclamations back-office | ≈ 25 % | Création client ; affectation/résolution à faire |
| Notifications | ≈ 20 % | Alertes in-app en lecture ; envoi externe non branché |
| Rapports / administration | ≈ 30 % | Référentiels/audit partiels ; KPI, exports, utilisateurs à faire |
| Sécurité / exploitation | ≈ 35 % | RLS, audit, CI ; headers, rate limiting, restauration, PII à faire |
| Genesis Core | ≈ 45 % | Status/gates/routes ; contexte/SSO/webhooks/facturation à finir |
| Recette / performance | ≈ 65 % | 93 tests, intégrations, E2E Chrome + axe AA CI ; charge et restauration à faire |

## 4. Ce qui manque pour dire « objectif atteint »

1. Modules Missions, Preuves, Réception et Paiements back-office.
2. Réclamations back-office, notifications externes et rapports.
3. Sécurité d’exploitation : headers, rate limiting, restauration testée.
4. Audit AA clavier/contraste (l’E2E navigateur est branché en CI).
5. Validation humaine des règles métier encore ouvertes (Q-001→Q-019, etc.).
6. Déploiement Vercel validé, smoke tests et journal de déploiement.

**Conclusion** : l’objectif global est à **environ 56 % en effort**, avec un
socle et un espace client déjà très avancés. Le projet n’est ni terminé ni
déployable en production à ce stade.
