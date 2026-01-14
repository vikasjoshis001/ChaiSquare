/**
 * Theme types and interfaces.
 */

export type ThemeMode = 'light' | 'dark' | 'system';
export type ColorScheme = 'light' | 'dark';

export interface ThemeState {
  mode: ThemeMode;
  colorScheme: ColorScheme;
}
