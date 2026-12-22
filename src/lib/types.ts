export type UserRole = "user" | "operator" | "admin";

export type AppUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified?: boolean;
};

export type Batch = {
  _id: string;
  title: string;
  description: string;
  image: string;
  cropId: string;
  cropName: string;
  category: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: "open" | "dispatched" | "delivered" | "cancelled";
  operatorName: string;
  operatorEmail: string;
  farmName: string;
};

export type BatchPage = {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
};

export type AssistantReply = {
  reply: string;
  recommendedBatches: Array<{
    id: string;
    title: string;
    cropName: string;
    district: string;
    farmName: string;
    pricePerKg: number;
    availableKg: number;
    harvestDate: string;
  }>;
};
