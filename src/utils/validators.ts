/**
 * Validation utility functions.
 */

import { STRINGS } from '../constants/strings';

export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

/**
 * Validate required field.
 */
export const validateRequired = (value: string | undefined | null): ValidationResult => {
  if (!value || value.trim() === '') {
    return { isValid: false, error: STRINGS.errors.required };
  }
  return { isValid: true };
};

/**
 * Validate number field.
 */
export const validateNumber = (value: string | number | undefined | null): ValidationResult => {
  if (value === undefined || value === null || value === '') {
    return { isValid: false, error: STRINGS.errors.required };
  }

  const num = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(num)) {
    return { isValid: false, error: STRINGS.errors.invalidNumber };
  }

  return { isValid: true };
};

/**
 * Validate positive number.
 */
export const validatePositiveNumber = (value: string | number | undefined | null): ValidationResult => {
  const numValidation = validateNumber(value);
  if (!numValidation.isValid) {
    return numValidation;
  }

  const num = typeof value === 'string' ? parseFloat(value) : value!;
  if (num < 0) {
    return { isValid: false, error: STRINGS.errors.minValue };
  }

  return { isValid: true };
};

/**
 * Validate stock item form.
 */
export const validateStockItem = (data: {
  name?: string;
  category?: string;
  unit?: string;
  currentQuantity?: string | number;
  minStockLevel?: string | number;
}): Record<string, string> => {
  const errors: Record<string, string> = {};

  const nameResult = validateRequired(data.name);
  if (!nameResult.isValid) {
    errors.name = nameResult.error!;
  }

  const categoryResult = validateRequired(data.category);
  if (!categoryResult.isValid) {
    errors.category = categoryResult.error!;
  }

  const unitResult = validateRequired(data.unit);
  if (!unitResult.isValid) {
    errors.unit = unitResult.error!;
  }

  const quantityResult = validatePositiveNumber(data.currentQuantity);
  if (!quantityResult.isValid) {
    errors.currentQuantity = quantityResult.error!;
  }

  const minStockResult = validatePositiveNumber(data.minStockLevel);
  if (!minStockResult.isValid) {
    errors.minStockLevel = minStockResult.error!;
  }

  return errors;
};

/**
 * Check if form has errors.
 */
export const hasErrors = (errors: Record<string, string>): boolean => {
  return Object.keys(errors).length > 0;
};
