import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { computeSlot } from "@/lib/slots";
import type { OrderItem } from "@/lib/types";

const MAX_PROOF = 5 * 1024 * 1024;

function clean(v: unknown, max = 200): string {
  return String(v ?? "").trim().slice(0, max);
}

export async function POST(req: Request) {
  try {
    const fd = await req.formData();
    const data = JSON.parse(String(fd.get("data") || "{}"));
    const settings = await db.getSettings();
    if (!settings.shop_open) return NextResponse.json({ error: "La boutique est fermée aujourd'hui." }, { status: 400 });

    const name = clean(data.name, 100);
    const phone = clean(data.phone, 30);
    const quartier = clean(data.quartier, 100);
    const landmark = clean(data.landmark, 200);
    const payment_phone = clean(data.payment_phone, 30);
    if (!name || !phone || !quartier || !landmark || !payment_phone) {
      return NextResponse.json({ error: "Merci de remplir tous les champs." }, { status: 400 });
    }

    const zones = await db.listZones();
    const zone = zones.find((z) => z.id === data.zone);
    if (!zone) return NextResponse.json({ error: "Choisis une zone de livraison." }, { status: 400 });

    // Les prix et le stock sont toujours relus depuis la base (jamais depuis le navigateur).
    const products = await db.listProducts();
    const rawItems: { id: string; qty: number }[] = Array.isArray(data.items) ? data.items : [];
    const items: OrderItem[] = [];
    for (const it of rawItems) {
      const p = products.find((x) => x.id === it.id && x.active);
      const qty = Math.floor(Number(it.qty));
      if (!p || !(qty > 0)) continue;
      if (qty > p.stock) {
        return NextResponse.json({ error: `Stock insuffisant pour ${p.name} (reste ${p.stock}).` }, { status: 400 });
      }
      items.push({ product_id: p.id, name: p.name, price: p.price, qty });
    }
    if (!items.length) return NextResponse.json({ error: "Ton panier est vide." }, { status: 400 });

    let proof_path: string | null = null;
    const proof = fd.get("proof");
    if (proof && typeof proof !== "string" && proof.size > 0) {
      if (proof.size > MAX_PROOF || !proof.type.startsWith("image/")) {
        return NextResponse.json({ error: "La capture doit être une image de moins de 5 Mo." }, { status: 400 });
      }
      proof_path = await db.uploadFile("proofs", Buffer.from(await proof.arrayBuffer()), proof.type);
    }

    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const total = subtotal + zone.fee;
    const deposit = settings.deposit_amount;
    const slot = computeSlot(settings.cutoff_1, settings.cutoff_2);

    const order = await db.createOrder({
      status: "pending",
      customer_name: name,
      phone,
      zone_name: zone.name,
      quartier,
      landmark,
      items,
      subtotal,
      delivery_fee: zone.fee,
      total,
      deposit,
      balance: Math.max(0, total - deposit),
      payment_phone,
      proof_path,
      delivery_date: slot.date,
      delivery_slot: slot.slot,
    });
    return NextResponse.json({ id: order.id });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Erreur du serveur, réessaie dans un instant." }, { status: 500 });
  }
}
