# packages/genesis-connector — M-GENESIS (plan de contrôle, invariant)

Contrat consommé par toute solution :
- `GET /api/genesis/v1/context?tenant_code=…` → plan, modules autorisés, sièges.
- `GET /api/genesis/status` → santé + dernière sauvegarde/synchro (alimente la console).
- Gates `GENESIS_ENFORCE_BILLING/MODULES/SEATS` : bloquent les fonctionnalités hors
  module/sièges dépassés/facture en retard — jamais la consultation.
- Portail : redirection SSO `GET /api/genesis/v1/portal/sso` (jeton 5 min).
- Webhooks signés HMAC (`GENESIS_WEBHOOK_SECRET`) pour le cycle de vie du compte.
- Jeton de service `gsc_<solution>_…` stocké **haché** ; plan officiel issu de
  `PLAN_DEFINITIONS` (genesis-core/packages/contracts) — jamais de grille locale.
