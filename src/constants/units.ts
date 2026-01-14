/**
 * Unit types for stock items.
 */

import { STRINGS } from './strings';

export type UnitId = 'kg' | 'gm' | 'ltr' | 'ml' | 'pcs' | 'box' | 'pack';

export interface Unit {
  id: UnitId;
  label: string;
  shortLabel: string;
  precision: number; // Decimal places for display
}

export const UNITS: Unit[] = [
  {
    id: 'kg',
    label: STRINGS.units.kg,
    shortLabel: 'kg',
    precision: 2,
  },
  {
    id: 'gm',
    label: STRINGS.units.gm,
    shortLabel: 'gm',
    precision: 0,
  },
  {
    id: 'ltr',
    label: STRINGS.units.ltr,
    shortLabel: 'ltr',
    precision: 2,
  },
  {
    id: 'ml',
    label: STRINGS.units.ml,
    shortLabel: 'ml',
    precision: 0,
  },
  {
    id: 'pcs',
    label: STRINGS.units.pcs,
    shortLabel: 'pcs',
    precision: 0,
  },
  {
    id: 'box',
    label: STRINGS.units.box,
    shortLabel: 'box',
    precision: 0,
  },
  {
    id: 'pack',
    label: STRINGS.units.pack,
    shortLabel: 'pack',
    precision: 0,
  },
];

export const getUnitById = (id: UnitId): Unit | undefined => {
  return UNITS.find((unit) => unit.id === id);
};

export const getUnitLabel = (id: UnitId): string => {
  return getUnitById(id)?.label ?? id;
};

export const getUnitShortLabel = (id: UnitId): string => {
  return getUnitById(id)?.shortLabel ?? id;
};

export const getUnitPrecision = (id: UnitId): number => {
  return getUnitById(id)?.precision ?? 2;
};

export const formatQuantity = (quantity: number, unitId: UnitId): string => {
  const precision = getUnitPrecision(unitId);
  const shortLabel = getUnitShortLabel(unitId);
  const formattedQty = quantity.toFixed(precision);
  return `${formattedQty} ${shortLabel}`;
};
