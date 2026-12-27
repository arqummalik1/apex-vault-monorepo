import { Screen } from '@/components/Screen';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ReferralHub } from '@/components/ReferralHub';

export default function InviteScreen() {
  return (
    <Screen>
      <ScreenHeader title="Invite" />
      <ReferralHub />
    </Screen>
  );
}
