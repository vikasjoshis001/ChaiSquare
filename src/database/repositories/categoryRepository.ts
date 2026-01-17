/**
 * Category repository - handles all database operations for categories.
 */

import { getDatabase, isDatabaseReady } from '../index';
import { generateUUID } from '../../utils/uuid';
import { TABLES } from '../schema';

const ensureDatabase = () => {
  if (!isDatabaseReady()) {
    throw new Error('Database not initialized');
  }
  return getDatabase();
};

export interface CustomCategory {
  id: string;
  label: string;
  icon: string;
  color: string;
  isDefault: boolean;
  sortOrder: number;
  createdAt: number;
}

interface CategoryRow {
  id: string;
  label: string;
  icon: string;
  color: string;
  is_default: number;
  sort_order: number;
  created_at: number;
}

const rowToCategory = (row: CategoryRow): CustomCategory => ({
  id: row.id,
  label: row.label,
  icon: row.icon,
  color: row.color,
  isDefault: row.is_default === 1,
  sortOrder: row.sort_order,
  createdAt: row.created_at,
});

export const categoryRepository = {
  /**
   * Get all categories.
   */
  async getAll(): Promise<CustomCategory[]> {
    const db = ensureDatabase();
    const rows = await db.getAllAsync<CategoryRow>(
      `SELECT * FROM ${TABLES.CATEGORIES} ORDER BY sort_order ASC, created_at ASC`
    );
    return rows.map(rowToCategory);
  },

  /**
   * Get a category by ID.
   */
  async getById(id: string): Promise<CustomCategory | null> {
    const db = ensureDatabase();
    const row = await db.getFirstAsync<CategoryRow>(
      `SELECT * FROM ${TABLES.CATEGORIES} WHERE id = ?`,
      [id]
    );
    return row ? rowToCategory(row) : null;
  },

  /**
   * Create a new category.
   */
  async create(data: { label: string; icon: string; color: string }): Promise<CustomCategory> {
    const db = ensureDatabase();
    const now = Date.now();
    const id = generateUUID();

    // Get the max sort order
    const maxOrder = await db.getFirstAsync<{ max_order: number | null }>(
      `SELECT MAX(sort_order) as max_order FROM ${TABLES.CATEGORIES}`
    );
    const sortOrder = (maxOrder?.max_order ?? -1) + 1;

    await db.runAsync(
      `INSERT INTO ${TABLES.CATEGORIES}
       (id, label, icon, color, is_default, sort_order, created_at)
       VALUES (?, ?, ?, ?, 0, ?, ?)`,
      [id, data.label, data.icon, data.color, sortOrder, now]
    );

    return {
      id,
      label: data.label,
      icon: data.icon,
      color: data.color,
      isDefault: false,
      sortOrder,
      createdAt: now,
    };
  },

  /**
   * Update a category.
   */
  async update(id: string, data: Partial<{ label: string; icon: string; color: string }>): Promise<CustomCategory | null> {
    const db = ensureDatabase();
    const existing = await this.getById(id);
    if (!existing) return null;

    const updates: string[] = [];
    const values: (string | number)[] = [];

    if (data.label !== undefined) {
      updates.push('label = ?');
      values.push(data.label);
    }
    if (data.icon !== undefined) {
      updates.push('icon = ?');
      values.push(data.icon);
    }
    if (data.color !== undefined) {
      updates.push('color = ?');
      values.push(data.color);
    }

    if (updates.length === 0) return existing;

    values.push(id);
    await db.runAsync(
      `UPDATE ${TABLES.CATEGORIES} SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    return this.getById(id);
  },

  /**
   * Delete a category if it's not in use.
   */
  async delete(id: string): Promise<{ success: boolean; error?: string }> {
    const db = ensureDatabase();

    // Check if category is in use
    const usage = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.STOCK_ITEMS} WHERE category = ?`,
      [id]
    );

    if (usage && usage.count > 0) {
      return {
        success: false,
        error: `Cannot delete category. It is used by ${usage.count} item(s).`,
      };
    }

    // Check if it's a default category
    const category = await this.getById(id);
    if (category?.isDefault) {
      return {
        success: false,
        error: 'Cannot delete default categories.',
      };
    }

    await db.runAsync(
      `DELETE FROM ${TABLES.CATEGORIES} WHERE id = ?`,
      [id]
    );

    return { success: true };
  },

  /**
   * Check if a category is in use.
   */
  async isInUse(id: string): Promise<number> {
    const db = ensureDatabase();
    const result = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.STOCK_ITEMS} WHERE category = ?`,
      [id]
    );
    return result?.count ?? 0;
  },

  /**
   * Seed default categories if table is empty.
   */
  async seedDefaults(defaults: Array<{ id: string; label: string; icon: string; color: string }>): Promise<void> {
    const db = ensureDatabase();

    // Check if any categories exist
    const count = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.CATEGORIES}`
    );

    if (count && count.count > 0) {
      return; // Already seeded
    }

    const now = Date.now();
    for (let i = 0; i < defaults.length; i++) {
      const cat = defaults[i];
      await db.runAsync(
        `INSERT INTO ${TABLES.CATEGORIES}
         (id, label, icon, color, is_default, sort_order, created_at)
         VALUES (?, ?, ?, ?, 1, ?, ?)`,
        [cat.id, cat.label, cat.icon, cat.color, i, now]
      );
    }
  },

  /**
   * Get count of categories.
   */
  async getCount(): Promise<number> {
    const db = ensureDatabase();
    const result = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.CATEGORIES}`
    );
    return result?.count ?? 0;
  },
};
