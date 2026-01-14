/**
 * Database initialization and management for Chai Square.
 */

import * as SQLite from 'expo-sqlite';
import { DATABASE_NAME, DATABASE_VERSION, SCHEMA_STATEMENTS, MIGRATION_V1_TO_V2, CREATE_V2_INDEXES } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Run database migrations if needed.
 */
const runMigrations = async (database: SQLite.SQLiteDatabase): Promise<void> => {
  const result = await database.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const currentVersion = result?.user_version ?? 0;

  console.log(`Current database version: ${currentVersion}, target version: ${DATABASE_VERSION}`);

  // Always create tables first (IF NOT EXISTS will skip if they exist)
  for (const statement of SCHEMA_STATEMENTS) {
    await database.execAsync(statement);
  }

  // Run migrations for existing databases (version 0 means old db without version tracking)
  if (currentVersion < 2) {
    console.log('Running migration v1 to v2...');
    for (const migration of MIGRATION_V1_TO_V2) {
      try {
        await database.execAsync(migration);
      } catch (error) {
        // Column might already exist, ignore the error
        console.log('Migration statement skipped (might already exist):', migration);
      }
    }
    // Create v2 indexes after migration adds the columns
    try {
      await database.execAsync(CREATE_V2_INDEXES);
    } catch (error) {
      console.log('V2 indexes creation skipped (might already exist)');
    }
  }

  // Update the version number
  await database.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
};

/**
 * Initialize the database and create tables if they don't exist.
 */
export const initDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (db) {
    return db;
  }

  try {
    // Open or create the database
    db = await SQLite.openDatabaseAsync(DATABASE_NAME);

    // Enable foreign keys
    await db.execAsync('PRAGMA foreign_keys = ON;');

    // Run migrations
    await runMigrations(db);

    console.log('Database initialized successfully');
    return db;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
};

/**
 * Get the database instance. Throws if not initialized.
 */
export const getDatabase = (): SQLite.SQLiteDatabase => {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
};

/**
 * Check if database is initialized.
 */
export const isDatabaseReady = (): boolean => {
  return db !== null;
};

/**
 * Close the database connection.
 */
export const closeDatabase = async (): Promise<void> => {
  if (db) {
    await db.closeAsync();
    db = null;
    console.log('Database closed');
  }
};

/**
 * Clear all data from the database (for testing or reset purposes).
 */
export const clearDatabase = async (): Promise<void> => {
  const database = getDatabase();
  await database.execAsync(`
    DELETE FROM stock_history;
    DELETE FROM stock_items;
  `);
  console.log('Database cleared');
};

/**
 * Get database statistics.
 */
export const getDatabaseStats = async (): Promise<{
  stockItemCount: number;
  historyCount: number;
}> => {
  const database = getDatabase();

  const stockResult = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM stock_items'
  );

  const historyResult = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM stock_history'
  );

  return {
    stockItemCount: stockResult?.count ?? 0,
    historyCount: historyResult?.count ?? 0,
  };
};

// Note: Import repositories directly from their files to avoid circular dependencies
// import { stockRepository } from './repositories/stockRepository';
// import { historyRepository } from './repositories/historyRepository';
