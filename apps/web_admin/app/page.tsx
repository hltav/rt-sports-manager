import { AdminDashboard } from "../components/dashboard/AdminDashboard";
import { AdminShell } from "../components/shell/AdminShell";

export default function AdminHomePage() {
  return (
    <AdminShell>
      <AdminDashboard />
    </AdminShell>
  );
}
