/**
 * Custom hook for database initialization.
 */

import { useEffect, useState, useRef } from 'react';
import { initDatabase, isDatabaseReady } from '../database';
import { useAppStore } from '../stores/useAppStore';
import { useCategoryStore } from '../stores/useCategoryStore';

export const useDatabase = () => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const initStarted = useRef(false);

  useEffect(() => {
    const init = async () => {
      // Prevent multiple initializations
      if (initStarted.current) return;
      initStarted.current = true;

      try {
        if (!isDatabaseReady()) {
          await initDatabase();
        }
        // Load categories (seeds defaults if empty)
        await useCategoryStore.getState().loadCategories();
        setIsReady(true);
        useAppStore.getState().setDatabaseReady(true);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Database initialization failed'));
        useAppStore.getState().setDatabaseReady(false);
      }
    };

    init();
  }, []);

  return { isReady, error };
};
