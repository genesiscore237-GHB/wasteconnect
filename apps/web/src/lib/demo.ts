import { fr } from "@wasteconnect/i18n";
import type { IconName } from "@/components/icons";

const demo = fr.app.demo;

export type DemoListing = {
  id: string;
  kind: "need" | "offer";
  type: "Collecte" | "Vente" | "Achat";
  title: string;
  quantity: string;
  quantityKg: number;
  price: string;
  priceValue: number | null;
  location: string;
  time: string;
  description: string;
  availability: string;
  pickup: string;
  icon: IconName;
  tone: "green" | "amber" | "blue" | "violet";
  verified?: boolean;
};

export type DemoCollector = {
  id: string;
  name: string;
  specialty: string;
  segment: "Entreprise" | "Particulier";
  rating: number;
  reviews: number;
  experience: string;
  location: string;
  availability: string;
  initials: string;
  tone: "green" | "blue" | "amber" | "violet";
};

export type DemoConversation = {
  id: string;
  name: string;
  message: string;
  time: string;
  unread: boolean;
  initials: string;
  tone: "green" | "blue" | "amber" | "violet";
};

export type DemoOperation = {
  id: string;
  title: string;
  reference: string;
  status: "En cours" | "Livrée";
  date: string;
  tone: "green" | "blue" | "amber";
};

export const currentUser = demo.currentUser;

export const listings: DemoListing[] = demo.listings.map((listing) => ({
  ...listing,
  kind: listing.kind as DemoListing["kind"],
  type: listing.type as DemoListing["type"],
  icon: listing.icon as IconName,
  tone: listing.tone as DemoListing["tone"],
}));

export const collectors: DemoCollector[] = demo.collectors.map((collector) => ({
  ...collector,
  segment: collector.segment as DemoCollector["segment"],
  tone: collector.tone as DemoCollector["tone"],
}));

export const conversations: DemoConversation[] = demo.conversations.map(
  (conversation) => ({
    ...conversation,
    tone: conversation.tone as DemoConversation["tone"],
  }),
);

export const operations: DemoOperation[] = demo.operations.map((operation) => ({
  ...operation,
  status: operation.status as DemoOperation["status"],
  tone: operation.tone as DemoOperation["tone"],
}));

export function getListing(id: string) {
  return listings.find((listing) => listing.id === id);
}

export const homeListings = [
  listings.find((listing) => listing.id === "bouteilles-200"),
  listings.find((listing) => listing.id === "cartons-tries"),
].filter((listing): listing is DemoListing => Boolean(listing));
