import AdminShell from "@/components/admin/AdminShell";
import AdminSettings from "@/components/admin/AdminSettings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Paramètres – Admin VAP2BABI" };

export default function Parametres() {
  return (
    <AdminShell active="/admin/parametres">
      <AdminSettings />
    </AdminShell>
  );
}
