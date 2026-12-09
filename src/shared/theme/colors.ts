import tokens from './tokens.json';

export type ThemeMode = keyof typeof tokens;
export type ThemeColors = typeof tokens.light;
export const palettes: Record<ThemeMode, ThemeColors> = tokens;
export const qrColors = { foreground: '#000000', background: '#FFFFFF' };
