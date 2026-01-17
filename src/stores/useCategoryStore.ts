/**
 * Category store for managing categories state.
 */

import { create } from 'zustand';
import { categoryRepository, CustomCategory } from '../database/repositories/categoryRepository';
import { Category, DEFAULT_CATEGORIES } from '../constants/categories';

interface CategoryState {
  // Data
  categories: Category[];
  isLoading: boolean;
  error: string | null;

  // Actions
  loadCategories: () => Promise<void>;
  seedDefaultCategories: () => Promise<void>;
  addCategory: (data: { label: string; icon: string; color: string }) => Promise<Category>;
  updateCategory: (id: string, data: Partial<{ label: string; icon: string; color: string }>) => Promise<void>;
  deleteCategory: (id: string) => Promise<{ success: boolean; error?: string }>;
  getCategoryUsage: (id: string) => Promise<number>;
  clearError: () => void;
}

const mapCustomToCategory = (custom: CustomCategory): Category => ({
  id: custom.id,
  label: custom.label,
  icon: custom.icon,
  color: custom.color,
  isDefault: custom.isDefault,
});

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: DEFAULT_CATEGORIES,
  isLoading: false,
  error: null,

  loadCategories: async () => {
    set({ isLoading: true, error: null });
    try {
      const customCategories = await categoryRepository.getAll();
      if (customCategories.length === 0) {
        // Seed defaults if empty
        await get().seedDefaultCategories();
        return;
      }
      const categories = customCategories.map(mapCustomToCategory);
      set({ categories, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load categories',
        isLoading: false,
      });
    }
  },

  seedDefaultCategories: async () => {
    try {
      await categoryRepository.seedDefaults(DEFAULT_CATEGORIES);
      const customCategories = await categoryRepository.getAll();
      const categories = customCategories.map(mapCustomToCategory);
      set({ categories, isLoading: false });
    } catch (error) {
      console.error('Failed to seed default categories:', error);
      set({ categories: DEFAULT_CATEGORIES, isLoading: false });
    }
  },

  addCategory: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const newCategory = await categoryRepository.create(data);
      const category = mapCustomToCategory(newCategory);
      // Reload all categories to ensure consistency
      const allCategories = await categoryRepository.getAll();
      set({
        categories: allCategories.map(mapCustomToCategory),
        isLoading: false,
      });
      return category;
    } catch (error) {
      console.error('Failed to add category:', error);
      set({
        error: error instanceof Error ? error.message : 'Failed to add category',
        isLoading: false,
      });
      throw error;
    }
  },

  updateCategory: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await categoryRepository.update(id, data);
      if (updated) {
        const category = mapCustomToCategory(updated);
        set((state) => ({
          categories: state.categories.map((c) => (c.id === id ? category : c)),
          isLoading: false,
        }));
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to update category',
        isLoading: false,
      });
      throw error;
    }
  },

  deleteCategory: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const result = await categoryRepository.delete(id);
      if (result.success) {
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
          isLoading: false,
        }));
      } else {
        set({ isLoading: false, error: result.error });
      }
      return result;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to delete category';
      set({ error: errorMsg, isLoading: false });
      return { success: false, error: errorMsg };
    }
  },

  getCategoryUsage: async (id) => {
    return categoryRepository.isInUse(id);
  },

  clearError: () => {
    set({ error: null });
  },
}));
