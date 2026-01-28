/**
 * Database initialization and management for Chai Square.
 */

import * as SQLite from 'expo-sqlite';
import { DATABASE_NAME, DATABASE_VERSION, SCHEMA_STATEMENTS, MIGRATION_V1_TO_V2, CREATE_V2_INDEXES, MIGRATION_V2_TO_V3, CREATE_V3_INDEXES, MIGRATION_V3_TO_V4, MIGRATION_V4_TO_V5 } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

/**
 * Check if a column exists in a table.
 */
const columnExists = async (database: SQLite.SQLiteDatabase, table: string, column: string): Promise<boolean> => {
  const result = await database.getAllAsync<{ name: string }>(
    `PRAGMA table_info(${table})`
  );
  return result.some(col => col.name === column);
};

/**
 * Check if a table exists.
 */
const tableExists = async (database: SQLite.SQLiteDatabase, table: string): Promise<boolean> => {
  const result = await database.getFirstAsync<{ name: string }>(
    `SELECT name FROM sqlite_master WHERE type='table' AND name=?`,
    [table]
  );
  return !!result;
};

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
  // Also run if columns are missing (handles case where version was set but migration failed)
  const needsV2Migration = currentVersion < 2 || !(await columnExists(database, 'stock_items', 'is_pinned'));
  const needsV3Migration = currentVersion < 3 || !(await columnExists(database, 'stock_items', 'is_on_home'));

  if (needsV2Migration) {
    console.log('Running migration v1 to v2...');
    for (const migration of MIGRATION_V1_TO_V2) {
      try {
        await database.execAsync(migration);
        console.log('Migration applied:', migration);
      } catch (error) {
        console.log('Migration statement skipped (might already exist):', migration);
      }
    }
    try {
      await database.execAsync(CREATE_V2_INDEXES);
    } catch (error) {
      console.log('V2 indexes creation skipped (might already exist)');
    }
  }

  if (needsV3Migration) {
    console.log('Running migration v2 to v3...');
    for (const migration of MIGRATION_V2_TO_V3) {
      try {
        await database.execAsync(migration);
        console.log('Migration applied:', migration);
      } catch (error) {
        console.log('Migration statement skipped (might already exist):', migration);
      }
    }
    try {
      await database.execAsync(CREATE_V3_INDEXES);
    } catch (error) {
      console.log('V3 indexes creation skipped (might already exist)');
    }
  }

  // Run v4 migration (categories table)
  const needsV4Migration = currentVersion < 4 || !(await tableExists(database, 'categories'));
  if (needsV4Migration) {
    console.log('Running migration v3 to v4...');
    for (const migration of MIGRATION_V3_TO_V4) {
      try {
        await database.execAsync(migration);
        console.log('Migration applied:', migration);
      } catch (error) {
        console.log('Migration statement skipped (might already exist):', migration);
      }
    }
  }

  // Run v5 migration (buying_price, selling_price, price_per_unit)
  const hasBuyingPrice = await columnExists(database, 'stock_items', 'buying_price');
  console.log('Column buying_price exists:', hasBuyingPrice);
  const needsV5Migration = currentVersion < 5 || !hasBuyingPrice;
  console.log('Needs V5 migration:', needsV5Migration, 'currentVersion:', currentVersion);
  if (needsV5Migration) {
    console.log('Running migration v4 to v5...');
    for (const migration of MIGRATION_V4_TO_V5) {
      try {
        await database.execAsync(migration);
        console.log('Migration applied:', migration);
      } catch (error) {
        console.log('Migration statement skipped (might already exist):', migration, error);
      }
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
