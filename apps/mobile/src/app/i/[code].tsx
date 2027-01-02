import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Text } from 'react-native';

import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { useMember } from '@/context/MemberContext';
import { useTheme } from '@/theme/ThemeContext';
import { type } from '@/theme/tokens';

export function generateStaticParams(): Record<string, string>[] {
  return [{ code: 'APEX-DEMO01' }];
}

export default function InviteCaptureScreen() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const member = useMember();
  const { colors } = useTheme();
  const ready = member.ready;
  const captureInvite = member.captureInvite;
  const captured = useRef(false);
  const [status, setStatus] = useState<'pending' | 'saved' | 'invalid'>('pending');

  useEffect(() => {
    if (!ready || captured.current) return;
    captured.current = true;
    void (async () => {
      const saved = typeof code === 'string' ? await captureInvite(code) : false;
      setStatus(saved ? 'saved' : 'invalid');
    })();
  }, [captureInvite, code, ready]);

  return (
    <Screen tabbed={false}>
      <Text style={[type.detailTitle, { color: colors.label }]}>
        {status === 'pending' ? 'Checking invite' : status === 'invalid' ? 'Invite code not recognized' : 'Invite saved'}
      </Text>
      <Text style={[type.callout, { color: colors.secondaryLabel }]}>
        {status === 'invalid'
          ? 'This invite is invalid or belongs to this device. Ask for a current Founderloot code.'
          : status === 'saved'
            ? 'Sign in and save a perk to qualify this Founderloot invite'
            : 'Saving this invite on this device'}
      </Text>
      {status !== 'pending' ? <PrimaryButton label="Back to Discover" onPress={() => router.replace('/')} /> : null}
    </Screen>
  );
}
