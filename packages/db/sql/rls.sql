-- WasteConnect — RLS deny-by-default + registres append-only.
-- À appliquer APRÈS les migrations Drizzle générées.
-- Le tenant courant est injecté par transaction :
--   select set_config('app.tenant_id', '<uuid>', true);
-- Les rôles applicatifs doivent être non-propriétaires des tables (FORCE RLS).

DO $$
DECLARE
  t text;
  tenant_tables text[] := ARRAY[
    'users', 'sessions', 'roles', 'params', 'params_history', 'audit_logs',
    'clients', 'client_contacts', 'addresses', 'service_zones', 'waste_categories',
    'collectors', 'destinations', 'document_counters', 'requests', 'quotes', 'missions',
    'mission_assignments', 'collection_results', 'proofs', 'receptions',
    'payments', 'complaints', 'notifications'
  ];
BEGIN
  FOREACH t IN ARRAY tenant_tables
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON %I', t);
    EXECUTE format(
      'CREATE POLICY tenant_isolation ON %I USING (tenant_id = current_setting(''app.tenant_id'', true)::uuid) WITH CHECK (tenant_id = current_setting(''app.tenant_id'', true)::uuid)',
      t
    );
  END LOOP;
END $$;

-- Les permissions sont globales (référentiel), pas de tenant_id.
ALTER TABLE permissions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS permissions_read ON permissions;
CREATE POLICY permissions_read ON permissions FOR SELECT USING (true);

-- Tables de liaison RBAC : policies par EXISTS (pas de tenant_id direct).
-- Cf. migration 0004_rbac_multirole.sql.
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON user_roles;
CREATE POLICY tenant_isolation ON user_roles
  USING (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = user_roles.user_id
        AND u.tenant_id = current_setting('app.tenant_id', true)::uuid
    )
    AND EXISTS (
      SELECT 1 FROM roles r
      WHERE r.id = user_roles.role_id
        AND r.tenant_id = current_setting('app.tenant_id', true)::uuid
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = user_roles.user_id
        AND u.tenant_id = current_setting('app.tenant_id', true)::uuid
    )
    AND EXISTS (
      SELECT 1 FROM roles r
      WHERE r.id = user_roles.role_id
        AND r.tenant_id = current_setting('app.tenant_id', true)::uuid
    )
  );

ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE role_permissions FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation ON role_permissions;
CREATE POLICY tenant_isolation ON role_permissions
  USING (
    EXISTS (
      SELECT 1 FROM roles r
      WHERE r.id = role_permissions.role_id
        AND r.tenant_id = current_setting('app.tenant_id', true)::uuid
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM roles r
      WHERE r.id = role_permissions.role_id
        AND r.tenant_id = current_setting('app.tenant_id', true)::uuid
    )
  );

-- Registres append-only : UPDATE/DELETE refusés.
CREATE OR REPLACE FUNCTION forbid_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Table append-only : %', TG_TABLE_NAME;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_logs_append_only ON audit_logs;
CREATE TRIGGER audit_logs_append_only
  BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

DROP TRIGGER IF EXISTS params_history_append_only ON params_history;
CREATE TRIGGER params_history_append_only
  BEFORE UPDATE OR DELETE ON params_history
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

DROP TRIGGER IF EXISTS collection_results_append_only ON collection_results;
CREATE TRIGGER collection_results_append_only
  BEFORE UPDATE OR DELETE ON collection_results
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();

DROP TRIGGER IF EXISTS proofs_append_only ON proofs;
CREATE TRIGGER proofs_append_only
  BEFORE UPDATE OR DELETE ON proofs
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
