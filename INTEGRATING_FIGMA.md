# Integrating Figma Designs into Walkify

This guide explains how to integrate your Figma designs into the React Native app.

## Quick Start

### 1. Extract Values from Figma

**Using Figma Dev Mode (Recommended):**
1. Open your Figma file
2. Press `Shift + D` to enter Dev Mode
3. Select any element
4. In the right panel, you'll see:
   - **Colors**: Copy hex codes (e.g., `#007AFF`)
   - **Spacing**: Copy px values (e.g., `24px` → use `24`)
   - **Typography**: Copy font-size, font-weight, line-height
   - **Border Radius**: Copy px values
   - **Shadows**: Copy shadow properties

### 2. Update Design Tokens

Edit `constants/figma-tokens.ts` with your Figma values:

```typescript
export const FigmaColors = {
  primary: {
    500: '#007AFF',  // Paste from Figma
  },
  // ... add more colors
};

export const FigmaSpacing = {
  md: 16,  // From Figma padding/margin values
  lg: 24,  // From Figma
};
```

### 3. Use in Components

**Option A: Direct Import**
```tsx
import { FigmaColors, FigmaSpacing } from '@/constants/figma-tokens';

const styles = StyleSheet.create({
  container: {
    padding: FigmaSpacing.lg,
    backgroundColor: FigmaColors.background.primary,
  },
});
```

**Option B: Using Helpers** (Recommended)
```tsx
import { s, c, textStyle, radius } from '@/utils/figma-helpers';

const styles = StyleSheet.create({
  container: {
    padding: s('lg'),                    // spacing.lg
    backgroundColor: c.background('primary'),
    borderRadius: radius.md,
  },
  title: {
    ...textStyle('2xl', 'bold'),         // fontSize + fontWeight
    color: c.text('primary'),
  },
});
```

## Methods

### Method 1: Manual Extraction (Best for React Native)

**Steps:**
1. Open Figma → Press `Shift + D` (Dev Mode)
2. Select elements → Copy values from Inspect panel
3. Update `constants/figma-tokens.ts`
4. Use tokens in components

**Example - Extracting from Auth Screen:**
- Background color: `#F5F5F5` → Add to `FigmaColors.background.secondary`
- Button color: `#007AFF` → Add to `FigmaColors.primary[500]`
- Button padding: `16px` → Add to `FigmaSpacing.md`
- Text size: `18px` → Add to `FigmaTypography.fontSize.lg`

### Method 2: Figma Tokens Plugin

1. Install: https://www.figma.com/community/plugin/843461159747178946/Figma-Tokens
2. Define tokens in Figma
3. Export as JSON
4. Import into `constants/figma-tokens.ts`

### Method 3: Figma to Code Plugins

**React Native Plugin:**
- https://www.figma.com/community/plugin/1126074476502507636/React-Native-Figma
- Exports React Native components directly

**Figma to React Native:**
- https://www.figma.com/community/plugin/888356646278934516/Figma-to-React-Native
- Generates code from designs

## Complete Example

Let's say your Figma auth screen has:

**Colors:**
- Background: `#FFFFFF`
- Primary button: `#007AFF`
- Text: `#000000`

**Spacing:**
- Container padding: `24px`
- Input spacing: `16px`

**Typography:**
- Title: `32px, Bold`
- Body: `16px, Regular`

**Update `constants/figma-tokens.ts`:**
```typescript
export const FigmaColors = {
  primary: {
    500: '#007AFF',  // Your button color
  },
  text: {
    primary: '#000000',  // Your text color
  },
  background: {
    primary: '#FFFFFF',  // Your background
  },
};

export const FigmaSpacing = {
  md: 16,
  lg: 24,
};

export const FigmaTypography = {
  fontSize: {
    base: 16,
    '2xl': 32,
  },
  fontWeight: {
    regular: '400',
    bold: '700',
  },
};
```

**Update `app/auth.tsx`:**
```tsx
import { s, c, textStyle } from '@/utils/figma-helpers';

const styles = StyleSheet.create({
  container: {
    padding: s('lg'),  // 24px from Figma
    backgroundColor: c.background('primary'),
  },
  title: {
    ...textStyle('2xl', 'bold'),  // 32px, bold from Figma
    color: c.text('primary'),
  },
  input: {
    marginBottom: s('md'),  // 16px spacing from Figma
  },
  button: {
    backgroundColor: c.primary(500),  // #007AFF from Figma
    padding: s('md'),
  },
});
```

## Converting Figma Values

### Colors
- Hex codes: Use directly (`#007AFF` → `'#007AFF'`)
- RGB: Convert to hex or use `rgba()`

### Spacing
- `px` values: Use directly (`24px` → `24`)
- `rem/em`: Convert to px first
- `%`: Use `Dimensions` API or flex

### Typography
- Font size: `px` → same number (`18px` → `18`)
- Font weight: Use numeric values (`400`, `600`, `700`)
- Line height: Can be ratio (`1.5`) or px value

### Shadows
Copy shadow properties from Figma:
- Shadow color: hex code
- X, Y offset: numbers
- Blur: number
- Spread: number

## Tips

1. **Start with Core Tokens**: Extract colors, spacing, typography first
2. **Use Dev Mode**: Most accurate way to get values
3. **Create a System**: Organize tokens by category (colors, spacing, etc.)
4. **Test on Device**: Figma preview ≠ actual device rendering
5. **Platform Differences**: iOS and Android may render differently
6. **Responsive**: Use `Dimensions` API for screen-based sizing

## File Structure

```
constants/
├── theme.ts           # Main theme (uses Figma tokens)
├── figma-tokens.ts    # Design tokens from Figma
utils/
└── figma-helpers.ts   # Helper functions for easy access
```

## Next Steps

1. Open your Figma file
2. Extract colors, spacing, typography
3. Update `constants/figma-tokens.ts`
4. Use tokens in your components
5. Test on device

For detailed examples, see the updated `constants/figma-tokens.ts` file!
