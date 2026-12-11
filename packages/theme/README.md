# @dewix/theme

Platform-independent design tokens, theme presets, and theme creation utilities for DEWIX UI. Zero React, DOM, or CSS runtime dependencies.

## Installation

```bash
npm install @dewix/theme
```

## Usage

```ts
import {
  dewixTheme,
  lightTheme,
  darkTheme,
  createTheme,
  extendTheme,
} from "@dewix/theme";

const customTheme = createTheme({
  name: "brand",
  colors: {
    primary: "#7c3aed",
    primaryForeground: "#ffffff",
  },
});

const darkBrand = extendTheme(darkTheme, {
  name: "brand-dark",
  colors: {
    primary: "#a78bfa",
  },
});
```

## Exports

- **Presets**: `dewixTheme` (default brand theme), `lightTheme`, `darkTheme`
- **Helpers**: `createTheme`, `extendTheme`
- **Token scales**: `dewixColors`, `lightColors`, `darkColors`, `defaultTypography`, `defaultSpacing`, `defaultRadius`, `defaultBorders`, `lightShadows`, `darkShadows`, `defaultBreakpoints`, `defaultZIndex`
- **Types**: `Theme`, `ThemeOverrides`, `ThemeMode`, `ThemeColors`, `ThemeTypography`, `ThemeSpacing`, `ThemeRadius`, `ThemeBorders`, `ThemeShadows`, `ThemeBreakpoints`, `ThemeZIndex`
