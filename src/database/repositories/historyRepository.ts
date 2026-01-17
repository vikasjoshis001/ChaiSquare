/**
 * Stock history repository - handles all database operations for stock history.
 */

import { getDatabase } from '../index';
import { generateUUID } from '../../utils/uuid';
import { TABLES } from '../schema';
import { StockHistory, HistoryType, StockHistoryWithItem } from '../../types/history';

interface HistoryRow {
  id: string;
  stock_item_id: string;
  type: string;
  quantity: number;
  notes: string | null;
  created_at: number;
}

interface HistoryWithItemRow extends HistoryRow {
  item_name: string;
  item_unit: string;
  item_image_uri: string | null;
}

const rowToHistory = (row: HistoryRow): StockHistory => ({
  id: row.id,
  stockItemId: row.stock_item_id,
  type: row.type as HistoryType,
  quantity: row.quantity,
  notes: row.notes,
  createdAt: row.created_at,
});

const rowToHistoryWithItem = (row: HistoryWithItemRow): StockHistoryWithItem => ({
  ...rowToHistory(row),
  itemName: row.item_name,
  itemUnit: row.item_unit,
  itemImageUri: row.item_image_uri,
});

export const historyRepository = {
  /**
   * Create a new history entry.
   */
  async create(
    stockItemId: string,
    type: HistoryType,
    quantity: number,
    notes?: string
  ): Promise<StockHistory> {
    const db = getDatabase();
    const now = Date.now();
    const id = generateUUID();

    await db.runAsync(
      `INSERT INTO ${TABLES.STOCK_HISTORY}
       (id, stock_item_id, type, quantity, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, stockItemId, type, quantity, notes ?? null, now]
    );

    return {
      id,
      stockItemId,
      type,
      quantity,
      notes: notes ?? null,
      createdAt: now,
    };
  },

  /**
   * Get history for a specific stock item.
   */
  async getByStockItemId(stockItemId: string, limit = 50): Promise<StockHistory[]> {
    const db = getDatabase();
    const rows = await db.getAllAsync<HistoryRow>(
      `SELECT * FROM ${TABLES.STOCK_HISTORY}
       WHERE stock_item_id = ?
       ORDER BY created_at DESC
       LIMIT ?`,
      [stockItemId, limit]
    );
    return rows.map(rowToHistory);
  },

  /**
   * Get recent history across all items.
   */
  async getRecent(limit = 20): Promise<StockHistoryWithItem[]> {
    const db = getDatabase();
    const rows = await db.getAllAsync<HistoryWithItemRow>(
      `SELECT h.*, i.name as item_name, i.unit as item_unit, i.image_uri as item_image_uri
       FROM ${TABLES.STOCK_HISTORY} h
       JOIN ${TABLES.STOCK_ITEMS} i ON h.stock_item_id = i.id
       ORDER BY h.created_at DESC
       LIMIT ?`,
      [limit]
    );
    return rows.map(rowToHistoryWithItem);
  },

  /**
   * Get paginated history across all items.
   */
  async getPaginated(page = 0, pageSize = 20): Promise<{
    data: StockHistoryWithItem[];
    hasMore: boolean;
    total: number;
  }> {
    const db = getDatabase();
    const offset = page * pageSize;

    const [rows, countResult] = await Promise.all([
      db.getAllAsync<HistoryWithItemRow>(
        `SELECT h.*, i.name as item_name, i.unit as item_unit, i.image_uri as item_image_uri
         FROM ${TABLES.STOCK_HISTORY} h
         JOIN ${TABLES.STOCK_ITEMS} i ON h.stock_item_id = i.id
         ORDER BY h.created_at DESC
         LIMIT ? OFFSET ?`,
        [pageSize, offset]
      ),
      db.getFirstAsync<{ count: number }>(
        `SELECT COUNT(*) as count FROM ${TABLES.STOCK_HISTORY}`
      ),
    ]);

    const total = countResult?.count ?? 0;
    const data = rows.map(rowToHistoryWithItem);
    const hasMore = offset + data.length < total;

    return { data, hasMore, total };
  },

  /**
   * Get all history for a date range.
   */
  async getByDateRange(
    startDate: number,
    endDate: number
  ): Promise<StockHistoryWithItem[]> {
    const db = getDatabase();
    const rows = await db.getAllAsync<HistoryWithItemRow>(
      `SELECT h.*, i.name as item_name, i.unit as item_unit, i.image_uri as item_image_uri
       FROM ${TABLES.STOCK_HISTORY} h
       JOIN ${TABLES.STOCK_ITEMS} i ON h.stock_item_id = i.id
       WHERE h.created_at BETWEEN ? AND ?
       ORDER BY h.created_at DESC`,
      [startDate, endDate]
    );
    return rows.map(rowToHistoryWithItem);
  },

  /**
   * Delete history entries for a stock item.
   */
  async deleteByStockItemId(stockItemId: string): Promise<number> {
    const db = getDatabase();
    const result = await db.runAsync(
      `DELETE FROM ${TABLES.STOCK_HISTORY} WHERE stock_item_id = ?`,
      [stockItemId]
    );
    return result.changes;
  },

  /**
   * Get history count for a stock item.
   */
  async getCountByStockItemId(stockItemId: string): Promise<number> {
    const db = getDatabase();
    const result = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.STOCK_HISTORY}
       WHERE stock_item_id = ?`,
      [stockItemId]
    );
    return result?.count ?? 0;
  },

  /**
   * Get total history count.
   */
  async getTotalCount(): Promise<number> {
    const db = getDatabase();
    const result = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${TABLES.STOCK_HISTORY}`
    );
    return result?.count ?? 0;
  },

  /**
   * Get all history for backup.
   */
  async getAllForBackup(): Promise<StockHistory[]> {
    const db = getDatabase();
    const rows = await db.getAllAsync<HistoryRow>(
      `SELECT * FROM ${TABLES.STOCK_HISTORY} ORDER BY created_at ASC`
    );
    return rows.map(rowToHistory);
  },

  /**
   * Bulk insert history entries (for restore).
   */
  async bulkInsert(entries: StockHistory[]): Promise<void> {
    const db = getDatabase();

    for (const entry of entries) {
      await db.runAsync(
        `INSERT OR REPLACE INTO ${TABLES.STOCK_HISTORY}
         (id, stock_item_id, type, quantity, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          entry.id,
          entry.stockItemId,
          entry.type,
          entry.quantity,
          entry.notes,
          entry.createdAt,
        ]
      );
    }
  },

  /**
   * Clear all history.
   */
  async clearAll(): Promise<void> {
    const db = getDatabase();
    await db.runAsync(`DELETE FROM ${TABLES.STOCK_HISTORY}`);
  },
};
