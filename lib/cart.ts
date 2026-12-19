"use client";
import { useEffect, useState } from "react";

export type Cart = Record<string, number>;
const KEY = "vap_cart";
const EVT = "vap-cart-change";

export function readCart(): Cart {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") as Cart;
  } catch {
    return {};
  }
}

export function writeCart(cart: Cart) {
  const clean: Cart = {};
  for (const [id, q] of Object.entries(cart)) if (q > 0) clean[id] = Math.floor(q);
  localStorage.setItem(KEY, JSON.stringify(clean));
  window.dispatchEvent(new Event(EVT));
}

export function addToCart(id: string, qty: number) {
  const c = readCart();
  c[id] = (c[id] || 0) + qty;
  writeCart(c);
}

export function useCart(): [Cart, (c: Cart) => void, boolean] {
  const [cart, setCart] = useState<Cart>({});
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => setCart(readCart());
    sync();
    setReady(true);
    window.addEventListener(EVT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return [cart, writeCart, ready];
}
