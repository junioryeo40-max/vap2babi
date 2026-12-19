"use client";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/types";
import { fcfa } from "@/lib/format";
import { compressImage } from "@/lib/image";
import ProductImage from "../ProductImage";

type Draft = { id?: string; name: string; description: string; price: string; stock: string; image_url: string | null; active: boolean };
const EMPTY: Draft = { name: "", description: "", price: "", stock: "", image_url: null, active: true };

async function api(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) location.href = "/admin/login";
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "Erreur");
  return json;
}

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    try {
      setProducts((await api("/api/admin/products", "GET")).products);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  useEffect(() => {
    load();
  }, []);

  async function patch(id: string, data: Partial<Product>) {
    setProducts((ps) => ps?.map((p) => (p.id === id ? { ...p, ...data } : p)) ?? null);
    try {
      await api(`/api/admin/products/${id}`, "PATCH", data);
    } catch (e) {
      setError((e as Error).message);
      load();
    }
  }

  async function remove(p: Product) {
    if (!confirm(`Supprimer « ${p.name} » ?`)) return;
    await api(`/api/admin/products/${p.id}`, "DELETE");
    load();
  }

  async function onPhoto(file: File | undefined) {
    if (!file || !draft) return;
    setUploading(true);
    setError("");
    try {
      const blob = await compressImage(file, 1000, 0.8);
      const fd = new FormData();
      fd.append("file", blob, "photo.jpg");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setDraft((d) => (d ? { ...d, image_url: json.url } : d));
    } catch (e) {
      setError((e as Error).message);
    }
    setUploading(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    setError("");
    const body = { ...draft, price: Number(draft.price), stock: Number(draft.stock || 0) };
    try {
      if (draft.id) await api(`/api/admin/products/${draft.id}`, "PATCH", body);
      else await api("/api/admin/products", "POST", body);
      setDraft(null);
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
    setSaving(false);
  }

  if (!products) return <p className="muted">Chargement…</p>;

  const available = products.filter((p) => p.active && p.stock > 0).length;

  return (
    <>
      {error && <div className="notice err" style={{ marginBottom: 12 }}>{error}</div>}

      {draft ? (
        <form className="panel" onSubmit={save}>
          <h2>{draft.id ? "Modifier le produit" : "Nouveau produit"}</h2>
          <div className="row" style={{ alignItems: "flex-start", marginBottom: 12 }}>
            <div className="thumb" style={{ width: 96, height: 96 }}>
              <ProductImage src={draft.image_url} name={draft.name || "?"} />
            </div>
            <div className="grow">
              <label htmlFor="photo">Photo</label>
              <input id="photo" type="file" accept="image/*" onChange={(e) => onPhoto(e.target.files?.[0])} />
              {uploading && <div className="small muted">Envoi de la photo…</div>}
            </div>
          </div>
          <div className="field">
            <label htmlFor="pname">Nom</label>
            <input id="pname" required value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Ex. : Puff Mangue Glacée" />
          </div>
          <div className="field">
            <label htmlFor="pdesc">Goût / description</label>
            <input id="pdesc" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} placeholder="Ex. : Mangue fraîche, 8000 taffes" />
          </div>
          <div className="row">
            <div className="field grow">
              <label htmlFor="pprice">Prix (FCFA)</label>
              <input id="pprice" required type="number" inputMode="numeric" min={0} value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
            </div>
            <div className="field grow">
              <label htmlFor="pstock">Stock</label>
              <input id="pstock" type="number" inputMode="numeric" min={0} value={draft.stock} onChange={(e) => setDraft({ ...draft, stock: e.target.value })} />
            </div>
          </div>
          <label className="switch" style={{ marginBottom: 12 }}>
            <input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} />
            Disponible aujourd&apos;hui (visible sur le site)
          </label>
          <div className="row">
            <button className="btn grow" disabled={saving || uploading}>{saving ? "Enregistrement…" : "Enregistrer"}</button>
            <button type="button" className="btn ghost" onClick={() => setDraft(null)}>Annuler</button>
          </div>
        </form>
      ) : (
        <button className="btn block" style={{ marginBottom: 14 }} onClick={() => setDraft({ ...EMPTY })}>+ Ajouter un produit</button>
      )}

      <p className="small muted">{products.length} produit{products.length > 1 ? "s" : ""} · {available} disponible{available > 1 ? "s" : ""} sur le site</p>

      {products.map((p) => (
        <div key={p.id} className="panel" style={{ opacity: p.active ? 1 : 0.55 }}>
          <div className="prod-row">
            <div className="thumb"><ProductImage src={p.image_url} name={p.name} /></div>
            <div className="grow">
              <div style={{ fontWeight: 800 }}>{p.name}</div>
              <div className="small muted">{p.description}</div>
              <div className="row wrap" style={{ marginTop: 8 }}>
                <span className="small">Prix</span>
                <input
                  className="inline-input"
                  type="number"
                  inputMode="numeric"
                  defaultValue={p.price}
                  key={p.id + p.price}
                  onBlur={(e) => Number(e.target.value) !== p.price && patch(p.id, { price: Number(e.target.value) })}
                />
                <span className="small muted">{fcfa(p.price)}</span>
              </div>
              <div className="row wrap" style={{ marginTop: 8 }}>
                <span className="small">Stock</span>
                <div className="qty">
                  <button onClick={() => patch(p.id, { stock: Math.max(0, p.stock - 1) })}>−</button>
                  <span>{p.stock}</span>
                  <button onClick={() => patch(p.id, { stock: p.stock + 1 })}>+</button>
                </div>
                {p.stock === 0 && <span className="status cancelled">Épuisé</span>}
              </div>
              <div className="row wrap" style={{ marginTop: 10 }}>
                <label className="switch" style={{ margin: 0 }}>
                  <input type="checkbox" checked={p.active} onChange={(e) => patch(p.id, { active: e.target.checked })} />
                  {p.active ? "Disponible" : "Indisponible"}
                </label>
              </div>
              <div className="row wrap" style={{ marginTop: 10 }}>
                <button
                  className="btn ghost small"
                  onClick={() => {
                    setDraft({ id: p.id, name: p.name, description: p.description, price: String(p.price), stock: String(p.stock), image_url: p.image_url, active: p.active });
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                >
                  Modifier
                </button>
                <button className="btn red small" onClick={() => remove(p)}>Supprimer</button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
