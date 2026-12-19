export function fcfa(n: number): string {
  return new Intl.NumberFormat("fr-FR").format(Math.round(n)).replace(/ | /g, " ") + " FCFA";
}

export function orderCode(n: number): string {
  return "VAP-" + String(n).padStart(4, "0");
}

export function waLink(number: string, text: string): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Numéro ivoirien du client -> format international pour wa.me */
export function clientWaNumber(phone: string): string {
  let d = phone.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 10) d = "225" + d;
  return d;
}
