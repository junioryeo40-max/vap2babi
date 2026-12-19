import type { NewOrder, Order, OrderStatus, Product, Settings, Zone } from "../types";

export type FileKind = "products" | "proofs";

export interface Store {
  getSettings(): Promise<Settings>;
  saveSettings(s: Settings): Promise<void>;
  listZones(): Promise<Zone[]>;
  saveZones(zones: Zone[]): Promise<void>;
  listProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | null>;
  createProduct(p: Omit<Product, "id" | "created_at">): Promise<Product>;
  updateProduct(id: string, patch: Partial<Product>): Promise<Product | null>;
  deleteProduct(id: string): Promise<void>;
  createOrder(o: NewOrder): Promise<Order>;
  getOrder(id: string): Promise<Order | null>;
  listOrders(status?: OrderStatus): Promise<Order[]>;
  updateOrder(id: string, patch: Partial<Order>): Promise<Order | null>;
  /** Produits : renvoie une URL publique. Preuves : renvoie un chemin privé. */
  uploadFile(kind: FileKind, data: Buffer, contentType: string): Promise<string>;
  /** URL temporaire pour voir une preuve de paiement (admin). */
  proofUrl(path: string): Promise<string | null>;
}
