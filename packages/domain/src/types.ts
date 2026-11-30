export interface CollectorProfile {
  id: string;
  active: boolean;
  categories: readonly string[];
  zones: readonly string[];
  documentsValid: boolean;
  availability: "available" | "busy" | "unavailable";
  capacityKg?: number;
}

export interface AssignmentRequest {
  category: string;
  zone: string;
  estimatedWeightKg?: number;
}
