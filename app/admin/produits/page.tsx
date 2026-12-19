import AdminShell from "@/components/admin/AdminShell";
import AdminProducts from "@/components/admin/AdminProducts";

export const dynamic = "force-dynamic";
export const metadata = { title: "Produits – Admin VAP2BABI" };

export default function Produits() {
  return (
    <AdminShell active="/admin/produits">
      <AdminProducts />
    </AdminShell>
  );
}
