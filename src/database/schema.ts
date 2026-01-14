/**
 * Database schema definitions for Chai Square.
 */

export const DATABASE_NAME = 'chaisquare.db';
export const DATABASE_VERSION = 1;

// Table names
export const TABLES = {
  STOCK_ITEMS: 'stock_items',
  STOCK_HISTORY: 'stock_history',
} as const;

// SQL statements for creating tables
export const CREATE_STOCK_ITEMS_TABLE = `
  CREATE TABLE IF NOT EXISTS ${TABLES.STOCK_ITEMS} (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    unit TEXT NOT NULL,
    current_quantity REAL NOT NULL DEFAULT 0,
    min_stock_level REAL NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
`;

export const CREATE_STOCK_HISTORY_TABLE = `
  CREATE TABLE IF NOT EXISTS ${TABLES.STOCK_HISTORY} (
    id TEXT PRIMARY KEY NOT NULL,
    stock_item_id TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('in', 'out')),
    quantity REAL NOT NULL,
    notes TEXT,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (stock_item_id) REFERENCES ${TABLES.STOCK_ITEMS}(id) ON DELETE CASCADE
  );
`;

// Create indexes for better query performance
export const CREATE_INDEXES = `
  CREATE INDEX IF NOT EXISTS idx_stock_items_category ON ${TABLES.STOCK_ITEMS}(category);
  CREATE INDEX IF NOT EXISTS idx_stock_items_name ON ${TABLES.STOCK_ITEMS}(name);
  CREATE INDEX IF NOT EXISTS idx_stock_history_item_id ON ${TABLES.STOCK_HISTORY}(stock_item_id);
  CREATE INDEX IF NOT EXISTS idx_stock_history_created_at ON ${TABLES.STOCK_HISTORY}(created_at);
`;

// All schema creation statements
export const SCHEMA_STATEMENTS = [
  CREATE_STOCK_ITEMS_TABLE,
  CREATE_STOCK_HISTORY_TABLE,
  CREATE_INDEXES,
];
