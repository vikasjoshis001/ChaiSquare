/**
 * Formatting utility functions.
 */

import { STRINGS } from '../constants/strings';

/**
 * Format a timestamp to a readable date string.
 */
export const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  const day = date.getDate().toString().padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

/**
 * Format a timestamp to time string.
 */
export const formatTime = (timestamp: number): string => {
  const date = new Date(timestamp);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
};

/**
 * Format a timestamp to date and time string.
 */
export const formatDateTime = (timestamp: number): string => {
  return `${formatDate(timestamp)}, ${formatTime(timestamp)}`;
};

/**
 * Format a timestamp to relative time.
 */
export const formatRelativeTime = (timestamp: number): string => {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) {
    return STRINGS.dateFormats.relative.now;
  }
  if (minutes < 60) {
    return `${minutes} ${minutes === 1 ? STRINGS.dateFormats.relative.minute : STRINGS.dateFormats.relative.minutes}`;
  }
  if (hours < 24) {
    return `${hours} ${hours === 1 ? STRINGS.dateFormats.relative.hour : STRINGS.dateFormats.relative.hours}`;
  }
  if (days === 0) {
    return STRINGS.dateFormats.relative.today;
  }
  if (days === 1) {
    return STRINGS.dateFormats.relative.yesterday;
  }
  return formatDate(timestamp);
};

/**
 * Format number with proper decimal places.
 */
export const formatNumber = (value: number, decimals = 2): string => {
  return value.toFixed(decimals);
};

/**
 * Format quantity with unit.
 */
export const formatQuantityWithUnit = (quantity: number, unit: string): string => {
  const formattedQty = Number.isInteger(quantity) ? quantity.toString() : quantity.toFixed(2);
  return `${formattedQty} ${unit}`;
};
