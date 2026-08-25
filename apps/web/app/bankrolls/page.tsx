import { BankrollsPage } from '../../components/bankrolls/BankrollsPage';
import { UserShell } from '../../components/shell/UserShell';

export default function BankrollsRoute() {
  return (
    <UserShell>
      <BankrollsPage />
    </UserShell>
  );
}
