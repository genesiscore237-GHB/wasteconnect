# Avancement global — 03/12/2026

> Estimation honnête, séparée de la conformité CDC. Une ligne `FAIT` dans
> `PROGRESS.md` n’est valable qu’avec sa preuve ; le module Application client
> reste `EN COURS — À AUDITER CDC`.

## 1. Trois indicateurs

| Indicateur | Valeur | Lecture |
|---|---:|---|
| **Avancement global pondéré par l’effort** | **≈ 72 %** | Meilleure estimation pour le CDC complet |
| Taux de lignes de la matrice d’avancement | **≈ 77 %** (166,5 / 215) | Comptage des lignes, non pondéré |
| Périmètre pilote (socle + clients + demandes/devis + espace client + collecteurs + missions back-office + UX) | **≈ 89 %** | Presque utilisable en pilote fermé |

La différence entre 72 % et 77 % s’explique par les modules restants, très
lourds : Missions (8 exigences), Réception (10), Paiements back-office (6),
Rapports (5), Administration (6), Sécurité/exploitation (7), Tests de recette
(7), Genesis (6).

## 2. Méthode

- Base : 215 lignes suivies dans `PROGRESS.md`.
- Score de ligne : `FAIT` = 1 ; `IMPLÉMENTÉ — À AUDITER` = 0,8 ;
  `EN COURS` = 0,45 ; `EN ANALYSE` = 0,1 ; `NON COMMENCÉ`/`BLOQUÉ` = 0.
- Score global matrice : **166,5 / 215 = 77,4 %**.
- Score global pondéré : poids par effort approximatif des modules
  (socle 25 %, clients/demandes 16 %, espace client 12 %, collecteurs 5 %,
  missions/réception 18 %, paiements/réclamations/notifications 12 %, reste 12 %).
  Résultat : **≈ 72 %**.

## 3. Par périmètre

| Périmètre | Avancement | Commentaire |
|---|---:|---|
| Socle technique, auth, RBAC, RLS, CI | ≈ 95 % | Preuves CI et rôles non-superuser |
| Back-office clients / demandes / devis | ≈ 82 % | MVP solide ; annulation complète, photos et certains états restent à faire |
| Application client CDC §8 | ≈ 97 % | 4 onglets, 5 étapes, devis, aide, profil, paiement déclaré, activation admin ; E2E + axe AA en CI |
| Collecteurs / prestataires | ≈ 70 % | Profil, catégories/zones, capacité, liste et fiche ; vérification documentaire à faire |
| Missions / preuves / réception | ≈ 35 % | Affectation back-office + PWA collecteur + réception ; preuves et parcours complets à faire |
| PWA collecteur | ≈ 55 % | Liste, détail, acceptation/refus, profil et transitions ; preuves, incidents et réception à faire |
| Réception / traçabilité matière | ≈ 55 % | Création, quantité, motif, unicité, catégories destination, permissions, liste et fiche ; édition, preuves et E2E à finir |
| Paiements / rapprochement | ≈ 80 % | Déclaration client, liste, rapprochement, partiel, rejet, reçu et export CSV audités ; rémunération et E2E partiel à faire |
| Réclamations back-office | ≈ 78 % | Liste, affectation, priorité, catégorie, notes, cycle de vie, résolution, audit et E2E ; SLA, pièces jointes et incidents à faire |
| Notifications | ≈ 55 % | Événements in-app mission/paiement/réclamation/réception testés, anti-doublon ; canaux externes, modèles et préférences à faire |
| Rapports / administration | ≈ 55 % | Rapports descriptifs par période ; taux/SLA, valorisation, exports et administration utilisateurs à faire |
| Sécurité / exploitation | ≈ 35 % | RLS, audit, CI ; headers, rate limiting, restauration, PII à faire |
| Genesis Core | ≈ 45 % | Status/gates/routes ; contexte/SSO/webhooks/facturation à finir |
| Recette / performance | ≈ 71 % | 101 tests, intégrations, E2E Chrome client + axe AA, réception, paiement et réclamation en CI ; charge et restauration à faire |

## 4. Ce qui manque pour dire « objectif atteint »

1. Modules Missions, Preuves, Réception et Paiements back-office.
2. Réclamations back-office, notifications externes et rapports.
3. Sécurité d’exploitation : headers, rate limiting, restauration testée.
4. Audit AA clavier/contraste (l’E2E navigateur est branché en CI).
5. Validation humaine des règles métier encore ouvertes (Q-001→Q-019, etc.).
6. Déploiement Vercel validé, smoke tests et journal de déploiement.

**Conclusion** : l’objectif global est à **environ 72 % en effort**, avec un
socle et un espace client déjà très avancés. Le projet n’est ni terminé ni
déployable en production à ce stade.
