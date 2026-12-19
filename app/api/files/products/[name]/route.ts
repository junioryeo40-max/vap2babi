// Photos des produits en mode test local (en ligne, elles sont servies par Supabase).
import { promises as fs } from "fs";
import path from "path";
import { UPLOAD_DIR } from "@/lib/db/local";

export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const safe = path.basename(name);
  try {
    const data = await fs.readFile(path.join(UPLOAD_DIR, "products", safe));
    const type = safe.endsWith(".png") ? "image/png" : safe.endsWith(".webp") ? "image/webp" : "image/jpeg";
    return new Response(new Uint8Array(data), { headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Introuvable", { status: 404 });
  }
}
