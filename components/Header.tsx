"use client";
import Logo from "./Logo";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { Arrow } from "./Icons";

export default function Header() {
  const [cart] = useCart();
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  return (
    <header className="header">
      <div className="container">
        <Link href="/" className="logo" aria-label="VAP2BABI, accueil"><Logo /></Link>
        <nav className="nav">
          <Link href="/#puffs">Nos puffs</Link>
          <Link href="/#etapes">Comment commander</Link>
          <Link href="/#livraison">Livraison</Link>
        </nav>
        <Link href="/panier" className="btn pill small" aria-label="Panier">
          Panier{count > 0 && <span className="badge">{count}</span>}
          <Arrow size={14} />
        </Link>
      </div>
    </header>
  );
}
