import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavigationThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { EligibilitySheet } from '@/components/EligibilitySheet';
import { AppProviders } from '@/context/AppProviders';
import { AuthProvider } from '@/context/AuthContext';
import { EligibilityProvider } from '@/context/EligibilityContext';
import { MemberProvider } from '@/context/MemberContext';
import { ReferralsProvider } from '@/context/ReferralsContext';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';

SplashScreen.preventAutoHideAsync();

function RootShell() {
  const { scheme, colors } = useTheme();
  const navigationTheme = {
    ...(scheme === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(scheme === 'dark' ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.surface,
      text: colors.label,
      border: colors.separator,
      primary: colors.accent,
    },
  };

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <AppProviders>
        <AuthProvider>
          <EligibilityProvider>
            <MemberProvider>
              <ReferralsProvider>
                <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
                <EligibilitySheet />
                <Stack
                  screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: colors.background },
                  }}>
                  <Stack.Screen name="(tabs)" />
                  <Stack.Screen name="perk/[id]" options={{ presentation: 'card' }} />
                  <Stack.Screen name="concierge" options={{ presentation: 'card' }} />
                  <Stack.Screen name="feed/[id]" options={{ presentation: 'card' }} />
                  <Stack.Screen name="radar" options={{ presentation: 'card' }} />
                  <Stack.Screen name="settings" options={{ presentation: 'card' }} />
                  <Stack.Screen name="privacy" options={{ presentation: 'card' }} />
                  <Stack.Screen name="terms" options={{ presentation: 'card' }} />
                  <Stack.Screen name="auth/callback" options={{ presentation: 'card' }} />
                  <Stack.Screen name="i/[code]" options={{ presentation: 'card' }} />
                </Stack>
              </ReferralsProvider>
            </MemberProvider>
          </EligibilityProvider>
        </AuthProvider>
      </AppProviders>
    </NavigationThemeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) void SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <RootShell />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
