import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Appearance, Platform, useColorScheme } from 'react-native';

import { palettes, type Palette, type ResolvedScheme, type ThemePreference } from '@/theme/palettes';

const KEY = 'apex.appearance';

type ThemeContextValue = {
  preference: ThemePreference;
  scheme: ResolvedScheme;
  colors: Palette;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readWebPreference(): ThemePreference {
  if (Platform.OS !== 'web' || typeof localStorage === 'undefined') return 'system';
  const value = localStorage.getItem(KEY);
  if (value === 'light' || value === 'dark' || value === 'system') return value;
  return 'system';
}

async function readPreference(): Promise<ThemePreference> {
  try {
    if (Platform.OS === 'web') return readWebPreference();
    const value = await AsyncStorage.getItem(KEY);
    if (value === 'light' || value === 'dark' || value === 'system') return value;
  } catch {
    // Keep the system appearance if storage is unavailable.
  }
  return 'system';
}

async function writePreference(preference: ThemePreference) {
  try {
    if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
      localStorage.setItem(KEY, preference);
    }
    await AsyncStorage.setItem(KEY, preference);
  } catch {
    // Appearance still updates for this session.
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>(readWebPreference);
  const [ready, setReady] = useState(Platform.OS === 'web');

  useEffect(() => {
    if (Platform.OS === 'web') return;
    void readPreference().then((value) => {
      setPreferenceState(value);
      setReady(true);
    });
  }, []);

  const scheme: ResolvedScheme = preference === 'system' ? (system === 'dark' ? 'dark' : 'light') : preference;

  useEffect(() => {
    if (!ready) return;
    if (typeof Appearance.setColorScheme === 'function') {
      Appearance.setColorScheme(preference === 'system' ? 'auto' : preference);
    }
  }, [preference, ready]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      scheme,
      colors: palettes[scheme],
      setPreference: (next) => {
        setPreferenceState(next);
        void writePreference(next);
      },
    }),
    [preference, scheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
