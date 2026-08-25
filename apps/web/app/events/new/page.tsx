import { Suspense } from 'react';
import { EventFormPage } from '../../../components/events/EventFormPage';
import { UserShell } from '../../../components/shell/UserShell';

export default function NewEventRoute() {
  return (
    <UserShell>
      <Suspense>
        <EventFormPage />
      </Suspense>
    </UserShell>
  );
}
