# @dewix/react

React Web UI component library for the DEWIX design system. Works out of the box with the default `dewixTheme` and supports optional `DewixThemeScope` and `DewixProvider` integration.

## Installation

```bash
npm install @dewix/react
```

### Peer Dependencies

`@dewix/react` requires React and React DOM `^18.0.0 || ^19.0.0` in your application:

```bash
npm install react react-dom
```

Required DEWIX runtime dependencies (`@dewix/theme`, `dewixjs`, `react-dewix`, `@floating-ui/react`, `clsx`, `tailwind-merge`) are installed automatically with `@dewix/react`.

## Quick Start

Import the compiled stylesheet once at your application entry point:

```tsx
import "@dewix/react/styles.css";
import { Button, Input, Select, Dialog } from "@dewix/react";

export function App() {
  return (
    <div>
      <Input label="Email" placeholder="you@example.com" />
      <Button variant="primary">Continue</Button>
    </div>
  );
}
```

## Theming

Every component accepts a `theme` prop. Omit it to inherit the nearest scope (or the default `dewixTheme`).

```tsx
import { darkTheme } from "@dewix/theme";
import { Button, Select } from "@dewix/react";

<Button theme="dark">Dark button</Button>
<Button theme={darkTheme}>Same, with a theme object</Button>
<Select theme="system" label="Plan" options={plans} />   {/* follows the OS */}
```

`theme` accepts:

| Value | Meaning |
|---|---|
| `"light"` · `"dark"` · `"dewix"` | Built-in themes |
| any name passed to `registerTheme(theme)` | Your own named theme |
| `"system"` | Light or dark following `prefers-color-scheme`, live |
| a theme object | `@dewix/theme` `Theme`, `dewixjs` `ThemeDefinition`, or `react-dewix` `ThemeSnapshot` |

The theme also applies to everything the component renders in a portal (menus, dialogs, tooltips, pickers). With no `theme`, no extra element is rendered; with one, the component is wrapped in a layout-neutral (`display: contents`) scope.

### Custom themes

```tsx
import { createTheme, registerTheme } from "@dewix/theme";

registerTheme(createTheme({ name: "midnight", mode: "dark", colors: { primary: "#a78bfa" } }));

<Button theme="midnight">Midnight</Button>
```

### App-wide light / dark / system

```tsx
import { ColorModeProvider, useColorMode, Button } from "@dewix/react";

<ColorModeProvider defaultMode="system" storageKey="color-mode" syncDocument>
  <App />
</ColorModeProvider>

function ThemeToggle() {
  const { mode, resolvedMode, setMode, toggle } = useColorMode();
  return <Button onClick={toggle}>{resolvedMode}</Button>;
}
```

`ColorModeProvider` props: `mode`, `defaultMode`, `onModeChange`, `lightTheme`, `darkTheme`, `storageKey`, `syncDocument` (also sets `class="dark"`, `data-dewix-mode` and `color-scheme` on `<html>`), plus any `DewixThemeScope` prop.

### Scopes

`<DewixThemeScope theme={...}>` themes a whole subtree and accepts the same `theme` values, or a `manager` (`dewixjs` `ThemeManager`). It sets `color-scheme`, a background and a text color as low-priority base styles, so a `className` such as `bg-transparent` still wins. CSS-only dark mode also works: put `class="dark"`, `data-dewix-theme="dark"` or `data-dewix-mode="dark"` on `<html>`.

### Style props

Components support direct styling props (`color`, `background`, `borderColor`, `radius`, `padding`, `width`, `shadow`, …) with `style` taking final precedence. Theme tokens are CSS variables: `var(--dewix-color-primary)`, `var(--dewix-radius-md)`, …

## Exports

- `@dewix/react`: All components, `DewixThemeScope`, `ColorModeProvider`, `useColorMode`, `withTheme`, `ThemedPortal`, `usePrefersDark`, `toDewixThemeDefinition`, `themeToCssVariables`, `extractStyleProps`, `resolveStyleProps`, `cn`, and TypeScript types.
- `@dewix/react/styles.css`: Compiled DEWIX stylesheet.
