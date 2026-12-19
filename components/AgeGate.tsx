"use client";
import Logo from "./Logo";
import { useEffect, useState } from "react";

export default function AgeGate() {
  const [show, setShow] = useState(false);
  const [refused, setRefused] = useState(false);
  useEffect(() => {
    if (localStorage.getItem("vap_age_ok") !== "1") setShow(true);
  }, []);
  if (!show) return null;
  return (
    <div className="overlay" role="dialog" aria-modal="true">
      <div className="box stack">
        <div><Logo size={30} tagline /></div>
        {refused ? (
          <>
            <h2>Désolé</h2>
            <p className="muted">Ce site est réservé aux personnes majeures.</p>
          </>
        ) : (
          <>
            <span className="tag18">18+</span>
            <h2>As-tu 18 ans ou plus ?</h2>
            <p className="muted">Les produits de ce site contiennent de la nicotine et sont réservés aux adultes.</p>
            <button
              className="btn block"
              onClick={() => {
                localStorage.setItem("vap_age_ok", "1");
                setShow(false);
              }}
            >
              Oui, j&apos;ai 18 ans ou plus
            </button>
            <button className="btn ghost block" onClick={() => setRefused(true)}>
              Non
            </button>
          </>
        )}
      </div>
    </div>
  );
}
