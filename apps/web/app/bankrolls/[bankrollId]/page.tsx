import { BankrollDetailPage } from '../../../components/bankrolls/BankrollDetailPage';
import { UserShell } from '../../../components/shell/UserShell';

export default async function BankrollDetailRoute({
  params,
}: {
  params: Promise<{ bankrollId: string }>;
}) {
  const { bankrollId } = await params;

  return (
    <UserShell>
      <BankrollDetailPage bankrollId={Number(bankrollId)} />
    </UserShell>
  );
}
