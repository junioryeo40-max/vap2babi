// Stockage en ligne avec Supabase (utilisé dès que SUPABASE_URL est renseigné).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";
import type { Store } from "./store";
import { DEFAULT_SETTINGS, type Order, type Product, type Settings, type Zone } from "../types";

let client: SupabaseClient | null = null;
function sb(): SupabaseClient {
  if (!client) {
    client = createClient(process.env.SUPABASE_URL!.trim(), process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(), {
      auth: { persistSession: false },
    });
  }
  return client;
}

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export const supabaseStore: Store = {
  async getSettings() {
    const { data } = await sb().from("settings").select("data").eq("id", 1).maybeSingle();
    return { ...DEFAULT_SETTINGS, ...((data?.data as Partial<Settings>) ?? {}) };
  },
  async saveSettings(s) {
    check(await sb().from("settings").upsert({ id: 1, data: s }));
  },
  async listZones() {
    return check(await sb().from("zones").select("*").order("sort")) as Zone[];
  },
  async saveZones(zones) {
    const rows = zones.map((z) => ({ ...z, id: z.id || randomUUID() }));
    const ids = rows.map((r) => r.id);
    const existing = check(await sb().from("zones").select("id")) as { id: string }[];
    const toDelete = existing.map((e) => e.id).filter((id) => !ids.includes(id));
    if (toDelete.length) check(await sb().from("zones").delete().in("id", toDelete));
    if (rows.length) check(await sb().from("zones").upsert(rows));
  },
  async listProducts() {
    return check(await sb().from("products").select("*").order("created_at", { ascending: false })) as Product[];
  },
  async getProduct(id) {
    return (check(await sb().from("products").select("*").eq("id", id).maybeSingle()) as Product) ?? null;
  },
  async createProduct(p) {
    return check(await sb().from("products").insert(p).select().single()) as Product;
  },
  async updateProduct(id, patch) {
    const { id: _i, created_at: _c, ...rest } = patch;
    return check(await sb().from("products").update(rest).eq("id", id).select().maybeSingle()) as Product | null;
  },
  async deleteProduct(id) {
    check(await sb().from("products").delete().eq("id", id));
  },
  async createOrder(o) {
    return check(await sb().from("orders").insert(o).select().single()) as Order;
  },
  async getOrder(id) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    return (check(await sb().from("orders").select("*").eq("id", id).maybeSingle()) as Order) ?? null;
  },
  async listOrders(status) {
    let q = sb().from("orders").select("*").order("number", { ascending: false }).limit(500);
    if (status) q = q.eq("status", status);
    return check(await q) as Order[];
  },
  async updateOrder(id, patch) {
    const { id: _i, number: _n, created_at: _c, ...rest } = patch;
    return check(await sb().from("orders").update(rest).eq("id", id).select().maybeSingle()) as Order | null;
  },
  async uploadFile(kind, data, contentType) {
    const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
    const name = `${randomUUID()}.${ext}`;
    check(await sb().storage.from(kind).upload(name, data, { contentType, upsert: false }));
    if (kind === "products") return sb().storage.from("products").getPublicUrl(name).data.publicUrl;
    return `proofs/${name}`;
  },
  async proofUrl(p) {
    const name = p.replace(/^proofs\//, "");
    const { data } = await sb().storage.from("proofs").createSignedUrl(name, 60 * 60);
    return data?.signedUrl ?? null;
  },
};
