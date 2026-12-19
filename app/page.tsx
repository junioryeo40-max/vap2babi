import Link from "next/link";
import Header from "@/components/Header";
import AgeGate from "@/components/AgeGate";
import Catalog from "@/components/Catalog";
import HeroArt from "@/components/HeroArt";
import { Arrow, Bag, Check, Phone, Pin, Truck, Wallet } from "@/components/Icons";
import { db } from "@/lib/db";
import { fcfa, waLink } from "@/lib/format";

export const dynamic = "force-dynamic";

const num = (n: number) => fcfa(n).replace(" FCFA", "");

export default async function Home() {
  const [settings, products, zones] = await Promise.all([db.getSettings(), db.listProducts(), db.listZones()]);
  const visible = products
    .filter((p) => p.active)
    .sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0));
  const inStock = visible.filter((p) => p.stock > 0).length;
  const minFee = zones.length ? Math.min(...zones.map((z) => z.fee)) : 0;
  const popular = zones.find((z) => /cocody/i.test(z.name)) ?? zones[Math.floor(zones.length / 2)] ?? null;

  const steps = [
    { icon: <Bag />, title: "Choisis tes puffs", text: "Ajoute au panier les goûts disponibles aujourd'hui." },
    { icon: <Phone />, title: "Passe ta commande", text: "Indique ta zone, ton quartier et un point de repère." },
    { icon: <Wallet />, title: `Dépôt de ${fcfa(settings.deposit_amount)}`, text: "Par Wave, Orange, MTN ou Moov. Déduit de ton total." },
    { icon: <Truck />, title: "Livraison 13h ou 18h", text: "Le créneau est calculé selon l'heure de ta commande." },
  ];

  return (
    <>
      <AgeGate />
      <Header />
      <main>
        {/* ---------- Hero ---------- */}
        <section className="container hero">
          <div className="hero-text">
            <span className="chip"><span className="dot" /> Livraison à Abidjan</span>
            <h1>
              Tes puffs livrées <span className="accent">aujourd&apos;hui.</span>
            </h1>
            <p className="lead">{settings.welcome_message}</p>
            <div className="row wrap" style={{ gap: 14 }}>
              <Link href="#puffs" className="btn pill">Voir les puffs <Arrow /></Link>
              <Link href="#etapes" className="link-play">
                <span className="play"><Arrow size={14} /></span> Comment commander
              </Link>
            </div>
            {!settings.shop_open && (
              <div className="notice warn" style={{ marginTop: 18 }}>
                La boutique est fermée aujourd&apos;hui. Tu peux regarder les produits, les commandes reprennent bientôt.
              </div>
            )}
          </div>
          <HeroArt />
        </section>

        {/* ---------- Bande des zones ---------- */}
        <section className="container">
          <div className="zone-strip">
            {zones.map((z) => (
              <span key={z.id}><Pin size={15} /> {z.name}</span>
            ))}
          </div>
        </section>

        {/* ---------- Produits ---------- */}
        <section id="puffs" className="container section">
          <div className="section-head">
            <div>
              <span className="eyebrow">Nos puffs</span>
              <h2 className="title">Les puffs <span className="accent">du jour.</span></h2>
            </div>
            <span className="muted small">{inStock} goût{inStock > 1 ? "s" : ""} disponible{inStock > 1 ? "s" : ""} · <span className="tag18">18+</span></span>
          </div>
          <Catalog products={visible} shopOpen={settings.shop_open} />
        </section>

        {/* ---------- Étapes ---------- */}
        <section id="etapes" className="container section split">
          <div>
            <span className="eyebrow">Comment ça marche</span>
            <h2 className="title">Commander en <span className="accent">4 étapes.</span></h2>
            <p className="lead">Tout se fait depuis ton téléphone, en moins de deux minutes.</p>
            <Link href="#puffs" className="btn pill">Commencer <Arrow /></Link>
          </div>
          <div className="feature-grid">
            {steps.map((s, i) => (
              <div key={i} className="feature">
                <span className="feature-icon">{s.icon}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Chiffres ---------- */}
        <section className="container">
          <div className="stats">
            <div><strong>13h<span>·</span>18h</strong><span>Deux livraisons par jour</span></div>
            <div><strong>{zones.length}<span>+</span></strong><span>Zones livrées</span></div>
            <div><strong>{num(settings.deposit_amount)}<span>F</span></strong><span>Dépôt pour valider</span></div>
            <div><strong>{num(minFee)}<span>F</span></strong><span>Livraison dès</span></div>
          </div>
        </section>

        {/* ---------- Zones et frais ---------- */}
        <section id="livraison" className="container section split">
          <div>
            <span className="eyebrow">Livraison</span>
            <h2 className="title">Des frais simples et <span className="accent">transparents.</span></h2>
            <p className="lead">Les frais dépendent de ta zone. Le dépôt de {fcfa(settings.deposit_amount)} est déduit du total, tu paies le reste à la livraison.</p>
            <a className="btn pill" href={waLink(settings.whatsapp_number, "Bonjour VAP2BABI, est-ce que vous livrez dans ma zone ?")} target="_blank" rel="noreferrer">
              Ma zone n&apos;est pas listée <Arrow />
            </a>
          </div>
          <div className="price-grid">
            {zones.map((z) => (
              <div key={z.id} className={`price-card ${popular?.id === z.id ? "featured" : ""}`}>
                {popular?.id === z.id && <span className="ribbon">Populaire</span>}
                <h3>{z.name}</h3>
                <div className="amount">{num(z.fee)}<span> FCFA</span></div>
                <ul>
                  <li><Check size={14} /> Livraison 13h ou 18h</li>
                  <li><Check size={14} /> Paiement à la livraison</li>
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="container row between wrap">
          <span className="muted">VAP2BABI · Abidjan</span>
          <span className="muted">Vente interdite aux mineurs</span>
        </div>
      </footer>
    </>
  );
}
