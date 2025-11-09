/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * 
 * To integrate Figma designs:
 * 1. Extract colors from Figma using Dev Mode (Shift+D) or Inspect panel
 * 2. Update this file with your Figma color values
 * 3. Or import from figma-tokens.ts if using Figma Tokens plugin
 * 
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';
import { FigmaColors } from './figma-tokens';

// Use Figma colors or keep existing defaults
const tintColorLight = FigmaColors.primary[500] || '#0a7ea4';
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: FigmaColors.text.primary || '#11181C',
    background: FigmaColors.background.primary || '#fff',
    tint: tintColorLight,
    icon: FigmaColors.text.secondary || '#687076',
    tabIconDefault: FigmaColors.text.secondary || '#687076',
    tabIconSelected: tintColorLight,
    // Add more Figma colors as needed
    primary: FigmaColors.primary[500],
    success: FigmaColors.success,
    error: FigmaColors.error,
    warning: FigmaColors.warning,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
    // Add dark mode Figma colors
    primary: FigmaColors.primary[400],
    success: FigmaColors.success,
    error: FigmaColors.error,
    warning: FigmaColors.warning,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
