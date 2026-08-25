import { EventDetailPage } from '../../../components/events/EventDetailPage';
import { UserShell } from '../../../components/shell/UserShell';

export default async function EventDetailRoute({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <UserShell>
      <EventDetailPage betId={Number(id)} />
    </UserShell>
  );
}
