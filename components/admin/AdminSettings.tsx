"use client";
import { useEffect, useState } from "react";
import type { Settings, Zone } from "@/lib/types";

export default function AdminSettings() {
  const [s, setS] = useState<Settings | null>(null);
  const [zones, setZones] = useState<Zone[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings", { cache: "no-store" }).then(async (r) => {
      if (r.status === 401) return (location.href = "/admin/login");
      const j = await r.json();
      setS(j.settings);
      setZones(j.zones);
    });
  }, []);

  if (!s) return <p className="muted">Chargement…</p>;

  const field = (k: keyof Settings, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <label htmlFor={k}>{label}</label>
      <input id={k} value={String(s[k])} onChange={(e) => setS({ ...s, [k]: e.target.value })} {...props} />
    </div>
  );

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ settings: { ...s, deposit_amount: Number(s!.deposit_amount) }, zones }),
    });
    const j = await res.json();
    if (res.ok) {
      setS(j.settings);
      setZones(j.zones);
      setMsg({ ok: true, text: "Paramètres enregistrés" });
    } else {
      setMsg({ ok: false, text: j.error });
    }
    setSaving(false);
  }

  return (
    <form onSubmit={save} style={{ maxWidth: 640 }}>
      <div className="panel">
        <h2>Boutique</h2>
        <label className="switch" style={{ marginBottom: 12 }}>
          <input type="checkbox" checked={s.shop_open} onChange={(e) => setS({ ...s, shop_open: e.target.checked })} />
          {s.shop_open ? "Boutique ouverte : les clients peuvent commander" : "Boutique fermée : commandes bloquées"}
        </label>
        <div className="field">
          <label htmlFor="welcome">Message d&apos;accueil</label>
          <textarea id="welcome" rows={3} value={s.welcome_message} onChange={(e) => setS({ ...s, welcome_message: e.target.value })} />
        </div>
        {field("whatsapp_number", "Mon numéro WhatsApp (avec 225, ex. 2250700000000)", { inputMode: "tel", required: true })}
      </div>

      <div className="panel">
        <h2>Dépôt et paiement</h2>
        {field("deposit_amount", "Montant du dépôt (FCFA)", { type: "number", inputMode: "numeric", min: 0 })}
        {field("wave_number", "Numéro Wave")}
        {field("orange_number", "Numéro Orange Money")}
        {field("mtn_number", "Numéro MTN Money")}
        {field("moov_number", "Numéro Moov Money")}
        <p className="small muted">Laisse un champ vide pour ne pas l&apos;afficher.</p>
      </div>

      <div className="panel">
        <h2>Créneaux de livraison</h2>
        <p className="small muted" style={{ marginTop: 0 }}>
          Commande avant la 1re heure : livrée à 13h. Avant la 2e heure : livrée à 18h. Après : livrée le lendemain à 13h.
        </p>
        <div className="row">
          <div className="grow">{field("cutoff_1", "1re heure limite", { type: "time", required: true })}</div>
          <div className="grow">{field("cutoff_2", "2e heure limite", { type: "time", required: true })}</div>
        </div>
      </div>

      <div className="panel">
        <h2>Zones et frais de livraison</h2>
        {zones.map((z, i) => (
          <div className="row" key={z.id || i} style={{ marginBottom: 8 }}>
            <input
              className="grow"
              placeholder="Nom de la zone"
              value={z.name}
              onChange={(e) => setZones(zones.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
            />
            <input
              style={{ width: 110 }}
              type="number"
              inputMode="numeric"
              min={0}
              value={z.fee}
              onChange={(e) => setZones(zones.map((x, j) => (j === i ? { ...x, fee: Number(e.target.value) } : x)))}
            />
            <button type="button" className="btn red small" onClick={() => setZones(zones.filter((_, j) => j !== i))} aria-label="Supprimer la zone">Retirer</button>
          </div>
        ))}
        <button type="button" className="btn ghost small" onClick={() => setZones([...zones, { id: "", name: "", fee: 0, sort: zones.length + 1 }])}>
          + Ajouter une zone
        </button>
      </div>

      {msg && <div className={`notice ${msg.ok ? "ok" : "err"}`} style={{ marginBottom: 12 }}>{msg.text}</div>}
      <button className="btn block" disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer les paramètres"}</button>
    </form>
  );
}
