import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { guard, fail } from "@/lib/admin-api";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  try {
    return NextResponse.json({ products: await db.listProducts() });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const b = await req.json();
    const name = String(b.name || "").trim();
    const price = Math.round(Number(b.price));
    if (!name || !(price >= 0)) return NextResponse.json({ error: "Nom et prix obligatoires." }, { status: 400 });
    const product = await db.createProduct({
      name: name.slice(0, 100),
      description: String(b.description || "").trim().slice(0, 300),
      price,
      stock: Math.max(0, Math.floor(Number(b.stock) || 0)),
      active: b.active !== false,
      image_url: b.image_url || null,
    });
    return NextResponse.json({ product });
  } catch (e) {
    return fail(e);
  }
}
