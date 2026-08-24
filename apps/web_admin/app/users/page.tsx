import { AdminShell } from "../../components/shell/AdminShell";
import { UsersPage } from "../../components/users/UsersPage";

export default function UsersRoute() {
  return (
    <AdminShell>
      <UsersPage />
    </AdminShell>
  );
}
