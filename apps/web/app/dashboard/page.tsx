import { DashboardPage } from '../../components/dashboard/DashboardPage';
import { UserShell } from '../../components/shell/UserShell';

export default function DashboardRoute() {
  return (
    <UserShell>
      <DashboardPage />
    </UserShell>
  );
}
