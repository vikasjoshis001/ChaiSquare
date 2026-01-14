/**
 * Database initialization and management for Chai Square.
 */

import * as SQLite from 'expo-sqlite';
import { DATABASE_NAME, SCHEMA_STATEMENTS } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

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

    // Create all tables and indexes
    for (const statement of SCHEMA_STATEMENTS) {
      await db.execAsync(statement);
    }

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

export { stockRepository } from './repositories/stockRepository';
export { historyRepository } from './repositories/historyRepository';
