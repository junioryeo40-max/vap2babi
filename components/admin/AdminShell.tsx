import Logo from "../Logo";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { usingSupabase } from "@/lib/db";
import LogoutButton from "./LogoutButton";

const LINKS = [
  { href: "/admin", label: "Commandes" },
  { href: "/admin/livraisons", label: "Livraisons du jour" },
  { href: "/admin/produits", label: "Produits & stock" },
  { href: "/admin/parametres", label: "Paramètres" },
];

export default async function AdminShell({ active, children }: { active: string; children: React.ReactNode }) {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <>
      <header className="header">
        <div className="container">
          <Link href="/admin" className="logo"><Logo size={20} /> <span className="small muted" style={{ fontWeight: 400, letterSpacing: 0 }}>admin</span></Link>
          <div className="row">
            <Link href="/" className="btn ghost small" target="_blank">Voir le site</Link>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="container" style={{ paddingBottom: 40 }}>
        <nav className="admin-nav">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={active === l.href ? "active" : ""}>{l.label}</Link>
          ))}
        </nav>
        {!usingSupabase && process.env.NODE_ENV === "production" && (
          <div className="notice err" style={{ marginBottom: 12 }}>
            Supabase n&apos;est pas configuré : les données ne seront pas conservées en ligne. Voir le guide d&apos;installation.
          </div>
        )}
        {children}
      </main>
    </>
  );
}
