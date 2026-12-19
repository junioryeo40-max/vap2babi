// Stockage local (fichiers dans ./data) : pour tester sur l'ordinateur sans Supabase.
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type { Store, FileKind } from "./store";
import { DEFAULT_SETTINGS, type NewOrder, type Order, type Product, type Settings, type Zone } from "../types";
import { SEED_PRODUCTS, SEED_ZONES } from "./seed";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

type DB = { settings: Settings; zones: Zone[]; products: Product[]; orders: Order[]; seq: number };

// Les données sont gardées en mémoire (une seule copie par serveur) et
// recopiées dans data/db.json après chaque modification.
const g = globalThis as unknown as { __vapDb?: Promise<DB>; __vapQueue?: Promise<unknown> };

async function load(): Promise<DB> {
  try {
    const db = JSON.parse(await fs.readFile(DB_FILE, "utf8")) as DB;
    db.settings = { ...DEFAULT_SETTINGS, ...db.settings };
    return db;
  } catch {
    const now = new Date().toISOString();
    const db: DB = {
      settings: { ...DEFAULT_SETTINGS },
      zones: SEED_ZONES.map((z) => ({ ...z, id: randomUUID() })),
      products: SEED_PRODUCTS.map((p) => ({ ...p, id: randomUUID(), created_at: now })),
      orders: [],
      seq: 0,
    };
    await write(db);
    return db;
  }
}

function read(): Promise<DB> {
  if (!g.__vapDb) g.__vapDb = load();
  return g.__vapDb;
}

/** Copie des données : les modifier ne change pas la base. */
async function snapshot(): Promise<DB> {
  return structuredClone(await read());
}

async function write(db: DB) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2));
}

/** Exécute les modifications l'une après l'autre pour éviter les conflits. */
function mutate<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const run = (g.__vapQueue ?? Promise.resolve()).then(async () => {
    const db = await read();
    const res = await fn(db);
    await write(db);
    return res;
  });
  g.__vapQueue = run.catch(() => undefined);
  return run;
}

export const localStore: Store = {
  async getSettings() {
    return (await snapshot()).settings;
  },
  async saveSettings(s) {
    await mutate((db) => {
      db.settings = s;
    });
  },
  async listZones() {
    return (await snapshot()).zones.sort((a, b) => a.sort - b.sort);
  },
  async saveZones(zones) {
    await mutate((db) => {
      db.zones = zones.map((z) => ({ ...z, id: z.id || randomUUID() }));
    });
  },
  async listProducts() {
    return (await snapshot()).products.sort((a, b) => b.created_at.localeCompare(a.created_at));
  },
  async getProduct(id) {
    return (await snapshot()).products.find((p) => p.id === id) ?? null;
  },
  async createProduct(p) {
    return mutate((db) => {
      const prod: Product = { ...p, id: randomUUID(), created_at: new Date().toISOString() };
      db.products.push(prod);
      return structuredClone(prod);
    });
  },
  async updateProduct(id, patch) {
    return mutate((db) => {
      const p = db.products.find((x) => x.id === id);
      if (!p) return null;
      Object.assign(p, patch, { id: p.id, created_at: p.created_at });
      return structuredClone(p);
    });
  },
  async deleteProduct(id) {
    await mutate((db) => {
      db.products = db.products.filter((p) => p.id !== id);
    });
  },
  async createOrder(o: NewOrder) {
    return mutate((db) => {
      db.seq += 1;
      const order: Order = { ...o, id: randomUUID(), number: db.seq, created_at: new Date().toISOString() };
      db.orders.push(order);
      return structuredClone(order);
    });
  },
  async getOrder(id) {
    return (await snapshot()).orders.find((o) => o.id === id) ?? null;
  },
  async listOrders(status) {
    const orders = (await snapshot()).orders.filter((o) => !status || o.status === status);
    return orders.sort((a, b) => b.number - a.number).slice(0, 500);
  },
  async updateOrder(id, patch) {
    return mutate((db) => {
      const o = db.orders.find((x) => x.id === id);
      if (!o) return null;
      Object.assign(o, patch, { id: o.id, number: o.number });
      return structuredClone(o);
    });
  },
  async uploadFile(kind: FileKind, data, contentType) {
    const ext = contentType.includes("png") ? "png" : contentType.includes("webp") ? "webp" : "jpg";
    const name = `${randomUUID()}.${ext}`;
    const dir = path.join(UPLOAD_DIR, kind);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, name), data);
    return kind === "products" ? `/api/files/products/${name}` : `proofs/${name}`;
  },
  async proofUrl(p) {
    return `/api/admin/proof?path=${encodeURIComponent(p)}`;
  },
};
