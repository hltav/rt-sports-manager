import { ProfilePage } from '../../components/profile/ProfilePage';
import { UserShell } from '../../components/shell/UserShell';

export default function ProfileRoute() {
  return (
    <UserShell>
      <ProfilePage />
    </UserShell>
  );
}
