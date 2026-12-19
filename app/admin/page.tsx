import AdminShell from "@/components/admin/AdminShell";
import AdminOrders from "@/components/admin/AdminOrders";

export const dynamic = "force-dynamic";
export const metadata = { title: "Commandes – Admin VAP2BABI" };

export default function AdminHome() {
  return (
    <AdminShell active="/admin">
      <AdminOrders />
    </AdminShell>
  );
}
