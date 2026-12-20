# @dewix/ui

React Web UI component library for the DEWIX design system. Works out of the box with `dewixTheme` — no Tailwind CSS installation, PostCSS config, or mandatory provider required.

## Installation

```bash
npm install @dewix/ui
```

### Peer Dependencies

`@dewix/ui` requires React and React DOM `^18.0.0 || ^19.0.0`:

```bash
npm install react react-dom
```

Required DEWIX runtime dependencies (`@dewix/theme`, `dewixjs`, `react-dewix`, `@floating-ui/react`, `clsx`, `tailwind-merge`) are installed automatically with `@dewix/ui`.

## Quick Start

Import the compiled stylesheet once at your application entry point:

```tsx
import "@dewix/ui/styles.css";
import { Button, Input, DewixThemeScope } from "@dewix/ui";

export default function App() {
  return (
    <DewixThemeScope mode="light">
      <Input label="Email" placeholder="you@example.com" />
      <Button className="bg-purple-600 text-white rounded-2xl px-8 hover:bg-purple-700">
        Get Started
      </Button>
    </DewixThemeScope>
  );
}
```

## Tailwind Independence

`@dewix/ui/styles.css` ships with a built-in, zero-runtime, CSP-safe utility layer so consumers can pass common Tailwind-style utility classes through `className` **without installing or configuring Tailwind CSS**:

- **Colors** (`bg-*`, `text-*`, `border-*`, plus `hover:` and `focus:` variants on borders): `white`, `black`, `transparent`, `current`, and standard palettes (`slate`, `gray`, `zinc`, `neutral`, `red`, `orange`, `amber`, `yellow`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `pink`, `rose`) at shades `50`–`950`.
- **Spacing**: `p-*`, `px-*`, `py-*`, `pt-*`, `pr-*`, `pb-*`, `pl-*`, `m-*`, `mx-*`, `my-*`, `mt-*`, `mr-*`, `mb-*`, `ml-*`, `gap-*`, `gap-x-*`, `gap-y-*` (`0`–`24`).
- **Radius, borders & shadows**: `rounded-*`, `border*`, `shadow-*`.
- **Typography & layout**: `text-*`, `font-*`, `flex`, `grid`, `items-*`, `justify-*`, `w-*`, `h-*`, `opacity-*`, `cursor-*`, `transition-*`, `duration-*`.

> **Honest limitation:** Arbitrary JIT values such as `bg-[#123456]` or `p-[13px]` are not dynamically generated at runtime. Use DEWIX's direct styling props (`background="#123456"`, `padding="13px"`), consumer `style`, or install Tailwind CSS in your app if you need unlimited arbitrary JIT syntax.

## Theme Architecture (`DewixThemeScope`)

All components work with the default `dewixTheme` without a provider. Use `DewixThemeScope` to switch modes or apply custom themes:

```tsx
// Light or dark mode
<DewixThemeScope mode="dark">
  <Dashboard />
</DewixThemeScope>

// Controlled external state (updates CSS variables in place without remounting)
const [mode, setMode] = useState<"light" | "dark">("light");
<DewixThemeScope mode={mode}>
  <Button onClick={() => setMode(mode === "light" ? "dark" : "light")}>
    Toggle Theme
  </Button>
</DewixThemeScope>

// Custom theme
<DewixThemeScope theme={customTheme}>
  <Dashboard />
</DewixThemeScope>
```

### Theme Precedence

1. Explicit `theme` prop (`DewixThemeSource`).
2. Explicit `mode` prop (`"light"` → `lightTheme`, `"dark"` → `darkTheme`).
3. Explicit `manager` prop (`react-dewix` `useTheme(manager)`).
4. Nearest `DewixProvider` theme (when mounted).
5. Nearest parent `DewixThemeScope` (nested scopes).
6. Default `dewixTheme`.

## Exports

- `@dewix/ui`: All components, `DewixThemeScope`, `toDewixThemeDefinition`, `themeToCssVariables`, `extractStyleProps`, `resolveStyleProps`, `cn`, and TypeScript types.
- `@dewix/ui/styles.css`: Compiled DEWIX stylesheet with built-in consumer utility classes.
