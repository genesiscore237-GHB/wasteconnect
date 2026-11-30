/**
 * RBAC — rôles et permissions.
 * Le contrôle réel se fait côté serveur, à chaque appel. Ce module est pur et
 * testable ; la matrice sera persistée en base et éditable (M-RBAC).
 */

export const ROLES = [
  "admin",
  "operations",
  "collector",
  "client",
  "destination",
  "support",
] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Administrateur",
  operations: "Agent d'exploitation",
  collector: "Collecteur",
  client: "Client",
  destination: "Gestionnaire de point de dépôt",
  support: "Support",
};

export const PERMISSIONS = [
  "users.read",
  "users.write",
  "roles.write",
  "params.write",
  "audit.read",
  "clients.read",
  "clients.write",
  "collectors.read",
  "collectors.write",
  "requests.read",
  "requests.create",
  "requests.qualify",
  "quotes.write",
  "quotes.accept",
  "missions.read",
  "missions.assign",
  "missions.execute",
  "proofs.write",
  "reception.write",
  "payments.read",
  "payments.declare",
  "payments.reconcile",
  "complaints.read",
  "complaints.write",
  "reports.read",
  "settings.write",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const ALL: readonly Permission[] = PERMISSIONS;

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: ALL,
  operations: [
    "users.read",
    "clients.read",
    "clients.write",
    "collectors.read",
    "collectors.write",
    "requests.read",
    "requests.qualify",
    "quotes.write",
    "missions.read",
    "missions.assign",
    "payments.read",
    "complaints.read",
    "complaints.write",
    "reports.read",
  ],
  collector: [
    "requests.read",
    "missions.read",
    "missions.execute",
    "proofs.write",
    "complaints.write",
  ],
  client: [
    "requests.read",
    "requests.create",
    "quotes.accept",
    "payments.declare",
    "complaints.write",
  ],
  destination: ["missions.read", "reception.write", "complaints.write"],
  support: [
    "clients.read",
    "requests.read",
    "missions.read",
    "complaints.read",
    "complaints.write",
    "reports.read",
  ],
};

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export function permissionsFor(role: Role): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export class PermissionDeniedError extends Error {
  constructor(public readonly permission: Permission) {
    super(`Permission refusée : ${permission}`);
    this.name = "PermissionDeniedError";
  }
}

export function requirePermission(role: Role, permission: Permission): void {
  if (!can(role, permission)) {
    throw new PermissionDeniedError(permission);
  }
}
