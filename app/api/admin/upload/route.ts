import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { guard, fail } from "@/lib/admin-api";

export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const fd = await req.formData();
    const file = fd.get("file");
    if (!file || typeof file === "string") return NextResponse.json({ error: "Aucune image." }, { status: 400 });
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "Image de moins de 5 Mo uniquement." }, { status: 400 });
    }
    const url = await db.uploadFile("products", Buffer.from(await file.arrayBuffer()), file.type);
    return NextResponse.json({ url });
  } catch (e) {
    return fail(e);
  }
}
