/**
 * Stock item types and interfaces.
 */

import { CategoryId } from '../constants/categories';
import { UnitId } from '../constants/units';

export interface StockItem {
  id: string;
  name: string;
  category: CategoryId;
  unit: UnitId;
  currentQuantity: number;
  minStockLevel: number;
  buyingPrice: number;
  sellingPrice: number;
  imageUri: string | null;
  customDate: number | null;
  isPinned: boolean;
  pinnedOrder: number;
  isOnHome: boolean;
  homeOrder: number;
  createdAt: number;
  updatedAt: number;
}

export interface StockItemFormData {
  name: string;
  category: CategoryId;
  unit: UnitId;
  currentQuantity: number;
  minStockLevel: number;
  buyingPrice: number;
  sellingPrice: number;
  imageUri?: string | null;
  customDate?: number | null;
}

export interface StockItemWithStatus extends StockItem {
  isLowStock: boolean;
  isOutOfStock: boolean;
}

export type StockSortField = 'name' | 'category' | 'quantity' | 'updatedAt' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export interface StockFilters {
  search: string;
  category: CategoryId | 'all';
  showLowStockOnly: boolean;
  sortBy: StockSortField;
  sortDirection: SortDirection;
}

export const DEFAULT_STOCK_FILTERS: StockFilters = {
  search: '',
  category: 'all',
  showLowStockOnly: false,
  sortBy: 'updatedAt',
  sortDirection: 'desc',
};

export const isLowStock = (item: StockItem): boolean => {
  return item.currentQuantity <= item.minStockLevel && item.currentQuantity > 0;
};

export const isOutOfStock = (item: StockItem): boolean => {
  return item.currentQuantity <= 0;
};

export const withStockStatus = (item: StockItem): StockItemWithStatus => ({
  ...item,
  isLowStock: isLowStock(item),
  isOutOfStock: isOutOfStock(item),
});
