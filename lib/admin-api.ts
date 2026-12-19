import { NextResponse } from "next/server";
import { isAdmin } from "./auth";

/** Renvoie une réponse 401 si la personne n'est pas connectée à l'admin. */
export async function guard(): Promise<NextResponse | null> {
  if (await isAdmin()) return null;
  return NextResponse.json({ error: "Non connecté" }, { status: 401 });
}

export function fail(e: unknown) {
  console.error(e);
  return NextResponse.json({ error: e instanceof Error ? e.message : "Erreur" }, { status: 500 });
}
