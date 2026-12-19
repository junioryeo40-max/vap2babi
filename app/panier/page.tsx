import Header from "@/components/Header";
import Checkout from "@/components/Checkout";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Mon panier – VAP2BABI" };

export default async function PanierPage() {
  const [settings, products, zones] = await Promise.all([db.getSettings(), db.listProducts(), db.listZones()]);
  return (
    <>
      <Header />
      <main className="container" style={{ maxWidth: 640 }}>
        <Checkout products={products.filter((p) => p.active)} zones={zones} settings={settings} />
      </main>
    </>
  );
}
