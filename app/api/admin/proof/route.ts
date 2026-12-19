// Affiche une preuve de paiement stockée en local (mode test sans Supabase).
import { promises as fs } from "fs";
import path from "path";
import { guard } from "@/lib/admin-api";
import { UPLOAD_DIR } from "@/lib/db/local";

export async function GET(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const p = new URL(req.url).searchParams.get("path") || "";
  const name = path.basename(p);
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, "proofs", name));
    return new Response(new Uint8Array(data), { headers: { "Content-Type": name.endsWith(".png") ? "image/png" : "image/jpeg" } });
  } catch {
    return new Response("Introuvable", { status: 404 });
  }
}
