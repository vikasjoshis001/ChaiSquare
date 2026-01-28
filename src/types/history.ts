/**
 * Stock history types and interfaces.
 */

export type HistoryType = 'in' | 'out';

export interface StockHistory {
  id: string;
  stockItemId: string;
  type: HistoryType;
  quantity: number;
  pricePerUnit: number;
  notes: string | null;
  createdAt: number;
}

export interface StockHistoryWithItem extends StockHistory {
  itemName: string;
  itemUnit: string;
  itemImageUri: string | null;
}

export interface StockHistoryFormData {
  type: HistoryType;
  quantity: number;
  notes?: string;
}

export interface StockHistoryGroup {
  date: string;
  items: StockHistory[];
}

export const groupHistoryByDate = (
  history: StockHistory[]
): StockHistoryGroup[] => {
  const groups: Map<string, StockHistory[]> = new Map();

  history.forEach((item) => {
    const date = new Date(item.createdAt).toDateString();
    const existing = groups.get(date) || [];
    groups.set(date, [...existing, item]);
  });

  return Array.from(groups.entries()).map(([date, items]) => ({
    date,
    items,
  }));
};
