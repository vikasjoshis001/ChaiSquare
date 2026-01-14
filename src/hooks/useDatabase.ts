/**
 * Custom hook for database initialization.
 */

import { useEffect, useState } from 'react';
import { initDatabase, isDatabaseReady } from '../database';
import { useAppStore } from '../stores/useAppStore';

export const useDatabase = () => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const setDatabaseReady = useAppStore((state) => state.setDatabaseReady);

  useEffect(() => {
    const init = async () => {
      try {
        if (!isDatabaseReady()) {
          await initDatabase();
        }
        setIsReady(true);
        setDatabaseReady(true);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Database initialization failed'));
        setDatabaseReady(false);
      }
    };

    init();
  }, [setDatabaseReady]);

  return { isReady, error };
};
