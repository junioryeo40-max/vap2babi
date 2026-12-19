// Calcul du créneau de livraison, fuseau Africa/Abidjan (GMT).
const TZ = "Africa/Abidjan";

function partsInAbidjan(d: Date) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const p = Object.fromEntries(f.formatToParts(d).map((x) => [x.type, x.value]));
  return {
    date: `${p.year}-${p.month}-${p.day}`,
    minutes: Number(p.hour) * 60 + Number(p.minute),
  };
}

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function addDays(date: string, n: number): string {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function todayAbidjan(now = new Date()): string {
  return partsInAbidjan(now).date;
}

export function computeSlot(cutoff1: string, cutoff2: string, now = new Date()) {
  const { date, minutes } = partsInAbidjan(now);
  if (minutes < toMinutes(cutoff1)) return { date, slot: "13:00" };
  if (minutes < toMinutes(cutoff2)) return { date, slot: "18:00" };
  return { date: addDays(date, 1), slot: "13:00" };
}

export function slotLabel(date: string, slot: string, now = new Date()): string {
  const today = todayAbidjan(now);
  const hour = slot.replace(":", "h");
  if (date === today) return `aujourd'hui à ${hour}`;
  if (date === addDays(today, 1)) return `demain à ${hour}`;
  const d = new Date(date + "T12:00:00Z");
  const txt = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(d);
  return `le ${txt} à ${hour}`;
}
