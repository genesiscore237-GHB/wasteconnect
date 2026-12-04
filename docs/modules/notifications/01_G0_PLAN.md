# G0 — Plan technique Notifications in-app

**Module** : Notifications  
**Date** : 04/12/2026  
**Statut** : **VALIDÉ — GO porteur du 04/12/2026**  
**D0** : `docs/modules/notifications/00_D0_CADRAGE.md`

## 1. Décisions

- Service `notifyClientPortal` : résout les utilisateurs `client_users` du
  client et insère une notification par destinataire.
- Types stables : `mission_accepted`, `reception_recorded`,
  `payment_reconciled`, `complaint_status`.
- Les appels sont effectués après la transaction métier et l'audit.
- Une erreur de notification ne doit pas faire échouer l'action métier ;
  elle est journalisée côté serveur sans exposer de détail au client.
- Aucun canal externe.
- Pas de migration : `notifications` existe déjà.

## 2. Événements

| Événement | Déclencheur | Type |
|---|---|---|
| Mission acceptée | `collectorApp.missions.respond` accepté | `mission_accepted` |
| Réception | `receptions.create` / `update` | `reception_recorded` |
| Paiement | `payments.reconcile` | `payment_reconciled` |
| Réclamation | `complaints.transition` | `complaint_status` |

## 3. Tests

- Intégration : paiement déclaré sans notification, rapprochement avec
  notification, réception, réclamation, isolation client.
- Vérifier que les alertes restent filtrées par utilisateur.
- Build/typecheck/lint.

## 4. Hors périmètre

- E-mail/SMS/push.
- Notifications collecteur/back-office.
- Préférences et modèles.
