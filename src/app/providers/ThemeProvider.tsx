import { useEffect, useState, type ReactNode } from 'react';
import { Appearance, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { vars } from 'nativewind';
import { palettes, type ThemeMode } from '../../shared/theme/colors';
import { ThemeContext } from '../../shared/theme/theme-context';

const themeKey = '@magnate-mobile-new/theme-mode';
const paletteStyle = (mode: ThemeMode) =>
  vars(
    Object.fromEntries(
      Object.entries(palettes[mode]).map(([name, value]) => [`--magnate-${name}`, value]),
    ),
  );
const themeStyles = { light: paletteStyle('light'), dark: paletteStyle('dark') };

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, updateMode] = useState<ThemeMode>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const stored = await AsyncStorage.getItem(themeKey);
        if (active) updateMode(stored === 'light' ? 'light' : 'dark');
      } catch {
        if (active) updateMode('dark');
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (mode) Appearance.setColorScheme(mode);
  }, [mode]);

  const setMode = async (next: ThemeMode) => {
    if (saving || next === mode) return;
    setSaving(true);
    try {
      await AsyncStorage.setItem(themeKey, next);
      updateMode(next);
    } finally {
      setSaving(false);
    }
  };

  if (!mode) return null;

  return (
    <ThemeContext.Provider value={{ mode, colors: palettes[mode], saving, setMode }}>
      <View className="flex-1 bg-background" style={themeStyles[mode]}>
        {children}
      </View>
    </ThemeContext.Provider>
  );
}
