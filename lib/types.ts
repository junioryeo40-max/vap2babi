export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  active: boolean;
  image_url: string | null;
  created_at: string;
};

export type Zone = {
  id: string;
  name: string;
  fee: number;
  sort: number;
};

export type Settings = {
  welcome_message: string;
  deposit_amount: number;
  whatsapp_number: string;
  wave_number: string;
  orange_number: string;
  mtn_number: string;
  moov_number: string;
  cutoff_1: string; // "HH:MM" : avant cette heure -> livraison 13h
  cutoff_2: string; // "HH:MM" : avant cette heure -> livraison 18h, après -> lendemain 13h
  shop_open: boolean;
};

export type OrderStatus = "pending" | "validated" | "delivered" | "cancelled";

export type OrderItem = {
  product_id: string;
  name: string;
  price: number;
  qty: number;
};

export type Order = {
  id: string;
  number: number;
  created_at: string;
  status: OrderStatus;
  customer_name: string;
  phone: string;
  zone_name: string;
  quartier: string;
  landmark: string;
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  total: number;
  deposit: number;
  balance: number;
  payment_phone: string;
  proof_path: string | null;
  delivery_date: string; // YYYY-MM-DD
  delivery_slot: string; // "13:00" | "18:00"
};

export type NewOrder = Omit<Order, "id" | "number" | "created_at">;

export const DEFAULT_SETTINGS: Settings = {
  welcome_message:
    "Bienvenue chez VAP2BABI ! Choisis tes puffs, passe ta commande et on te livre à 13h ou à 18h.",
  deposit_amount: 1000,
  whatsapp_number: "2250700000000",
  wave_number: "07 00 00 00 00",
  orange_number: "07 00 00 00 00",
  mtn_number: "05 00 00 00 00",
  moov_number: "01 00 00 00 00",
  cutoff_1: "11:00",
  cutoff_2: "16:00",
  shop_open: true,
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "En attente du dépôt",
  validated: "Validée",
  delivered: "Livrée",
  cancelled: "Annulée",
};
