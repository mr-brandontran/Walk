/**
 * Figma Design Tokens
 * 
 * This file should be updated with values from your Figma design.
 * 
 * How to extract from Figma:
 * 1. Open your Figma file
 * 2. Select a component/element
 * 3. Use Dev Mode (Shift+D) or Inspect panel
 * 4. Copy colors, spacing, typography values
 * 5. Update this file with those values
 * 
 * Or use Figma Tokens plugin:
 * https://www.figma.com/community/plugin/843461159747178946/Figma-Tokens
 */

// Colors from Figma (replace with your actual Figma colors)
export const FigmaColors = {
  // Primary colors
  primary: {
    50: '#E6F4FE',   // Lightest
    100: '#B3E0FC',
    200: '#80CCFA',
    300: '#4DB8F8',
    400: '#1AA4F6',
    500: '#0a7ea4',  // Main brand color
    600: '#086888',
    700: '#06526C',
    800: '#043C50',
    900: '#022634',  // Darkest
  },
  
  // Semantic colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  
  // Neutral colors
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
  
  // Text colors
  text: {
    primary: '#11181C',
    secondary: '#687076',
    tertiary: '#9BA1A6',
    inverse: '#FFFFFF',
  },
  
  // Background colors
  background: {
    primary: '#FFFFFF',
    secondary: '#F9FAFB',
    tertiary: '#F3F4F6',
  },
};

// Spacing scale from Figma (typically 4px or 8px base)
export const FigmaSpacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

// Border radius from Figma
export const FigmaRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

// Typography from Figma
export const FigmaTypography = {
  // Font families (update with your Figma fonts)
  fontFamily: {
    regular: 'System', // Replace with your Figma font
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  
  // Font sizes
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    '2xl': 24,
    '3xl': 30,
    '4xl': 36,
  },
  
  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
  
  // Font weights
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
};

// Shadows from Figma
export const FigmaShadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
};

