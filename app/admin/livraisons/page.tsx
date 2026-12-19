import AdminShell from "@/components/admin/AdminShell";
import AdminOrders from "@/components/admin/AdminOrders";

export const dynamic = "force-dynamic";
export const metadata = { title: "Livraisons du jour – Admin VAP2BABI" };

export default function Livraisons() {
  return (
    <AdminShell active="/admin/livraisons">
      <AdminOrders mode="deliveries" />
    </AdminShell>
  );
}
