/**
 * Database schema definitions for Chai Square.
 */

export const DATABASE_NAME = 'chaisquare.db';
export const DATABASE_VERSION = 5;

// Table names
export const TABLES = {
  STOCK_ITEMS: 'stock_items',
  STOCK_HISTORY: 'stock_history',
  CATEGORIES: 'categories',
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
    buying_price REAL NOT NULL DEFAULT 0,
    selling_price REAL NOT NULL DEFAULT 0,
    image_uri TEXT,
    custom_date INTEGER,
    is_pinned INTEGER NOT NULL DEFAULT 0,
    pinned_order INTEGER NOT NULL DEFAULT 0,
    is_on_home INTEGER NOT NULL DEFAULT 0,
    home_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
`;

// Migration statements for upgrading from v1 to v2
export const MIGRATION_V1_TO_V2 = [
  `ALTER TABLE ${TABLES.STOCK_ITEMS} ADD COLUMN image_uri TEXT;`,
  `ALTER TABLE ${TABLES.STOCK_ITEMS} ADD COLUMN custom_date INTEGER;`,
  `ALTER TABLE ${TABLES.STOCK_ITEMS} ADD COLUMN is_pinned INTEGER NOT NULL DEFAULT 0;`,
  `ALTER TABLE ${TABLES.STOCK_ITEMS} ADD COLUMN pinned_order INTEGER NOT NULL DEFAULT 0;`,
];

export const CREATE_STOCK_HISTORY_TABLE = `
  CREATE TABLE IF NOT EXISTS ${TABLES.STOCK_HISTORY} (
    id TEXT PRIMARY KEY NOT NULL,
    stock_item_id TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('in', 'out')),
    quantity REAL NOT NULL,
    price_per_unit REAL NOT NULL DEFAULT 0,
    notes TEXT,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (stock_item_id) REFERENCES ${TABLES.STOCK_ITEMS}(id) ON DELETE CASCADE
  );
`;

// Create indexes for better query performance (base indexes that don't depend on new columns)
export const CREATE_BASE_INDEXES = `
  CREATE INDEX IF NOT EXISTS idx_stock_items_category ON ${TABLES.STOCK_ITEMS}(category);
  CREATE INDEX IF NOT EXISTS idx_stock_items_name ON ${TABLES.STOCK_ITEMS}(name);
  CREATE INDEX IF NOT EXISTS idx_stock_history_item_id ON ${TABLES.STOCK_HISTORY}(stock_item_id);
  CREATE INDEX IF NOT EXISTS idx_stock_history_created_at ON ${TABLES.STOCK_HISTORY}(created_at);
`;

// Migration statements for upgrading from v2 to v3
export const MIGRATION_V2_TO_V3 = [
  `ALTER TABLE ${TABLES.STOCK_ITEMS} ADD COLUMN is_on_home INTEGER NOT NULL DEFAULT 0;`,
  `ALTER TABLE ${TABLES.STOCK_ITEMS} ADD COLUMN home_order INTEGER NOT NULL DEFAULT 0;`,
];

// Indexes that depend on v2 columns (run after migration)
export const CREATE_V2_INDEXES = `
  CREATE INDEX IF NOT EXISTS idx_stock_items_pinned ON ${TABLES.STOCK_ITEMS}(is_pinned, pinned_order);
`;

// Indexes that depend on v3 columns (run after migration)
export const CREATE_V3_INDEXES = `
  CREATE INDEX IF NOT EXISTS idx_stock_items_home ON ${TABLES.STOCK_ITEMS}(is_on_home, home_order);
`;

// Categories table for custom categories
export const CREATE_CATEGORIES_TABLE = `
  CREATE TABLE IF NOT EXISTS ${TABLES.CATEGORIES} (
    id TEXT PRIMARY KEY NOT NULL,
    label TEXT NOT NULL,
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    is_default INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
`;

// Migration statements for upgrading from v3 to v4
export const MIGRATION_V3_TO_V4 = [
  CREATE_CATEGORIES_TABLE,
];

// Migration statements for upgrading from v4 to v5
export const MIGRATION_V4_TO_V5 = [
  `ALTER TABLE ${TABLES.STOCK_ITEMS} ADD COLUMN buying_price REAL NOT NULL DEFAULT 0;`,
  `ALTER TABLE ${TABLES.STOCK_ITEMS} ADD COLUMN selling_price REAL NOT NULL DEFAULT 0;`,
  `ALTER TABLE ${TABLES.STOCK_HISTORY} ADD COLUMN price_per_unit REAL NOT NULL DEFAULT 0;`,
];

// All schema creation statements (base schema only)
export const SCHEMA_STATEMENTS = [
  CREATE_STOCK_ITEMS_TABLE,
  CREATE_STOCK_HISTORY_TABLE,
  CREATE_CATEGORIES_TABLE,
  CREATE_BASE_INDEXES,
];
