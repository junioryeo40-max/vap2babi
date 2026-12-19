"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Product, Settings, Zone } from "@/lib/types";
import { fcfa, waLink } from "@/lib/format";
import { useCart } from "@/lib/cart";
import { compressImage } from "@/lib/image";
import { computeSlot, slotLabel } from "@/lib/slots";
import ProductImage from "./ProductImage";

type Props = { products: Product[]; zones: Zone[]; settings: Settings };

export default function Checkout({ products, zones, settings }: Props) {
  const router = useRouter();
  const [cart, setCart, ready] = useCart();
  const [form, setForm] = useState({ name: "", phone: "", zone: "", quartier: "", landmark: "", payment_phone: "" });
  const [proof, setProof] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [slotText, setSlotText] = useState("");

  useEffect(() => {
    const update = () => {
      const s = computeSlot(settings.cutoff_1, settings.cutoff_2);
      setSlotText(slotLabel(s.date, s.slot));
    };
    update();
    const t = setInterval(update, 30000);
    return () => clearInterval(t);
  }, [settings.cutoff_1, settings.cutoff_2]);

  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const lines = Object.entries(cart)
    .map(([id, qty]) => ({ p: byId[id], qty }))
    .filter((l) => l.p);
  const unavailable = Object.keys(cart).filter((id) => !byId[id]);
  const zone = zones.find((z) => z.id === form.zone);
  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
  const fee = zone?.fee ?? 0;
  const total = subtotal + fee;
  const deposit = settings.deposit_amount;
  const balance = Math.max(0, total - deposit);
  const overStock = lines.filter((l) => l.qty > l.p.stock);

  useEffect(() => {
    if (ready && unavailable.length) {
      const c = { ...cart };
      unavailable.forEach((id) => delete c[id]);
      setCart(c);
    }
  }, [ready, unavailable.length]); // eslint-disable-line react-hooks/exhaustive-deps

  function setQty(id: string, q: number) {
    setCart({ ...cart, [id]: Math.max(0, Math.min(q, byId[id]?.stock ?? 0)) });
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!lines.length) return setError("Ton panier est vide.");
    if (overStock.length) return setError("Certaines quantités dépassent le stock disponible.");
    setSending(true);
    try {
      const fd = new FormData();
      fd.append("data", JSON.stringify({ ...form, items: lines.map((l) => ({ id: l.p.id, qty: l.qty })) }));
      if (proof) fd.append("proof", await compressImage(proof, 1400, 0.75), "preuve.jpg");
      const res = await fetch("/api/orders", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Erreur, réessaie.");
      setDone(true);
      setCart({});
      router.push(`/commande/${json.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur, réessaie.");
      setSending(false);
    }
  }

  if (!ready) return <p className="muted" style={{ padding: 20 }}>Chargement…</p>;
  if (done) return <p className="center" style={{ padding: 30 }}>Commande envoyée, un instant…</p>;

  if (!lines.length) {
    return (
      <div className="panel center stack" style={{ marginTop: 20 }}>
        <h2>Ton panier est vide</h2>
        <Link href="/" className="btn">Voir les puffs disponibles</Link>
      </div>
    );
  }

  if (!settings.shop_open) {
    return <div className="notice warn" style={{ marginTop: 20 }}>La boutique est fermée aujourd&apos;hui. Reviens demain pour commander </div>;
  }

  return (
    <form onSubmit={submit} style={{ padding: "16px 0 40px" }}>
      <div className="panel">
        <h2>Mon panier</h2>
        {lines.map(({ p, qty }) => (
          <div key={p.id} className="cart-item">
            <div className="thumb"><ProductImage src={p.image_url} name={p.name} /></div>
            <div className="grow">
              <div style={{ fontWeight: 700 }}>{p.name}</div>
              <div className="muted small">{fcfa(p.price)} l&apos;unité</div>
              {qty > p.stock && <div className="small" style={{ color: "var(--red)" }}>Plus que {p.stock} en stock</div>}
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="qty">
                <button type="button" onClick={() => setQty(p.id, qty - 1)}>−</button>
                <span>{qty}</span>
                <button type="button" onClick={() => setQty(p.id, qty + 1)}>+</button>
              </div>
              <div style={{ fontWeight: 700, marginTop: 4 }}>{fcfa(p.price * qty)}</div>
            </div>
          </div>
        ))}
        <Link href="/" className="small">+ Ajouter d&apos;autres puffs</Link>
      </div>

      <div className="panel">
        <h2>Livraison</h2>
        <div className="field">
          <label htmlFor="name">Nom et prénom</label>
          <input id="name" required value={form.name} onChange={set("name")} autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="phone">Numéro de téléphone (WhatsApp)</label>
          <input id="phone" required type="tel" inputMode="tel" placeholder="07 00 00 00 00" value={form.phone} onChange={set("phone")} />
        </div>
        <div className="field">
          <label htmlFor="zone">Zone de livraison</label>
          <select id="zone" required value={form.zone} onChange={set("zone")}>
            <option value="">— Choisis ta zone —</option>
            {zones.map((z) => (
              <option key={z.id} value={z.id}>{z.name} ({fcfa(z.fee)})</option>
            ))}
          </select>
          <div className="small muted" style={{ marginTop: 6 }}>
            Ta zone n&apos;est pas dans la liste ?{" "}
            <a href={waLink(settings.whatsapp_number, "Bonjour VAP2BABI, est-ce que vous livrez dans ma zone ?")} target="_blank" rel="noreferrer">
              Contacte-nous sur WhatsApp
            </a>
          </div>
        </div>
        <div className="field">
          <label htmlFor="quartier">Quartier</label>
          <input id="quartier" required value={form.quartier} onChange={set("quartier")} />
        </div>
        <div className="field">
          <label htmlFor="landmark">Point de repère</label>
          <input id="landmark" required placeholder="Ex. : près de la pharmacie, derrière l'école" value={form.landmark} onChange={set("landmark")} />
        </div>
        {slotText && (
          <div className="slot-box">
            <span className="muted small">Si tu commandes maintenant, tu seras livré</span>
            <strong>{slotText}</strong>
          </div>
        )}
      </div>

      <div className="panel">
        <h2>Récapitulatif</h2>
        <div className="line"><span>Sous-total produits</span><span>{fcfa(subtotal)}</span></div>
        <div className="line"><span>Frais de livraison {zone ? `(${zone.name})` : ""}</span><span>{zone ? fcfa(fee) : "choisis ta zone"}</span></div>
        <div className="line total"><span>Total</span><span>{fcfa(total)}</span></div>
        <div className="line"><span>Dépôt à payer maintenant</span><span>− {fcfa(deposit)}</span></div>
        <div className="line big"><span>Reste à payer à la livraison</span><span>{fcfa(balance)}</span></div>
      </div>

      <div className="panel">
        <h2>Dépôt de {fcfa(deposit)} pour valider</h2>
        <p className="muted small" style={{ marginTop: 0 }}>
          Envoie {fcfa(deposit)} sur l&apos;un de ces numéros. Ce montant est déduit de ton total.
        </p>
        <div className="pay-grid">
          {settings.wave_number && <div className="pay"><b>Wave</b><span>{settings.wave_number}</span></div>}
          {settings.orange_number && <div className="pay"><b>Orange Money</b><span>{settings.orange_number}</span></div>}
          {settings.mtn_number && <div className="pay"><b>MTN Money</b><span>{settings.mtn_number}</span></div>}
          {settings.moov_number && <div className="pay"><b>Moov Money</b><span>{settings.moov_number}</span></div>}
        </div>
        <hr />
        <div className="field">
          <label htmlFor="payment_phone">Numéro avec lequel tu as payé</label>
          <input id="payment_phone" required type="tel" inputMode="tel" value={form.payment_phone} onChange={set("payment_phone")} />
        </div>
        <div className="field">
          <label htmlFor="proof">Capture d&apos;écran du paiement (conseillé)</label>
          <input id="proof" type="file" accept="image/*" onChange={(e) => setProof(e.target.files?.[0] ?? null)} />
        </div>
      </div>

      {error && <div className="notice err" style={{ marginBottom: 12 }}>{error}</div>}
      <button className="btn block" type="submit" disabled={sending || overStock.length > 0}>
        {sending ? "Envoi en cours…" : `Valider ma commande (${fcfa(total)})`}
      </button>
    </form>
  );
}
