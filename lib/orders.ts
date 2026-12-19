import { db } from "./db";
import type { Order } from "./types";

export type OrderAction = "validate" | "deliver" | "cancel";

export async function applyOrderAction(id: string, action: OrderAction): Promise<Order> {
  const order = await db.getOrder(id);
  if (!order) throw new Error("Commande introuvable.");

  if (action === "validate") {
    if (order.status !== "pending") throw new Error("Seule une commande en attente peut être validée.");
    const products = await db.listProducts();
    for (const it of order.items) {
      const p = products.find((x) => x.id === it.product_id);
      if (!p) throw new Error(`Le produit « ${it.name} » n'existe plus.`);
      if (p.stock < it.qty) throw new Error(`Stock insuffisant pour « ${it.name} » (reste ${p.stock}, demandé ${it.qty}). Mets le stock à jour puis réessaie.`);
    }
    for (const it of order.items) {
      const p = products.find((x) => x.id === it.product_id)!;
      await db.updateProduct(p.id, { stock: p.stock - it.qty });
      p.stock -= it.qty;
    }
    return (await db.updateOrder(id, { status: "validated" }))!;
  }

  if (action === "deliver") {
    if (order.status !== "validated") throw new Error("Valide d'abord le dépôt de cette commande.");
    return (await db.updateOrder(id, { status: "delivered" }))!;
  }

  if (action === "cancel") {
    if (order.status === "delivered" || order.status === "cancelled") throw new Error("Cette commande ne peut plus être annulée.");
    if (order.status === "validated") {
      // On remet les puffs en stock
      for (const it of order.items) {
        const p = await db.getProduct(it.product_id);
        if (p) await db.updateProduct(p.id, { stock: p.stock + it.qty });
      }
    }
    return (await db.updateOrder(id, { status: "cancelled" }))!;
  }

  throw new Error("Action inconnue.");
}
