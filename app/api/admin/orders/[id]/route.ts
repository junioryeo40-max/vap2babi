import { NextResponse } from "next/server";
import { guard } from "@/lib/admin-api";
import { applyOrderAction, type OrderAction } from "@/lib/orders";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await guard();
  if (denied) return denied;
  const { id } = await params;
  const { action } = (await req.json()) as { action: OrderAction };
  try {
    const order = await applyOrderAction(id, action);
    return NextResponse.json({ order });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Erreur" }, { status: 400 });
  }
}
