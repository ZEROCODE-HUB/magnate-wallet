import { createContext, useContext } from 'react';
import type { ThemeColors, ThemeMode } from './colors';

type ThemeSettings = {
  mode: ThemeMode;
  colors: ThemeColors;
  saving: boolean;
  setMode: (mode: ThemeMode) => Promise<void>;
};

export const ThemeContext = createContext<ThemeSettings | null>(null);

export function useMagnateTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('Falta el proveedor de tema.');
  return theme;
}
