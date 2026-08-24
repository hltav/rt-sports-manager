import { AdminShell } from "../../components/shell/AdminShell";
import { QueuesPage } from "../../components/queues/QueuesPage";

export default function QueuesRoute() {
  return (
    <AdminShell>
      <QueuesPage />
    </AdminShell>
  );
}
