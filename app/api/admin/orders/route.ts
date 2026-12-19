import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { guard, fail } from "@/lib/admin-api";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const status = new URL(req.url).searchParams.get("status") as OrderStatus | null;
    const orders = await db.listOrders(status || undefined);
    const withProof = await Promise.all(
      orders.map(async (o) => ({ ...o, proof_url: o.proof_path ? await db.proofUrl(o.proof_path) : null })),
    );
    return NextResponse.json({ orders: withProof });
  } catch (e) {
    return fail(e);
  }
}
