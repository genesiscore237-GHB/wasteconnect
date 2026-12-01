-- 0004 — RBAC multi-rôle : backfill des rôles + RLS des tables de liaison.
--
-- Ordre impératif : le backfill s'exécute AVANT l'activation de la RLS, sinon
-- la migration s'auto-bloquerait (aucun app.tenant_id n'est positionné ici).

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON r.tenant_id = u.tenant_id AND r.code = u.role
ON CONFLICT DO NOTHING;

-- user_roles : l'utilisateur ET le rôle doivent appartenir au tenant courant.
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

-- role_permissions : le rôle doit appartenir au tenant courant.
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
