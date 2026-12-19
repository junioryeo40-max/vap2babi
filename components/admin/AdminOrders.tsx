"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Order, OrderStatus } from "@/lib/types";
import { STATUS_LABELS } from "@/lib/types";
import { clientWaNumber, fcfa, orderCode, waLink } from "@/lib/format";
import { slotLabel, todayAbidjan } from "@/lib/slots";

type AdminOrder = Order & { proof_url: string | null };
const TABS: { key: OrderStatus | "all"; label: string }[] = [
  { key: "pending", label: "En attente" },
  { key: "validated", label: "Validées" },
  { key: "delivered", label: "Livrées" },
  { key: "cancelled", label: "Annulées" },
  { key: "all", label: "Toutes" },
];
const SEEN_KEY = "vap_admin_last_seen";

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.25, 0.5].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      o.connect(g);
      g.connect(ctx.destination);
      g.gain.setValueAtTime(0.25, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.2);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.2);
    });
  } catch {}
}

function addDays(date: string, n: number) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export default function AdminOrders({ mode = "list" }: { mode?: "list" | "deliveries" }) {
  const [orders, setOrders] = useState<AdminOrder[] | null>(null);
  const [tab, setTab] = useState<OrderStatus | "all">("pending");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [newCount, setNewCount] = useState(0);
  const [sound, setSound] = useState(false);
  const [day, setDay] = useState(0);
  const soundRef = useRef(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/orders", { cache: "no-store" });
    if (res.status === 401) return (location.href = "/admin/login");
    const json = await res.json();
    if (!res.ok) return setError(json.error);
    const list: AdminOrder[] = json.orders;
    setOrders(list);
    const max = list.reduce((m, o) => Math.max(m, o.number), 0);
    const seenRaw = localStorage.getItem(SEEN_KEY);
    if (seenRaw === null) {
      localStorage.setItem(SEEN_KEY, String(max));
      return;
    }
    const seen = Number(seenRaw);
    const fresh = list.filter((o) => o.number > seen).length;
    setNewCount((prev) => {
      if (fresh > prev && soundRef.current) beep();
      return fresh;
    });
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [load]);

  useEffect(() => {
    document.title = newCount > 0 ? `(${newCount}) Nouvelle commande – VAP2BABI` : "Commandes – Admin VAP2BABI";
  }, [newCount]);

  function markSeen() {
    const max = (orders || []).reduce((m, o) => Math.max(m, o.number), 0);
    localStorage.setItem(SEEN_KEY, String(max));
    setNewCount(0);
    setTab("pending");
  }

  async function act(id: string, action: "validate" | "deliver" | "cancel") {
    if (action === "cancel" && !confirm("Annuler cette commande ?")) return;
    setBusy(id + action);
    setError("");
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const json = await res.json();
    if (!res.ok) setError(json.error);
    await load();
    setBusy("");
  }

  const banner = (
    <>
      {newCount > 0 && (
        <div className="new-banner" onClick={markSeen}>
          {newCount} nouvelle{newCount > 1 ? "s" : ""} commande{newCount > 1 ? "s" : ""} ! (toucher pour marquer comme vu)
        </div>
      )}
      {!sound && (
        <button
          className="btn ghost small"
          style={{ marginBottom: 12 }}
          onClick={() => {
            soundRef.current = true;
            setSound(true);
            beep();
          }}
        >
          Activer le son des nouvelles commandes
        </button>
      )}
      {error && <div className="notice err" style={{ marginBottom: 12 }}>{error}</div>}
    </>
  );

  if (!orders) return <p className="muted">Chargement…</p>;

  if (mode === "deliveries") {
    const date = addDays(todayAbidjan(), day);
    const list = orders.filter((o) => o.delivery_date === date && o.status !== "cancelled");
    return (
      <>
        {banner}
        <div className="tabs">
          <button className={day === 0 ? "active" : ""} onClick={() => setDay(0)}>Aujourd&apos;hui</button>
          <button className={day === 1 ? "active" : ""} onClick={() => setDay(1)}>Demain</button>
        </div>
        {["13:00", "18:00"].map((slot) => {
          const inSlot = list.filter((o) => o.delivery_slot === slot);
          const zones = Array.from(new Set(inSlot.map((o) => o.zone_name))).sort();
          const toCollect = inSlot.filter((o) => o.status === "validated").reduce((s, o) => s + o.balance, 0);
          return (
            <section key={slot} className="panel">
              <h2>Créneau {slot.replace(":", "h")} · {inSlot.length} commande{inSlot.length > 1 ? "s" : ""}</h2>
              {inSlot.length === 0 && <p className="muted small">Aucune livraison sur ce créneau.</p>}
              {inSlot.length > 0 && <p className="small" style={{ marginTop: 0 }}>À encaisser (commandes validées) : <b>{fcfa(toCollect)}</b></p>}
              {zones.map((z) => (
                <div key={z}>
                  <h3 style={{ color: "var(--pink)", margin: "14px 0 6px" }}>{z}</h3>
                  {inSlot.filter((o) => o.zone_name === z).map((o) => (
                    <OrderCard key={o.id} o={o} busy={busy} act={act} compact />
                  ))}
                </div>
              ))}
            </section>
          );
        })}
      </>
    );
  }

  const counts = Object.fromEntries(TABS.map((t) => [t.key, t.key === "all" ? orders.length : orders.filter((o) => o.status === t.key).length]));
  const shown = tab === "all" ? orders : orders.filter((o) => o.status === tab);
  return (
    <>
      {banner}
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t.key} className={tab === t.key ? "active" : ""} onClick={() => setTab(t.key)}>
            {t.label} ({counts[t.key]})
          </button>
        ))}
      </div>
      {shown.length === 0 && <p className="muted">Aucune commande ici.</p>}
      {shown.map((o) => (
        <OrderCard key={o.id} o={o} busy={busy} act={act} />
      ))}
    </>
  );
}

function OrderCard({
  o,
  busy,
  act,
  compact,
}: {
  o: AdminOrder;
  busy: string;
  act: (id: string, a: "validate" | "deliver" | "cancel") => void;
  compact?: boolean;
}) {
  const code = orderCode(o.number);
  const created = new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Abidjan", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date(o.created_at));
  const waMsg =
    o.status === "pending"
      ? `Bonjour ${o.customer_name}, ici VAP2BABI. Nous avons bien reçu ta commande ${code}.`
      : `Bonjour ${o.customer_name}, ici VAP2BABI. Ta commande ${code} sera livrée ${slotLabel(o.delivery_date, o.delivery_slot)}. Reste à payer : ${fcfa(o.balance)}.`;
  return (
    <div className={`panel order-card ${o.status}`}>
      <div className="row between wrap" style={{ marginBottom: 8 }}>
        <div>
          <b style={{ fontSize: 17 }}>{code}</b> <span className="muted small">· {created}</span>
        </div>
        <span className={`status ${o.status}`}>{STATUS_LABELS[o.status]}</span>
      </div>
      <dl className="kv">
        <dt>Client</dt><dd><b>{o.customer_name}</b> · <a href={`tel:${o.phone}`}>{o.phone}</a></dd>
        <dt>Adresse</dt><dd>{o.zone_name} · {o.quartier}<br /><span className="muted">Repère : {o.landmark}</span></dd>
        {!compact && <><dt>Livraison</dt><dd>{slotLabel(o.delivery_date, o.delivery_slot)}</dd></>}
        <dt>Produits</dt>
        <dd>{o.items.map((i) => <div key={i.product_id}>{i.qty} × {i.name} <span className="muted">({fcfa(i.price * i.qty)})</span></div>)}</dd>
        <dt>Total</dt><dd>{fcfa(o.subtotal)} + {fcfa(o.delivery_fee)} livraison = <b>{fcfa(o.total)}</b></dd>
        <dt>Dépôt</dt><dd>{fcfa(o.deposit)} payé avec le <b>{o.payment_phone}</b></dd>
        <dt>À encaisser</dt><dd><b style={{ color: "var(--cyan)" }}>{fcfa(o.balance)}</b></dd>
        {o.proof_url && (
          <>
            <dt>Preuve</dt>
            <dd><a href={o.proof_url} target="_blank" rel="noreferrer"><img className="proof" src={o.proof_url} alt="Preuve de paiement" /></a></dd>
          </>
        )}
        {!o.proof_url && <><dt>Preuve</dt><dd className="muted">Pas de capture envoyée</dd></>}
      </dl>
      <div className="row wrap" style={{ marginTop: 12 }}>
        {o.status === "pending" && (
          <button className="btn green small" disabled={!!busy} onClick={() => act(o.id, "validate")}>
            {busy === o.id + "validate" ? "…" : "Valider le dépôt"}
          </button>
        )}
        {o.status === "validated" && (
          <button className="btn cyan small" disabled={!!busy} onClick={() => act(o.id, "deliver")}>
            {busy === o.id + "deliver" ? "…" : "Marquer comme livrée"}
          </button>
        )}
        <a className="btn wa small" href={waLink(clientWaNumber(o.phone), waMsg)} target="_blank" rel="noreferrer">WhatsApp</a>
        {(o.status === "pending" || o.status === "validated") && (
          <button className="btn red small" disabled={!!busy} onClick={() => act(o.id, "cancel")}>Annuler</button>
        )}
      </div>
    </div>
  );
}
