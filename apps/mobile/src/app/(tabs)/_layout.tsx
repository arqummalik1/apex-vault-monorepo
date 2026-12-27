import { Tabs } from 'expo-router/js-tabs';

import { LiquidGlassTabBar } from '@/components/LiquidGlassTabBar';
import { useTheme } from '@/theme/ThemeContext';

export default function TabLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      tabBar={(props) => <LiquidGlassTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
        },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Discover' }} />
      <Tabs.Screen name="feed" options={{ title: 'Feed' }} />
      <Tabs.Screen name="vault" options={{ title: 'My Vault' }} />
      <Tabs.Screen name="invite" options={{ title: 'Invite' }} />
    </Tabs>
  );
}
