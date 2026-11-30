export type ClientType =
  | "individual"
  | "household"
  | "business"
  | "company"
  | "organization"
  | "institution"
  | "building";

export type NotificationChannel = "email" | "sms" | "whatsapp" | "none";

export const CLIENT_TYPE_LABELS: Record<ClientType, string> = {
  individual: "Particulier",
  household: "Ménage",
  business: "Commerce",
  company: "Entreprise",
  organization: "Organisation",
  institution: "Institution",
  building: "Immeuble",
};

export const NOTIFICATION_CHANNEL_LABELS: Record<NotificationChannel, string> = {
  email: "E-mail",
  sms: "SMS",
  whatsapp: "WhatsApp",
  none: "Aucune",
};
