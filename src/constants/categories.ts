/**
 * Stock item categories for Chai Square cafe.
 * Supports both default and custom categories.
 */

import { STRINGS } from './strings';

export interface Category {
  id: string;
  label: string;
  icon: string;
  color: string;
  isDefault?: boolean;
}

// Default categories (will be seeded to database on first run)
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'tea',
    label: STRINGS.categories.tea,
    icon: 'tea',
    color: '#8B4513',
    isDefault: true,
  },
  {
    id: 'dairy',
    label: STRINGS.categories.dairy,
    icon: 'cow',
    color: '#4A90D9',
    isDefault: true,
  },
  {
    id: 'snacks',
    label: STRINGS.categories.snacks,
    icon: 'food-croissant',
    color: '#E67E22',
    isDefault: true,
  },
  {
    id: 'beverages',
    label: STRINGS.categories.beverages,
    icon: 'cup',
    color: '#27AE60',
    isDefault: true,
  },
  {
    id: 'sweeteners',
    label: STRINGS.categories.sweeteners,
    icon: 'cube-outline',
    color: '#F39C12',
    isDefault: true,
  },
  {
    id: 'spices',
    label: STRINGS.categories.spices,
    icon: 'leaf',
    color: '#9B59B6',
    isDefault: true,
  },
  {
    id: 'disposables',
    label: STRINGS.categories.disposables,
    icon: 'cup-outline',
    color: '#95A5A6',
    isDefault: true,
  },
  {
    id: 'other',
    label: STRINGS.categories.other,
    icon: 'dots-horizontal',
    color: '#7F8C8D',
    isDefault: true,
  },
];

// Predefined icons for custom categories
export const CATEGORY_ICONS = [
  'tea',
  'coffee',
  'cup',
  'cup-outline',
  'glass-mug',
  'glass-mug-variant',
  'bottle-soda',
  'food',
  'food-apple',
  'food-croissant',
  'cookie',
  'cake',
  'ice-cream',
  'noodles',
  'pizza',
  'hamburger',
  'cow',
  'egg',
  'cheese',
  'bread-slice',
  'leaf',
  'flower',
  'seed',
  'cube-outline',
  'cube',
  'package-variant',
  'package',
  'basket',
  'cart',
  'shopping',
  'store',
  'fridge',
  'stove',
  'blender',
  'silverware-fork-knife',
  'bowl',
  'pot',
  'water',
  'fire',
  'thermometer',
  'timer',
  'scale',
  'tag',
  'label',
  'star',
  'heart',
  'dots-horizontal',
];

// Predefined colors for custom categories
export const CATEGORY_COLORS = [
  '#8B4513', // Brown
  '#4A90D9', // Blue
  '#E67E22', // Orange
  '#27AE60', // Green
  '#F39C12', // Yellow
  '#9B59B6', // Purple
  '#95A5A6', // Gray
  '#E74C3C', // Red
  '#1ABC9C', // Teal
  '#3498DB', // Light Blue
  '#2ECC71', // Emerald
  '#F1C40F', // Bright Yellow
  '#E91E63', // Pink
  '#673AB7', // Deep Purple
  '#00BCD4', // Cyan
  '#FF5722', // Deep Orange
];

// Helper functions to get category info (fallback for missing categories)
export const getCategoryById = (id: string, categories: Category[] = DEFAULT_CATEGORIES): Category | undefined => {
  return categories.find((cat) => cat.id === id);
};

export const getCategoryLabel = (id: string, categories: Category[] = DEFAULT_CATEGORIES): string => {
  return getCategoryById(id, categories)?.label ?? STRINGS.categories.other;
};

export const getCategoryIcon = (id: string, categories: Category[] = DEFAULT_CATEGORIES): string => {
  return getCategoryById(id, categories)?.icon ?? 'dots-horizontal';
};

export const getCategoryColor = (id: string, categories: Category[] = DEFAULT_CATEGORIES): string => {
  return getCategoryById(id, categories)?.color ?? '#7F8C8D';
};

// For backward compatibility
export type CategoryId = string;
export const CATEGORIES = DEFAULT_CATEGORIES;
