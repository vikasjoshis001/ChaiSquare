/**
 * Stock items repository - handles all database operations for stock items.
 */

import { getDatabase } from '../index';
import { generateUUID } from '../../utils/uuid';
import { TABLES } from '../schema';
import { StockItem, StockItemFormData, StockFilters } from '../../types/stock';
import { CategoryId } from '../../constants/categories';

interface StockItemRow {
  id: string;
  name: string;
  category: string;
  unit: string;
  current_quantity: number;
  min_stock_level: number;
  buying_price: number;
  selling_price: number;
  image_uri: string | null;
  custom_date: number | null;
  is_pinned: number;
  pinned_order: number;
  is_on_home: number;
  home_order: number;
  created_at: number;
  updated_at: number;
}

const rowToStockItem = (row: StockItemRow): StockItem => ({
  id: row.id,
  name: row.name,
  category: row.category as CategoryId,
  unit: row.unit as StockItem['unit'],
  currentQuantity: row.current_quantity,
  minStockLevel: row.min_stock_level,
  buyingPrice: row.buying_price,
  sellingPrice: row.selling_price,
  imageUri: row.image_uri,
  customDate: row.custom_date,
  isPinned: row.is_pinned === 1,
  pinnedOrder: row.pinned_order,
  isOnHome: row.is_on_home === 1,
  homeOrder: row.home_order,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const stockRepository = {
  /**
   * Create a new stock item.
   */
  async create(data: StockItemFormData): Promise<StockItem> {
    const db = getDatabase();
    const now = Date.now();
    const id = generateUUID();
    const customDate = data.customDate ?? now;

    console.log('stockRepository.create - data:', data);
    console.log('stockRepository.create - buyingPrice:', data.buyingPrice, 'sellingPrice:', data.sellingPrice);

    try {
      await db.runAsync(
        `INSERT INTO ${TABLES.STOCK_ITEMS}
         (id, name, category, unit, current_quantity, min_stock_level, buying_price, selling_price, image_uri, custom_date, is_pinned, pinned_order, is_on_home, home_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          data.name,
          data.category,
          data.unit,
          data.currentQuantity,
          data.minStockLevel,
          data.buyingPrice,
          data.sellingPrice,
          data.imageUri ?? null,
          customDate,
          0,
          0,
          0,
          0,
          now,
          now,
        ]
      );
      console.log('stockRepository.create - insert successful');
    } catch (error) {
      console.error('stockRepository.create - insert error:', error);
      throw error;
    }

    return {
      id,
      name: data.name,
      category: data.category,
      unit: data.unit,
      currentQuantity: data.currentQuantity,
      minStockLevel: data.minStockLevel,
      buyingPrice: data.buyingPrice,
      sellingPrice: data.sellingPrice,
      imageUri: data.imageUri ?? null,
      customDate: customDate,
      isPinned: false,
      pinnedOrder: 0,
      isOnHome: false,
      homeOrder: 0,
      createdAt: now,
      updatedAt: now,
    };
  },

  /**
   * Get all stock items with optional filtering.
   */
  async getAll(filters?: Partial<StockFilters>): Promise<StockItem[]> {
    const db = getDatabase();
    let query = `SELECT * FROM ${TABLES.STOCK_ITEMS}`;
    const params: (string | number)[] = [];
    const conditions: string[] = [];

    // Apply search filter
    if (filters?.search) {
      if (filters.search === 'pinned') {
        conditions.push('is_pinned = 1');
      } else if (filters.search === 'home') {
        conditions.push('is_on_home = 1');
      } else if (filters.search === 'outOfStock') {
        conditions.push('current_quantity = 0');
      } else if (filters.search === 'inStock') {
        conditions.push('current_quantity > 0');
      } else {
        conditions.push('name LIKE ?');
        params.push(`%${filters.search}%`);
      }
    }

    // Apply category filter
    if (filters?.category && filters.category !== 'all') {
      conditions.push('category = ?');
      params.push(filters.category);
    }

    // Apply low stock filter
    if (filters?.showLowStockOnly) {
      conditions.push('current_quantity <= min_stock_level AND current_quantity > 0');
    }

    // Build WHERE clause
    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    // Apply sorting - always show pinned items first, then by selected sort
    const sortField = filters?.sortBy ?? 'updatedAt';
    const sortDirection = filters?.sortDirection ?? 'desc';
    const sortColumn =
      sortField === 'quantity'
        ? 'current_quantity'
        : sortField === 'updatedAt'
        ? 'updated_at'
        : sortField === 'createdAt'
        ? 'created_at'
        : sortField;
    query += ` ORDER BY is_pinned DESC, pinned_order ASC, ${sortColumn} ${sortDirection.toUpperCase()}`;

    const rows = await db.getAllAsync<StockItemRow>(query, params);
    return rows.map(rowToStockItem);
  },

  /**
   * Get a single stock item by ID.
   */
  async getById(id: string): Promise<StockItem | null> {
    const db = getDatabase();
    const row = await db.getFirstAsync<StockItemRow>(
      `SELECT * FROM ${TABLES.STOCK_ITEMS} WHERE id = ?`,
      [id]
    );
    return row ? rowToStockItem(row) : null;
  },

  /**
   * Update a stock item.
   */
  async update(id: string, data: Partial<StockItemFormData>): Promise<StockItem | null> {
    const db = getDatabase();
    const now = Date.now();

    const updates: string[] = ['updated_at = ?'];
    const params: (string | number | null)[] = [now];

    if (data.name !== undefined) {
      updates.push('name = ?');
      params.push(data.name);
    }
    if (data.category !== undefined) {
      updates.push('category = ?');
      params.push(data.category);
    }
    if (data.unit !== undefined) {
      updates.push('unit = ?');
      params.push(data.unit);
    }
    if (data.currentQuantity !== undefined) {
      updates.push('current_quantity = ?');
      params.push(data.currentQuantity);
    }
    if (data.minStockLevel !== undefined) {
      updates.push('min_stock_level = ?');
      params.push(data.minStockLevel);
    }
    if (data.buyingPrice !== undefined) {
      updates.push('buying_price = ?');
      params.push(data.buyingPrice);
    }
    if (data.sellingPrice !== undefined) {
      updates.push('selling_price = ?');
      params.push(data.sellingPrice);
    }
    if (data.imageUri !== undefined) {
      updates.push('image_uri = ?');
      params.push(data.imageUri);
    }
    if (data.customDate !== undefined) {
      updates.push('custom_date = ?');
      params.push(data.customDate);
    }

    params.push(id);

    await db.runAsync(
      `UPDATE ${TABLES.STOCK_ITEMS} SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    return this.getById(id);
  },

  /**
   * Update stock quantity (for increase/decrease operations).
   */
  async updateQuantity(id: string, newQuantity: number): Promise<StockItem | null> {
    return this.update(id, { currentQuantity: Math.max(0, newQuantity) });
  },

  /**
   * Delete a stock item.
   */
  async delete(id: string): Promise<boolean> {
    const db = getDatabase();
    const result = await db.runAsync(
      `DELETE FROM ${TABLES.STOCK_ITEMS} WHERE id = ?`,
      [id]
    );
    return result.changes > 0;
  },

  /**
   * Get count of low stock items.
   */
  async getLowStockCount(): Promise<number> {
    const db = getDatabase();
    const result = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.STOCK_ITEMS}
       WHERE current_quantity <= min_stock_level AND current_quantity > 0`
    );
    return result?.count ?? 0;
  },

  /**
   * Get count of out of stock items.
   */
  async getOutOfStockCount(): Promise<number> {
    const db = getDatabase();
    const result = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.STOCK_ITEMS}
       WHERE current_quantity <= 0`
    );
    return result?.count ?? 0;
  },

  /**
   * Get total item count.
   */
  async getTotalCount(): Promise<number> {
    const db = getDatabase();
    const result = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.STOCK_ITEMS}`
    );
    return result?.count ?? 0;
  },

  /**
   * Get low stock items for alerts.
   */
  async getLowStockItems(): Promise<StockItem[]> {
    const db = getDatabase();
    const rows = await db.getAllAsync<StockItemRow>(
      `SELECT * FROM ${TABLES.STOCK_ITEMS}
       WHERE current_quantity <= min_stock_level
       ORDER BY current_quantity ASC`
    );
    return rows.map(rowToStockItem);
  },

  /**
   * Get all items for backup.
   */
  async getAllForBackup(): Promise<StockItem[]> {
    const db = getDatabase();
    const rows = await db.getAllAsync<StockItemRow>(
      `SELECT * FROM ${TABLES.STOCK_ITEMS} ORDER BY created_at ASC`
    );
    return rows.map(rowToStockItem);
  },

  /**
   * Bulk insert items (for restore).
   */
  async bulkInsert(items: StockItem[]): Promise<void> {
    const db = getDatabase();

    for (const item of items) {
      await db.runAsync(
        `INSERT OR REPLACE INTO ${TABLES.STOCK_ITEMS}
         (id, name, category, unit, current_quantity, min_stock_level, buying_price, selling_price, image_uri, custom_date, is_pinned, pinned_order, is_on_home, home_order, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.name,
          item.category,
          item.unit,
          item.currentQuantity,
          item.minStockLevel,
          item.buyingPrice,
          item.sellingPrice,
          item.imageUri,
          item.customDate,
          item.isPinned ? 1 : 0,
          item.pinnedOrder,
          item.isOnHome ? 1 : 0,
          item.homeOrder,
          item.createdAt,
          item.updatedAt,
        ]
      );
    }
  },

  /**
   * Pin a stock item. Maximum 3 items can be pinned.
   */
  async pinItem(id: string): Promise<boolean> {
    const db = getDatabase();

    const countResult = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.STOCK_ITEMS} WHERE is_pinned = 1`
    );
    const pinnedCount = countResult?.count ?? 0;

    if (pinnedCount >= 3) {
      return false;
    }

    const maxOrderResult = await db.getFirstAsync<{ max_order: number | null }>(
      `SELECT MAX(pinned_order) as max_order FROM ${TABLES.STOCK_ITEMS} WHERE is_pinned = 1`
    );
    const nextOrder = (maxOrderResult?.max_order ?? 0) + 1;

    await db.runAsync(
      `UPDATE ${TABLES.STOCK_ITEMS} SET is_pinned = 1, pinned_order = ?, updated_at = ? WHERE id = ?`,
      [nextOrder, Date.now(), id]
    );

    return true;
  },

  /**
   * Unpin a stock item.
   */
  async unpinItem(id: string): Promise<void> {
    const db = getDatabase();
    await db.runAsync(
      `UPDATE ${TABLES.STOCK_ITEMS} SET is_pinned = 0, pinned_order = 0, updated_at = ? WHERE id = ?`,
      [Date.now(), id]
    );
  },

  /**
   * Get count of pinned items.
   */
  async getPinnedCount(): Promise<number> {
    const db = getDatabase();
    const result = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.STOCK_ITEMS} WHERE is_pinned = 1`
    );
    return result?.count ?? 0;
  },

  /**
   * Add item to home screen. Maximum 3 items.
   */
  async addToHome(id: string): Promise<boolean> {
    const db = getDatabase();

    const countResult = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.STOCK_ITEMS} WHERE is_on_home = 1`
    );
    const homeCount = countResult?.count ?? 0;

    if (homeCount >= 4) {
      return false;
    }

    const maxOrderResult = await db.getFirstAsync<{ max_order: number | null }>(
      `SELECT MAX(home_order) as max_order FROM ${TABLES.STOCK_ITEMS} WHERE is_on_home = 1`
    );
    const nextOrder = (maxOrderResult?.max_order ?? 0) + 1;

    await db.runAsync(
      `UPDATE ${TABLES.STOCK_ITEMS} SET is_on_home = 1, home_order = ?, updated_at = ? WHERE id = ?`,
      [nextOrder, Date.now(), id]
    );

    return true;
  },

  /**
   * Remove item from home screen.
   */
  async removeFromHome(id: string): Promise<void> {
    const db = getDatabase();
    await db.runAsync(
      `UPDATE ${TABLES.STOCK_ITEMS} SET is_on_home = 0, home_order = 0, updated_at = ? WHERE id = ?`,
      [Date.now(), id]
    );
  },

  /**
   * Get items on home screen.
   */
  async getHomeItems(): Promise<StockItem[]> {
    const db = getDatabase();
    const rows = await db.getAllAsync<StockItemRow>(
      `SELECT * FROM ${TABLES.STOCK_ITEMS} WHERE is_on_home = 1 ORDER BY home_order ASC`
    );
    return rows.map(rowToStockItem);
  },

  /**
   * Get count of home items.
   */
  async getHomeCount(): Promise<number> {
    const db = getDatabase();
    const result = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.STOCK_ITEMS} WHERE is_on_home = 1`
    );
    return result?.count ?? 0;
  },
};
