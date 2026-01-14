/**
 * Custom hook for accessing theme values.
 */

import { useMemo } from 'react';
import { useThemeStore } from '../stores/useThemeStore';
import { createTheme, Theme, COLORS } from '../constants/theme';

export const useTheme = (): Theme => {
  const colorScheme = useThemeStore((state) => state.colorScheme);

  const theme = useMemo(() => createTheme(colorScheme), [colorScheme]);

  return theme;
};

export const useColors = () => {
  const colorScheme = useThemeStore((state) => state.colorScheme);
  return colorScheme === 'dark' ? COLORS.dark : COLORS.light;
};

export const useIsDarkMode = (): boolean => {
  return useThemeStore((state) => state.colorScheme === 'dark');
};
