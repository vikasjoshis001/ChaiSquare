/**
 * App store for managing global app state.
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppState {
  // App state
  isInitialized: boolean;
  isDatabaseReady: boolean;
  lastBackupDate: number | null;

  // Actions
  setInitialized: (value: boolean) => void;
  setDatabaseReady: (value: boolean) => void;
  setLastBackupDate: (date: number | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isInitialized: false,
      isDatabaseReady: false,
      lastBackupDate: null,

      setInitialized: (value: boolean) => {
        set({ isInitialized: value });
      },

      setDatabaseReady: (value: boolean) => {
        set({ isDatabaseReady: value });
      },

      setLastBackupDate: (date: number | null) => {
        set({ lastBackupDate: date });
      },
    }),
    {
      name: 'chai-square-app',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ lastBackupDate: state.lastBackupDate }),
    }
  )
);
