import type { Product, Zone } from "../types";

export const SEED_ZONES: Omit<Zone, "id">[] = [
  { name: "Bingerville", fee: 1000, sort: 1 },
  { name: "Abatta", fee: 1500, sort: 2 },
  { name: "Cocody", fee: 2000, sort: 3 },
  { name: "Angré", fee: 2000, sort: 4 },
  { name: "Yopougon", fee: 3000, sort: 5 },
];

export const SEED_PRODUCTS: Omit<Product, "id" | "created_at">[] = [
  { name: "Puff Mangue Glacée", description: "Mangue bien mûre + fraîcheur. 8000 taffes.", price: 6000, stock: 12, active: true, image_url: null },
  { name: "Puff Fraise Kiwi", description: "Fraise sucrée et kiwi acidulé. 6000 taffes.", price: 5000, stock: 8, active: true, image_url: null },
  { name: "Puff Pastèque", description: "Pastèque fraîche, très douce. 6000 taffes.", price: 5000, stock: 5, active: true, image_url: null },
  { name: "Puff Menthe Ice", description: "Menthe forte et glacée. 10000 taffes.", price: 7500, stock: 10, active: true, image_url: null },
  { name: "Puff Raisin", description: "Raisin noir intense. 6000 taffes.", price: 5000, stock: 0, active: true, image_url: null },
  { name: "Puff Blue Razz", description: "Framboise bleue acidulée. 8000 taffes.", price: 6000, stock: 6, active: true, image_url: null },
];
