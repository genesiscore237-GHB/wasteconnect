import type { IconName } from "@/components/icons";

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

export const currentUser = {
  name: "Ahmed",
  location: "Biyem-Assi, Yaoundé",
  initials: "A",
};

export const listings: DemoListing[] = [
  {
    id: "collecte-menagers",
    kind: "need",
    type: "Collecte",
    title: "Collecte de déchets ménagers",
    quantity: "120 kg minimum",
    quantityKg: 120,
    price: "Gratuit",
    priceValue: null,
    location: "Biyem-Assi",
    time: "Il y a 1 h",
    description:
      "Collecte régulière de déchets ménagers pour un restaurant. Accès par la rue principale, présence sur place.",
    availability: "Demain matin",
    pickup: "Sur place",
    icon: "truck",
    tone: "green",
    verified: true,
  },
  {
    id: "cartons-tries",
    kind: "offer",
    type: "Vente",
    title: "Cartons triés disponibles",
    quantity: "250 kg",
    quantityKg: 250,
    price: "Prix à discuter",
    priceValue: 140,
    location: "Biyem-Assi, Yaoundé",
    time: "Il y a 2 h",
    description:
      "Cartons propres, sans plastique. Condition : bon état. Lot disponible immédiatement, enlèvement sur place.",
    availability: "Immédiate",
    pickup: "Sur place",
    icon: "package",
    tone: "amber",
    verified: true,
  },
  {
    id: "pet-recherche",
    kind: "need",
    type: "Achat",
    title: "Recherche acheteur plastique PET",
    quantity: "500 kg",
    quantityKg: 500,
    price: "250 FCFA/kg",
    priceValue: 250,
    location: "Mimboman, Yaoundé",
    time: "Il y a 3 h",
    description:
      "Recherche acheteur pour un lot de bouteilles PET transparentes, propres et compactées.",
    availability: "Cette semaine",
    pickup: "Livraison possible",
    icon: "recycle",
    tone: "blue",
    verified: true,
  },
  {
    id: "bouteilles-pet",
    kind: "offer",
    type: "Vente",
    title: "Lot de bouteilles plastiques PET",
    quantity: "500 kg",
    quantityKg: 500,
    price: "250 FCFA/kg",
    priceValue: 250,
    location: "Yaoundé",
    time: "Il y a 5 h",
    description:
      "Bouteilles plastiques propres, conditionnées en balles. Lot disponible immédiatement.",
    availability: "Immédiate",
    pickup: "À convenir",
    icon: "bottle",
    tone: "blue",
    verified: true,
  },
  {
    id: "bouteilles-200",
    kind: "offer",
    type: "Vente",
    title: "Bouteilles plastiques à vendre",
    quantity: "200 kg",
    quantityKg: 200,
    price: "120 FCFA/kg",
    priceValue: 120,
    location: "Biyem-Assi, Yaoundé",
    time: "Il y a 30 min",
    description:
      "Bouteilles plastiques PET triées, propres et compactées. Lot disponible immédiatement à Biyem-Assi.",
    availability: "Immédiate",
    pickup: "Sur place",
    icon: "bottle",
    tone: "blue",
    verified: true,
  },
  {
    id: "collecte-verts",
    kind: "need",
    type: "Collecte",
    title: "Collecte de déchets verts",
    quantity: "80 kg",
    quantityKg: 80,
    price: "Gratuit",
    priceValue: null,
    location: "Mvog-Ada, Yaoundé",
    time: "Il y a 4 h",
    description:
      "Tontes de pelouse et résidus végétaux à évacuer après un entretien de jardin. Accès facile.",
    availability: "Samedi matin",
    pickup: "Sur place",
    icon: "leaf",
    tone: "green",
  },
  {
    id: "ferraille-triee",
    kind: "offer",
    type: "Vente",
    title: "Lot de ferraille triée",
    quantity: "300 kg",
    quantityKg: 300,
    price: "150 FCFA/kg",
    priceValue: 150,
    location: "Nkolbisson, Yaoundé",
    time: "Il y a 6 h",
    description:
      "Ferraille propre et triée, issue d'un atelier. Enlèvement sur place ou livraison à convenir.",
    availability: "Cette semaine",
    pickup: "À convenir",
    icon: "bolt",
    tone: "violet",
    verified: true,
  },
];

export const collectors = [
  {
    id: "ecocollect",
    name: "EcoCollect Pro",
    specialty: "Collecte & transport",
    segment: "Entreprise" as const,
    rating: 4.8,
    reviews: 124,
    experience: "2 ans d'expérience",
    location: "Biyem-Assi, Yaoundé",
    availability: "Disponible aujourd'hui",
    initials: "EC",
    tone: "green" as const,
  },
  {
    id: "green-service",
    name: "Green Service",
    specialty: "Collecte spécialisée",
    segment: "Entreprise" as const,
    rating: 4.7,
    reviews: 98,
    experience: "3 ans d'expérience",
    location: "Odza, Yaoundé",
    availability: "Disponible sous 24 h",
    initials: "GS",
    tone: "blue" as const,
  },
  {
    id: "proclean",
    name: "ProClean Environnement",
    specialty: "Collecte & recyclage",
    segment: "Particulier" as const,
    rating: 4.9,
    reviews: 176,
    experience: "5 ans d'expérience",
    location: "Mimboman, Yaoundé",
    availability: "Disponible aujourd'hui",
    initials: "PC",
    tone: "amber" as const,
  },
];

export const conversations = [
  {
    id: "ecoplast",
    name: "EcoPlast SARL",
    message: "D'accord pour 250 FCFA/kg.",
    time: "10:24",
    unread: true,
    initials: "EP",
    tone: "green",
  },
  {
    id: "collecte-express",
    name: "Collecte Express",
    message: "Votre demande est prise en compte.",
    time: "09:45",
    unread: true,
    initials: "CE",
    tone: "blue",
  },
  {
    id: "recyclage-plus",
    name: "Recyclage Plus",
    message: "Proposition acceptée !",
    time: "Hier",
    unread: false,
    initials: "RP",
    tone: "amber",
  },
  {
    id: "transport-pro",
    name: "Transport Pro",
    message: "Disponibilité confirmée.",
    time: "Hier",
    unread: false,
    initials: "TP",
    tone: "violet",
  },
  {
    id: "green-business",
    name: "Green Business",
    message: "Merci pour votre confiance.",
    time: "Lun.",
    unread: false,
    initials: "GB",
    tone: "green",
  },
];

export const operations = [
  {
    id: "op-1",
    title: "Collecte de cartons",
    reference: "WC-2026-0467",
    status: "En cours",
    date: "Aujourd'hui · 14 h",
    tone: "blue" as const,
  },
  {
    id: "op-2",
    title: "Achat de plastiques",
    reference: "WC-2026-0466",
    status: "Livrée",
    date: "Hier",
    tone: "green" as const,
  },
  {
    id: "op-3",
    title: "Transport de déchets",
    reference: "WC-2026-0465",
    status: "En cours",
    date: "Hier",
    tone: "amber" as const,
  },
];

export function getListing(id: string) {
  return listings.find((listing) => listing.id === id);
}

export const homeListings = [
  listings.find((listing) => listing.id === "bouteilles-200"),
  listings.find((listing) => listing.id === "cartons-tries"),
].filter((listing): listing is DemoListing => Boolean(listing));
