import { notFound } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { db } from "@/lib/db";
import { fcfa, orderCode, waLink } from "@/lib/format";
import { slotLabel } from "@/lib/slots";
import { STATUS_LABELS } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Ma commande – VAP2BABI" };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [order, settings] = await Promise.all([db.getOrder(id), db.getSettings()]);
  if (!order) notFound();

  const code = orderCode(order.number);
  const when = slotLabel(order.delivery_date, order.delivery_slot);
  const message =
    `Bonjour VAP2BABI, je viens de passer la commande ${code} (${fcfa(order.total)}).\n` +
    `J'ai fait le dépôt de ${fcfa(order.deposit)} avec le numéro ${order.payment_phone}.`;

  return (
    <>
      <Header />
      <main className="container" style={{ maxWidth: 640, padding: "16px 14px 40px" }}>
        <div className="panel center stack">
          <h2 style={{ margin: 0 }}>Commande reçue !</h2>
          <div>Numéro de commande : <b style={{ color: "var(--pink)" }}>{code}</b></div>
          <div><span className={`status ${order.status}`}>{STATUS_LABELS[order.status]}</span></div>
        </div>

        {order.status !== "cancelled" && (
          <div className="slot-box" style={{ marginBottom: 14 }}>
            <span className="muted small">Ta commande sera livrée</span>
            <strong>{when}</strong>
            <span className="small muted">{order.zone_name} · {order.quartier}</span>
          </div>
        )}

        {order.status === "pending" && (
          <div className="panel">
            <h2>Dépôt de {fcfa(order.deposit)}</h2>
            <p className="small muted" style={{ marginTop: 0 }}>
              Ta commande sera validée dès que nous aurons vérifié ton dépôt. Si ce n&apos;est pas encore fait, envoie {fcfa(order.deposit)} sur :
            </p>
            <div className="pay-grid">
              {settings.wave_number && <div className="pay"><b>Wave</b><span>{settings.wave_number}</span></div>}
              {settings.orange_number && <div className="pay"><b>Orange Money</b><span>{settings.orange_number}</span></div>}
              {settings.mtn_number && <div className="pay"><b>MTN Money</b><span>{settings.mtn_number}</span></div>}
              {settings.moov_number && <div className="pay"><b>Moov Money</b><span>{settings.moov_number}</span></div>}
            </div>
          </div>
        )}

        <div className="panel">
          <h2>Récapitulatif</h2>
          {order.items.map((i) => (
            <div className="line" key={i.product_id}>
              <span>{i.qty} × {i.name}</span>
              <span>{fcfa(i.price * i.qty)}</span>
            </div>
          ))}
          <div className="line total"><span>Sous-total</span><span>{fcfa(order.subtotal)}</span></div>
          <div className="line"><span>Livraison ({order.zone_name})</span><span>{fcfa(order.delivery_fee)}</span></div>
          <div className="line total"><span>Total</span><span>{fcfa(order.total)}</span></div>
          <div className="line"><span>Dépôt</span><span>− {fcfa(order.deposit)}</span></div>
          <div className="line big"><span>Reste à payer à la livraison</span><span>{fcfa(order.balance)}</span></div>
        </div>

        <a className="btn wa block" href={waLink(settings.whatsapp_number, message)} target="_blank" rel="noreferrer">
          Me contacter sur WhatsApp
        </a>
        <p className="small muted center">Garde cette page : elle affiche l&apos;état de ta commande.</p>
        <div className="center"><Link href="/">Retour à la boutique</Link></div>
      </main>
    </>
  );
}
