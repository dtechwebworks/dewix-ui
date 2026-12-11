# @dewix/ui

React Web UI component library for the DEWIX design system. Works out of the box with the default `dewixTheme` and supports optional `DewixThemeScope` and `DewixProvider` integration.

## Installation

```bash
npm install @dewix/ui
```

### Peer Dependencies

`@dewix/ui` requires React and React DOM `^18.0.0 || ^19.0.0` in your application:

```bash
npm install react react-dom
```

Required DEWIX runtime dependencies (`@dewix/theme`, `dewixjs`, `react-dewix`, `@floating-ui/react`, `clsx`, `tailwind-merge`) are installed automatically with `@dewix/ui`.

## Quick Start

Import the compiled stylesheet once at your application entry point:

```tsx
import "@dewix/ui/styles.css";
import { Button, Input, Select, Dialog } from "@dewix/ui";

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

All components use `dewixTheme` by default without requiring a provider.

- **Scoped theme override**: Wrap any subtree in `<DewixThemeScope theme={customTheme}>` using `createTheme` or `darkTheme` from `@dewix/theme`.
- **Direct styling props**: Components support direct styling props (`color`, `background`, `borderColor`, `radius`, `padding`, `width`, `shadow`, etc.) with `style` taking final precedence.
- **Optional `react-dewix` integration**: If your app uses `<DewixProvider app={app}>`, `DewixThemeScope` automatically reads the active theme from `react-dewix` and `toDewixThemeDefinition(dewixTheme)` adapts `@dewix/theme` definitions for `createDewix`.

## Exports

- `@dewix/ui`: All components, `DewixThemeScope`, `toDewixThemeDefinition`, `themeToCssVariables`, `extractStyleProps`, `resolveStyleProps`, `cn`, and TypeScript types.
- `@dewix/ui/styles.css`: Compiled DEWIX stylesheet.
