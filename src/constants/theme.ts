/**
 * Centralized theme configuration for Chai Square app.
 * Includes colors, spacing, typography, and other design tokens.
 */

// Color palette
export const COLORS = {
  // Brand colors
  brand: {
    gold: '#C9A227',
    goldBright: '#D4AF37',
    goldDark: '#B8860B',
    brown: '#8B7355',
    brownDark: '#5D4037',
  },

  // Light mode colors
  light: {
    background: '#F8F5F2',
    backgroundSecondary: '#EFEBE7',
    surface: '#FFFFFF',
    surfaceElevated: '#FFFFFF',
    primary: '#C9A227',
    primaryDark: '#8B7355',
    primaryLight: '#E8D5A3',
    text: '#1A1A1A',
    textSecondary: '#666666',
    textTertiary: '#999999',
    textInverse: '#FFFFFF',
    border: '#E5E5E5',
    borderLight: '#F0F0F0',
    divider: '#EEEEEE',
    icon: '#666666',
    iconSecondary: '#999999',
    error: '#DC3545',
    errorLight: '#FFE5E5',
    success: '#28A745',
    successLight: '#E5FFE5',
    warning: '#FFC107',
    warningLight: '#FFF8E1',
    info: '#17A2B8',
    infoLight: '#E5F7FF',
    overlay: 'rgba(0, 0, 0, 0.5)',
    shadow: 'rgba(0, 0, 0, 0.1)',
  },

  // Dark mode colors
  dark: {
    background: '#1A1A1A',
    backgroundSecondary: '#121212',
    surface: '#2D2D2D',
    surfaceElevated: '#3D3D3D',
    primary: '#D4AF37',
    primaryDark: '#B8860B',
    primaryLight: '#4A4226',
    text: '#F5F5F5',
    textSecondary: '#A0A0A0',
    textTertiary: '#707070',
    textInverse: '#1A1A1A',
    border: '#404040',
    borderLight: '#333333',
    divider: '#333333',
    icon: '#A0A0A0',
    iconSecondary: '#707070',
    error: '#FF6B6B',
    errorLight: '#4A2020',
    success: '#51CF66',
    successLight: '#1A4A1A',
    warning: '#FFD43B',
    warningLight: '#4A4020',
    info: '#4DD0E1',
    infoLight: '#1A3A4A',
    overlay: 'rgba(0, 0, 0, 0.7)',
    shadow: 'rgba(0, 0, 0, 0.3)',
  },
} as const;

// Spacing scale (in pixels)
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
} as const;

// Border radius
export const RADIUS = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
} as const;

// Alias for RADIUS (for backward compatibility)
export const BORDER_RADIUS = RADIUS;

// Typography
export const TYPOGRAPHY = {
  fontFamily: {
    regular: 'Poppins-Regular',
    medium: 'Poppins-Medium',
    semiBold: 'Poppins-SemiBold',
    bold: 'Poppins-Bold',
  },
  fontSize: {
    xs: 10,
    sm: 12,
    base: 14,
    md: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
    '5xl': 40,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
} as const;

// Shadows
export const SHADOWS = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 16,
  },
} as const;

// Animation durations (in ms)
export const ANIMATION = {
  fast: 150,
  normal: 250,
  slow: 350,
  slower: 500,
} as const;

// Icon sizes
export const ICON_SIZES = {
  xs: 12,
  sm: 16,
  md: 20,
  base: 24,
  lg: 28,
  xl: 32,
  '2xl': 40,
  '3xl': 48,
} as const;

// Z-index layers
export const Z_INDEX = {
  base: 0,
  dropdown: 10,
  sticky: 20,
  fixed: 30,
  modalBackdrop: 40,
  modal: 50,
  popover: 60,
  tooltip: 70,
  toast: 80,
} as const;

// Theme type for light/dark modes
export type ThemeMode = 'light' | 'dark' | 'system';
export type ColorScheme = 'light' | 'dark';

// Color set type
export type ColorSet = typeof COLORS.light | typeof COLORS.dark;

// Theme interface
export interface Theme {
  colors: ColorSet;
  spacing: typeof SPACING;
  radius: typeof RADIUS;
  typography: typeof TYPOGRAPHY;
  shadows: typeof SHADOWS;
  animation: typeof ANIMATION;
  iconSizes: typeof ICON_SIZES;
  zIndex: typeof Z_INDEX;
}

// Create theme for a given color scheme
export const createTheme = (colorScheme: ColorScheme): Theme => ({
  colors: colorScheme === 'dark' ? COLORS.dark : COLORS.light,
  spacing: SPACING,
  radius: RADIUS,
  typography: TYPOGRAPHY,
  shadows: SHADOWS,
  animation: ANIMATION,
  iconSizes: ICON_SIZES,
  zIndex: Z_INDEX,
});
