"use client";
import { useState } from "react";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { fcfa } from "@/lib/format";
import { addToCart, useCart } from "@/lib/cart";
import ProductImage from "./ProductImage";

export default function Catalog({ products, shopOpen }: { products: Product[]; shopOpen: boolean }) {
  const [cart] = useCart();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [toast, setToast] = useState("");
  const count = Object.values(cart).reduce((a, b) => a + b, 0);

  function add(p: Product) {
    const inCart = cart[p.id] || 0;
    const q = Math.min(qty[p.id] || 1, p.stock - inCart);
    if (q <= 0) {
      setToast("Stock maximum déjà dans ton panier");
    } else {
      addToCart(p.id, q);
      setToast(`${q} × ${p.name} ajouté au panier`);
      setQty({ ...qty, [p.id]: 1 });
    }
    setTimeout(() => setToast(""), 2200);
  }

  if (products.length === 0) {
    return <p className="notice center" style={{ margin: "20px 0" }}>Aucun produit disponible pour le moment. Reviens plus tard.</p>;
  }

  return (
    <>
      <div className="grid">
        {products.map((p) => {
          const soldOut = p.stock <= 0;
          const q = qty[p.id] || 1;
          const left = p.stock - (cart[p.id] || 0);
          return (
            <div key={p.id} className={`card ${soldOut ? "soldout" : ""}`}>
              <div className="img">
                <ProductImage src={p.image_url} name={p.name} />
                {soldOut && <span className="soldout-tag">Épuisé</span>}
              </div>
              <div className="body">
                <h3>{p.name}</h3>
                <div className="desc">{p.description}</div>
                <div className="price">{fcfa(p.price)}</div>
                {!soldOut && p.stock <= 3 && <div className="stock-tag">Plus que {p.stock} en stock</div>}
                {!soldOut && shopOpen && (
                  <>
                    <div className="qty" style={{ alignSelf: "flex-start" }}>
                      <button aria-label="Moins" onClick={() => setQty({ ...qty, [p.id]: Math.max(1, q - 1) })}>−</button>
                      <span>{q}</span>
                      <button aria-label="Plus" onClick={() => setQty({ ...qty, [p.id]: Math.min(Math.max(1, left), q + 1) })}>+</button>
                    </div>
                    <button className="btn small block" onClick={() => add(p)} disabled={left <= 0}>
                      {left <= 0 ? "Déjà au panier" : "Ajouter au panier"}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {count > 0 && shopOpen && (
        <div className="sticky-bottom">
          <Link href="/panier" className="btn block">Voir mon panier ({count})</Link>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
