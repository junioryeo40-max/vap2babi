"use client";
import Logo from "@/components/Logo";
import { useState } from "react";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      location.href = "/admin";
    } else {
      setError((await res.json()).error || "Erreur");
      setLoading(false);
    }
  }

  return (
    <main className="container" style={{ maxWidth: 380, paddingTop: 80 }}>
      <form className="panel stack" onSubmit={submit}>
        <div className="center"><Logo size={30} tagline /></div>
        <p className="center muted" style={{ margin: 0 }}>Espace administrateur</p>
        <div>
          <label htmlFor="pw">Mot de passe</label>
          <input id="pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {error && <div className="notice err">{error}</div>}
        <button className="btn block" disabled={loading}>{loading ? "Connexion…" : "Se connecter"}</button>
      </form>
    </main>
  );
}
