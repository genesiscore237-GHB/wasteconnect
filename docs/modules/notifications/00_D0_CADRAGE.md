# D0 — Notifications in-app

**Module** : Notifications  
**Date** : 04/12/2026  
**Statut** : **VALIDÉ — GO porteur du 04/12/2026**  
**Sources** : `01_CAHIER_DES_CHARGES_FONCTIONNEL.md` §11, §8.2, §14.

## 1. Extraits CDC (verbatim)

> Le système doit pouvoir informer les utilisateurs des événements utiles,
> selon les canaux réellement disponibles et validés : ... mission affectée ;
> mission acceptée ou refusée ; changement important de statut ; collecte
> réalisée, partielle ou échouée ; réception enregistrée ou refusée ; paiement
> déclaré ou confirmé ; réponse à une réclamation.
>
> Le canal (notification dans l'application, push, SMS, e-mail ou autre)
> dépend des capacités et coûts disponibles. Ne pas annoncer une notification
> externe si l'intégration correspondante n'existe pas.

## 2. Périmètre

Inclus :

- notifications **in-app** pour les utilisateurs du portail client ;
- création automatique sur événements serveur :
  - mission acceptée par le collecteur ;
  - réception enregistrée (reçue, avec réserve, refusée) ;
  - paiement rapproché ;
  - changement de statut d'une réclamation ;
- lecture et marquage comme lu déjà existants (`clientApp.alerts`,
  `markAlertRead`) ;
- aucune notification externe annoncée.

Différé :

- e-mail, SMS, WhatsApp, push ;
- préférences par type d'événement ;
- modèles éditables ;
- notifications back-office/collecteur.

## 3. Règles

| ID | Exigence | Critère d'acceptation |
|---|---|---|
| NOTIF-01 | Destinataires | utilisateurs portail du client concerné uniquement |
| NOTIF-02 | Mission acceptée | notification après acceptation serveur |
| NOTIF-03 | Réception | notification après création/mise à jour de réception |
| NOTIF-04 | Paiement | notification après rapprochement, jamais à la déclaration seule |
| NOTIF-05 | Réclamation | notification après changement de statut |
| NOTIF-06 | Isolation | tenant + utilisateur vérifiés |
| NOTIF-07 | Pas de faux canal | in-app uniquement, pas d'e-mail/SMS simulé |
| NOTIF-08 | Aucun doublon | une notification par événement et destinataire |

## 4. API / service

Service interne `notifyClientPortal` ; aucune nouvelle route publique.
Les alertes restent lues via `clientApp.alerts`.

## 5. Hors périmètre

- Fournisseur externe non validé.
- Notifications aux collecteurs.
- Modèles multilingues et préférences fines.
