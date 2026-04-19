/**
 * Stock store for managing stock items state.
 */

import { create } from 'zustand';
import {
  StockItem,
  StockItemFormData,
  StockFilters,
  DEFAULT_STOCK_FILTERS,
  withStockStatus,
} from '../types/stock';
import { StockHistory, StockHistoryWithItem } from '../types/history';
import { stockRepository } from '../database/repositories/stockRepository';
import { historyRepository } from '../database/repositories/historyRepository';
import { HistoryType } from '../types/history';

interface ProfitLossSummary {
  totalCost: number;
  totalRevenue: number;
  totalQuantityIn: number;
  totalQuantitySold: number;
  profit: number;
}

interface StockState {
  // Data
  items: StockItem[];
  lowStockItems: StockItem[];
  homeItems: StockItem[];
  recentHistory: StockHistoryWithItem[];
  allHistory: StockHistoryWithItem[];
  currentItem: StockItem | null;
  currentItemHistory: StockHistory[];
  currentItemProfitLoss: ProfitLossSummary | null;

  // Filters
  filters: StockFilters;

  // Loading states
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;

  // Stats
  totalCount: number;
  lowStockCount: number;

  // Pagination
  historyPage: number;
  historyHasMore: boolean;
  historyTotal: number;
  isLoadingMore: boolean;

  // Actions
  loadItems: () => Promise<void>;
  refreshItems: () => Promise<void>;
  loadLowStockItems: () => Promise<void>;
  loadRecentHistory: () => Promise<void>;
  loadDashboardData: (silent?: boolean) => Promise<void>;
  loadHomeItems: () => Promise<void>;
  loadAllHistory: (reset?: boolean) => Promise<void>;
  loadMoreHistory: () => Promise<void>;

  // CRUD
  createItem: (data: StockItemFormData) => Promise<StockItem>;
  updateItem: (id: string, data: Partial<StockItemFormData>) => Promise<StockItem | null>;
  deleteItem: (id: string) => Promise<boolean>;

  // Stock operations
  loadItemById: (id: string) => Promise<void>;
  loadItemHistory: (id: string) => Promise<void>;
  loadItemProfitLoss: (id: string) => Promise<void>;
  increaseStock: (id: string, quantity: number, notes?: string, pricePerUnit?: number) => Promise<void>;
  decreaseStock: (id: string, quantity: number, notes?: string, pricePerUnit?: number) => Promise<void>;

  // Pin operations
  pinItem: (id: string) => Promise<boolean>;
  unpinItem: (id: string) => Promise<void>;
  getPinnedCount: () => Promise<number>;

  // Home operations
  addToHome: (id: string) => Promise<boolean>;
  removeFromHome: (id: string) => Promise<void>;
  getHomeCount: () => Promise<number>;

  // Filters
  setFilters: (filters: Partial<StockFilters>) => void;
  resetFilters: () => void;

  // Error handling
  clearError: () => void;
}

export const useStockStore = create<StockState>((set, get) => ({
  // Initial state
  items: [],
  lowStockItems: [],
  homeItems: [],
  recentHistory: [],
  allHistory: [],
  currentItem: null,
  currentItemHistory: [],
  currentItemProfitLoss: null,
  filters: DEFAULT_STOCK_FILTERS,
  isLoading: false,
  isRefreshing: false,
  error: null,
  totalCount: 0,
  lowStockCount: 0,
  historyPage: 0,
  historyHasMore: true,
  historyTotal: 0,
  isLoadingMore: false,

  // Load all items with filters
  loadItems: async () => {
    set({ isLoading: true, error: null });
    try {
      const filters = get().filters;
      const items = await stockRepository.getAll(filters);
      const totalCount = await stockRepository.getTotalCount();
      const lowStockCount = await stockRepository.getLowStockCount();
      set({ items, totalCount, lowStockCount, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load items',
        isLoading: false,
      });
    }
  },

  // Refresh items (pull to refresh)
  refreshItems: async () => {
    set({ isRefreshing: true });
    try {
      const filters = get().filters;
      const items = await stockRepository.getAll(filters);
      const totalCount = await stockRepository.getTotalCount();
      const lowStockCount = await stockRepository.getLowStockCount();
      set({ items, totalCount, lowStockCount, isRefreshing: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to refresh items',
        isRefreshing: false,
      });
    }
  },

  // Load low stock items
  loadLowStockItems: async () => {
    try {
      const lowStockItems = await stockRepository.getLowStockItems();
      set({ lowStockItems });
    } catch (error) {
      console.error('Failed to load low stock items:', error);
    }
  },

  // Load recent history
  loadRecentHistory: async () => {
    try {
      const recentHistory = await historyRepository.getRecent(10);
      set({ recentHistory });
    } catch (error) {
      console.error('Failed to load recent history:', error);
    }
  },

  // Load all dashboard data (silent = true skips loading indicator)
  loadDashboardData: async (silent = false) => {
    if (!silent) {
      set({ isLoading: true, error: null });
    }
    try {
      const [totalCount, lowStockCount, lowStockItems, homeItems, recentHistory] =
        await Promise.all([
          stockRepository.getTotalCount(),
          stockRepository.getLowStockCount(),
          stockRepository.getLowStockItems(),
          stockRepository.getHomeItems(),
          historyRepository.getRecent(10),
        ]);
      set({
        totalCount,
        lowStockCount,
        lowStockItems,
        homeItems,
        recentHistory,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load dashboard',
        isLoading: false,
      });
    }
  },

  // Load home items
  loadHomeItems: async () => {
    try {
      const homeItems = await stockRepository.getHomeItems();
      set({ homeItems });
    } catch (error) {
      console.error('Failed to load home items:', error);
    }
  },

  // Load all history with pagination (reset = true for initial/refresh)
  loadAllHistory: async (reset = false) => {
    if (reset) {
      set({ isLoading: true, error: null, historyPage: 0, allHistory: [] });
    }
    try {
      const page = reset ? 0 : get().historyPage;
      const result = await historyRepository.getPaginated(page, 20);
      set({
        allHistory: reset ? result.data : [...get().allHistory, ...result.data],
        historyHasMore: result.hasMore,
        historyTotal: result.total,
        historyPage: page,
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load history',
        isLoading: false,
      });
    }
  },

  // Load more history (pagination)
  loadMoreHistory: async () => {
    const { isLoadingMore, historyHasMore } = get();
    if (isLoadingMore || !historyHasMore) return;

    set({ isLoadingMore: true });
    try {
      const nextPage = get().historyPage + 1;
      const result = await historyRepository.getPaginated(nextPage, 20);
      set({
        allHistory: [...get().allHistory, ...result.data],
        historyHasMore: result.hasMore,
        historyTotal: result.total,
        historyPage: nextPage,
        isLoadingMore: false,
      });
    } catch (error) {
      set({ isLoadingMore: false });
      console.error('Failed to load more history:', error);
    }
  },

  // Create item
  createItem: async (data: StockItemFormData) => {
    set({ isLoading: true, error: null });
    try {
      const item = await stockRepository.create(data);
      // Add initial stock history if quantity > 0
      if (data.currentQuantity > 0) {
        await historyRepository.create(
          item.id,
          'in',
          data.currentQuantity,
          'Initial stock',
          data.buyingPrice
        );
      }

      // Refresh items
      await get().loadItems();
      set({ isLoading: false });
      return item;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to create item',
        isLoading: false,
      });
      throw error;
    }
  },

  // Update item
  updateItem: async (id: string, data: Partial<StockItemFormData>) => {
    set({ isLoading: true, error: null });
    try {
      const item = await stockRepository.update(id, data);
      await get().loadItems();
      set({ isLoading: false, currentItem: item });
      return item;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update item',
        isLoading: false,
      });
      throw error;
    }
  },

  // Delete item
  deleteItem: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const result = await stockRepository.delete(id);
      await get().loadItems();
      set({ isLoading: false, currentItem: null });
      return result;
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to delete item',
        isLoading: false,
      });
      throw error;
    }
  },

  // Load single item
  loadItemById: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const item = await stockRepository.getById(id);
      set({ currentItem: item, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load item',
        isLoading: false,
      });
    }
  },

  // Load item history
  loadItemHistory: async (id: string) => {
    try {
      const history = await historyRepository.getByStockItemId(id);
      set({ currentItemHistory: history });
    } catch (error) {
      console.error('Failed to load item history:', error);
    }
  },

  // Load item profit/loss summary
  loadItemProfitLoss: async (id: string) => {
    try {
      const summary = await historyRepository.getProfitLossSummary(id);
      const profit = summary.totalRevenue - summary.totalCost;
      set({
        currentItemProfitLoss: {
          ...summary,
          profit,
        },
      });
    } catch (error) {
      console.error('Failed to load profit/loss summary:', error);
    }
  },

  // Increase stock
  increaseStock: async (id: string, quantity: number, notes?: string, pricePerUnit?: number) => {
    try {
      const item = await stockRepository.getById(id);
      if (!item) throw new Error('Item not found');

      const newQuantity = item.currentQuantity + quantity;
      await stockRepository.updateQuantity(id, newQuantity);
      // Use provided price or default to item's buying price
      const price = pricePerUnit ?? item.buyingPrice;
      await historyRepository.create(id, 'in', quantity, notes, price);

      // Refresh dashboard silently (no loading indicator)
      await get().loadDashboardData(true);
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to increase stock',
      });
      throw error;
    }
  },

  // Decrease stock
  decreaseStock: async (id: string, quantity: number, notes?: string, pricePerUnit?: number) => {
    try {
      const item = await stockRepository.getById(id);
      if (!item) throw new Error('Item not found');

      const newQuantity = Math.max(0, item.currentQuantity - quantity);
      await stockRepository.updateQuantity(id, newQuantity);
      // Use provided price or default to item's selling price
      const price = pricePerUnit ?? item.sellingPrice;
      await historyRepository.create(id, 'out', quantity, notes, price);

      // Refresh dashboard silently (no loading indicator)
      await get().loadDashboardData(true);
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to decrease stock',
      });
      throw error;
    }
  },

  // Set filters
  setFilters: (newFilters: Partial<StockFilters>) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
    get().loadItems();
  },

  // Reset filters
  resetFilters: () => {
    set({ filters: DEFAULT_STOCK_FILTERS });
    get().loadItems();
  },

  // Pin item
  pinItem: async (id: string) => {
    try {
      const success = await stockRepository.pinItem(id);
      if (success) {
        await get().loadItems();
      }
      return success;
    } catch (error) {
      console.error('Failed to pin item:', error);
      return false;
    }
  },

  // Unpin item
  unpinItem: async (id: string) => {
    try {
      await stockRepository.unpinItem(id);
      await get().loadItems();
    } catch (error) {
      console.error('Failed to unpin item:', error);
    }
  },

  // Get pinned count
  getPinnedCount: async () => {
    try {
      return await stockRepository.getPinnedCount();
    } catch (error) {
      console.error('Failed to get pinned count:', error);
      return 0;
    }
  },

  // Add item to home
  addToHome: async (id: string) => {
    try {
      const success = await stockRepository.addToHome(id);
      if (success) {
        await get().loadItems();
        await get().loadHomeItems();
      }
      return success;
    } catch (error) {
      console.error('Failed to add item to home:', error);
      return false;
    }
  },

  // Remove item from home
  removeFromHome: async (id: string) => {
    try {
      await stockRepository.removeFromHome(id);
      await get().loadItems();
      await get().loadHomeItems();
    } catch (error) {
      console.error('Failed to remove item from home:', error);
    }
  },

  // Get home count
  getHomeCount: async () => {
    try {
      return await stockRepository.getHomeCount();
    } catch (error) {
      console.error('Failed to get home count:', error);
      return 0;
    }
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },
}));
