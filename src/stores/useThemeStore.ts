/**
 * Theme store for managing app theme state.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance, ColorSchemeName } from 'react-native';
import { ThemeMode, ColorScheme } from '../types/theme';

interface ThemeState {
  mode: ThemeMode;
  colorScheme: ColorScheme;
  setMode: (mode: ThemeMode) => void;
  updateSystemColorScheme: (scheme: ColorSchemeName) => void;
}

const getColorSchemeFromMode = (
  mode: ThemeMode,
  systemScheme: ColorSchemeName
): ColorScheme => {
  if (mode === 'system') {
    return systemScheme === 'dark' ? 'dark' : 'light';
  }
  return mode;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'system',
      colorScheme: Appearance.getColorScheme() === 'dark' ? 'dark' : 'light',

      setMode: (mode: ThemeMode) => {
        const systemScheme = Appearance.getColorScheme();
        set({
          mode,
          colorScheme: getColorSchemeFromMode(mode, systemScheme),
        });
      },

      updateSystemColorScheme: (scheme: ColorSchemeName) => {
        const currentMode = get().mode;
        if (currentMode === 'system') {
          set({
            colorScheme: scheme === 'dark' ? 'dark' : 'light',
          });
        }
      },
    }),
    {
      name: 'chai-square-theme',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ mode: state.mode }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Recalculate colorScheme after rehydration
          const systemScheme = Appearance.getColorScheme();
          state.colorScheme = getColorSchemeFromMode(state.mode, systemScheme);
        }
      },
    }
  )
);
