/**
 * Stock item categories for Chai Square cafe.
 */

import { STRINGS } from './strings';

export type CategoryId =
  | 'tea'
  | 'dairy'
  | 'snacks'
  | 'beverages'
  | 'sweeteners'
  | 'spices'
  | 'disposables'
  | 'other';

export interface Category {
  id: CategoryId;
  label: string;
  icon: string; // MaterialCommunityIcons name
  color: string;
}

export const CATEGORIES: Category[] = [
  {
    id: 'tea',
    label: STRINGS.categories.tea,
    icon: 'tea',
    color: '#8B4513',
  },
  {
    id: 'dairy',
    label: STRINGS.categories.dairy,
    icon: 'cow',
    color: '#4A90D9',
  },
  {
    id: 'snacks',
    label: STRINGS.categories.snacks,
    icon: 'food-croissant',
    color: '#E67E22',
  },
  {
    id: 'beverages',
    label: STRINGS.categories.beverages,
    icon: 'cup',
    color: '#27AE60',
  },
  {
    id: 'sweeteners',
    label: STRINGS.categories.sweeteners,
    icon: 'cube-outline',
    color: '#F39C12',
  },
  {
    id: 'spices',
    label: STRINGS.categories.spices,
    icon: 'leaf',
    color: '#9B59B6',
  },
  {
    id: 'disposables',
    label: STRINGS.categories.disposables,
    icon: 'cup-outline',
    color: '#95A5A6',
  },
  {
    id: 'other',
    label: STRINGS.categories.other,
    icon: 'dots-horizontal',
    color: '#7F8C8D',
  },
];

export const getCategoryById = (id: CategoryId): Category | undefined => {
  return CATEGORIES.find((cat) => cat.id === id);
};

export const getCategoryLabel = (id: CategoryId): string => {
  return getCategoryById(id)?.label ?? STRINGS.categories.other;
};

export const getCategoryIcon = (id: CategoryId): string => {
  return getCategoryById(id)?.icon ?? 'dots-horizontal';
};

export const getCategoryColor = (id: CategoryId): string => {
  return getCategoryById(id)?.color ?? '#7F8C8D';
};
