import { ProfileSettings } from '@/features/settings/components/profile-settings';

export const metadata = {
  title: 'Profil'
};

export default async function Page() {
  return <ProfileSettings />;
}
