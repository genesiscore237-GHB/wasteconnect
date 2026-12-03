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
  "referentials.read",
  "requests.read",
  "requests.read.all",
  "requests.create",
  "requests.create.assisted",
  "requests.qualify",
  "client.profile.update",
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

export const PERMISSION_LABELS: Record<Permission, string> = {
  "users.read": "Consulter les utilisateurs",
  "users.write": "Créer / modifier les utilisateurs",
  "roles.write": "Gérer les rôles et permissions",
  "params.write": "Modifier les paramètres",
  "audit.read": "Consulter le journal d'audit",
  "clients.read": "Consulter les clients",
  "clients.write": "Créer / modifier les clients",
  "collectors.read": "Consulter les collecteurs",
  "collectors.write": "Gérer les collecteurs",
  "referentials.read": "Consulter les référentiels",
  "requests.read": "Consulter ses demandes",
  "requests.read.all": "Consulter toutes les demandes",
  "requests.create": "Créer une demande",
  "requests.create.assisted": "Créer une demande pour un client",
  "requests.qualify": "Qualifier une demande",
  "client.profile.update": "Modifier ses coordonnées client",
  "quotes.write": "Créer / modifier les devis",
  "quotes.accept": "Accepter / refuser un devis",
  "missions.read": "Consulter les missions",
  "missions.assign": "Affecter une mission",
  "missions.execute": "Exécuter une mission",
  "proofs.write": "Ajouter des preuves",
  "reception.write": "Confirmer une réception",
  "payments.read": "Consulter les paiements",
  "payments.declare": "Déclarer un paiement",
  "payments.reconcile": "Rapprocher un paiement",
  "complaints.read": "Consulter les réclamations",
  "complaints.write": "Créer / traiter une réclamation",
  "reports.read": "Consulter les rapports",
  "settings.write": "Modifier les paramètres sensibles",
};

const ALL: readonly Permission[] = PERMISSIONS;

export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: ALL,
  operations: [
    "users.read",
    "clients.read",
    "clients.write",
    "collectors.read",
    "collectors.write",
    "referentials.read",
    "requests.read",
    "requests.read.all",
    "requests.create",
    "requests.create.assisted",
    "requests.qualify",
    "quotes.write",
    "missions.read",
    "missions.assign",
    "reception.write",
    "payments.read",
    "payments.reconcile",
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
    "client.profile.update",
    "quotes.accept",
    "payments.declare",
    "complaints.write",
  ],
  destination: ["missions.read", "reception.write", "complaints.write"],
  support: [
    "clients.read",
    "referentials.read",
    "requests.read.all",
    "missions.read",
    "complaints.read",
    "complaints.write",
    "reports.read",
  ],
};

export const BACKOFFICE_ROLES: readonly Role[] = ["admin", "operations", "support"];

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export function isPermission(value: string): value is Permission {
  return (PERMISSIONS as readonly string[]).includes(value);
}

export function canAccessBackoffice(role: Role): boolean {
  return BACKOFFICE_ROLES.includes(role);
}

export function canAccessAnyBackoffice(roles: readonly Role[]): boolean {
  return roles.some((role) => canAccessBackoffice(role));
}

export function permissionsFor(role: Role): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}

export function permissionsForRoles(roles: readonly Role[]): readonly Permission[] {
  return [...new Set(roles.flatMap((role) => ROLE_PERMISSIONS[role]))];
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
