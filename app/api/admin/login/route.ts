import { NextResponse } from "next/server";
import { checkPassword, createSession } from "@/lib/auth";

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({ password: "" }));
  // Petite pause pour ralentir les tentatives au hasard
  await new Promise((r) => setTimeout(r, 600));
  try {
    if (!checkPassword(String(password || ""))) {
      return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
    }
    await createSession();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Erreur" }, { status: 500 });
  }
}
