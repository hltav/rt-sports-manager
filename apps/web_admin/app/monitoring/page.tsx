import { AdminShell } from "../../components/shell/AdminShell";
import { MonitoringPage } from "../../components/monitoring/MonitoringPage";

export default function MonitoringRoute() {
  return (
    <AdminShell>
      <MonitoringPage />
    </AdminShell>
  );
}
