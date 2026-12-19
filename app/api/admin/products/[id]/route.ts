import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { guard, fail } from "@/lib/admin-api";
import type { Product } from "@/lib/types";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const { id } = await params;
    const b = await req.json();
    const patch: Partial<Product> = {};
    if (b.name !== undefined) patch.name = String(b.name).trim().slice(0, 100);
    if (b.description !== undefined) patch.description = String(b.description).trim().slice(0, 300);
    if (b.price !== undefined) patch.price = Math.max(0, Math.round(Number(b.price) || 0));
    if (b.stock !== undefined) patch.stock = Math.max(0, Math.floor(Number(b.stock) || 0));
    if (b.active !== undefined) patch.active = Boolean(b.active);
    if (b.image_url !== undefined) patch.image_url = b.image_url || null;
    const product = await db.updateProduct(id, patch);
    if (!product) return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
    return NextResponse.json({ product });
  } catch (e) {
    return fail(e);
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const { id } = await params;
    await db.deleteProduct(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e);
  }
}
