# Changelog

## 0.2.0

### @dewix/ui
- **Every component now accepts a `theme` prop** (theme object, registered name, or `"system"`), including its portaled overlays.
- `ColorModeProvider` and `useColorMode` for app-wide light / dark / system, with optional persistence and `<html>` sync.
- `DewixThemeScope` accepts theme names and `"system"`.
- `withTheme`, `ThemedPortal`, `usePrefersDark`, `resolveThemeInput` exported.
- **Fix:** dark mode now applies to utility classes. Tailwind `@theme` is `inline`, so scoped and nested themes reach `bg-*`, `text-*`, `border-*`.
- **Fix:** portaled overlays receive the complete scope theme; dark theme matches by mode as well as by name.

### @dewix/theme
- Theme registry: `registerTheme`, `unregisterTheme`, `getTheme`, `hasTheme`, `listThemes`.
- `createLightTheme`, `createDarkTheme`, `isDarkTheme`, `oppositeMode`, `ThemeName`.
