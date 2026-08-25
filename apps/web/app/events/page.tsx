import { EventsPage } from '../../components/events/EventsPage';
import { UserShell } from '../../components/shell/UserShell';

export default function EventsRoute() {
  return (
    <UserShell>
      <EventsPage />
    </UserShell>
  );
}
