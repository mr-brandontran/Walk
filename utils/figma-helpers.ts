/**
 * Helper utilities for using Figma design tokens
 */

import { FigmaColors, FigmaSpacing, FigmaTypography, FigmaRadius, FigmaShadows } from '@/constants/figma-tokens';
import { StyleSheet, TextStyle, ViewStyle } from 'react-native';

/**
 * Quick access to Figma spacing values
 */
export const spacing = FigmaSpacing;

/**
 * Quick access to Figma colors
 */
export const colors = FigmaColors;

/**
 * Quick access to Figma typography
 */
export const typography = FigmaTypography;

/**
 * Quick access to Figma border radius
 */
export const radius = FigmaRadius;

/**
 * Create a spacing value from Figma
 */
export const s = (size: keyof typeof FigmaSpacing): number => {
  return FigmaSpacing[size];
};

/**
 * Create a color from Figma palette
 */
export const c = {
  primary: (shade: keyof typeof FigmaColors.primary) => FigmaColors.primary[shade],
  gray: (shade: keyof typeof FigmaColors.gray) => FigmaColors.gray[shade],
  text: (type: keyof typeof FigmaColors.text) => FigmaColors.text[type],
  background: (type: keyof typeof FigmaColors.background) => FigmaColors.background[type],
};

/**
 * Create typography style from Figma
 */
export const textStyle = (
  size: keyof typeof FigmaTypography.fontSize,
  weight: keyof typeof FigmaTypography.fontWeight = 'regular',
  lineHeight?: keyof typeof FigmaTypography.lineHeight
): TextStyle => {
  return {
    fontSize: FigmaTypography.fontSize[size],
    fontWeight: FigmaTypography.fontWeight[weight],
    lineHeight: lineHeight 
      ? FigmaTypography.fontSize[size] * FigmaTypography.lineHeight[lineHeight]
      : undefined,
  };
};

/**
 * Example usage:
 * 
 * const styles = StyleSheet.create({
 *   container: {
 *     padding: s('md'),           // spacing.md
 *     backgroundColor: c.background('primary'),
 *     borderRadius: radius.lg,
 *   },
 *   title: {
 *     ...textStyle('2xl', 'bold'),
 *     color: c.text('primary'),
 *   },
 * });
 */

