import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { guard, fail } from "@/lib/admin-api";
import { DEFAULT_SETTINGS, type Settings, type Zone } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await guard();
  if (denied) return denied;
  try {
    const [settings, zones] = await Promise.all([db.getSettings(), db.listZones()]);
    return NextResponse.json({ settings, zones });
  } catch (e) {
    return fail(e);
  }
}

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function PUT(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  try {
    const b = (await req.json()) as { settings: Settings; zones: Zone[] };
    const s = { ...DEFAULT_SETTINGS, ...b.settings };
    if (!HHMM.test(s.cutoff_1) || !HHMM.test(s.cutoff_2) || s.cutoff_1 >= s.cutoff_2) {
      return NextResponse.json({ error: "Heures limites invalides (la 1re doit être avant la 2e, format HH:MM)." }, { status: 400 });
    }
    const settings: Settings = {
      welcome_message: String(s.welcome_message).slice(0, 500),
      deposit_amount: Math.max(0, Math.round(Number(s.deposit_amount) || 0)),
      whatsapp_number: String(s.whatsapp_number).replace(/\D/g, ""),
      wave_number: String(s.wave_number).slice(0, 30),
      orange_number: String(s.orange_number).slice(0, 30),
      mtn_number: String(s.mtn_number).slice(0, 30),
      moov_number: String(s.moov_number).slice(0, 30),
      cutoff_1: s.cutoff_1,
      cutoff_2: s.cutoff_2,
      shop_open: Boolean(s.shop_open),
    };
    const zones = (b.zones || [])
      .filter((z) => String(z.name || "").trim())
      .map((z, i) => ({ id: z.id, name: String(z.name).trim().slice(0, 60), fee: Math.max(0, Math.round(Number(z.fee) || 0)), sort: i + 1 }));
    await db.saveSettings(settings);
    await db.saveZones(zones);
    return NextResponse.json({ settings, zones: await db.listZones() });
  } catch (e) {
    return fail(e);
  }
}
