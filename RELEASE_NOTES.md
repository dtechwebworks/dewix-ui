# DEWIX UI v0.1.0 Release Notes

Initial public release of `@dewix/theme` and `@dewix/ui`.

## Highlights

1. **Zero-Config Consumer Styling (Tailwind Independent)**
   Install `@dewix/ui` and import `@dewix/ui/styles.css`. No Tailwind CSS installation or PostCSS setup is needed. Common Tailwind-style classes (`bg-purple-600`, `text-white`, `rounded-2xl`, `px-8`, `hover:bg-purple-700`, spacing, borders, typography, layout, opacity, and transitions) are bundled directly into the published CSS (187 KB minified / 27.4 KB gzipped).

2. **First-Class Light/Dark Mode & Custom Theming**
   Switch themes directly through props without a mandatory provider:
   ```tsx
   <DewixThemeScope mode="dark">
     <App />
   </DewixThemeScope>
   ```
   Supports controlled state updates without remounting child trees, nested scopes, portal variable inheritance, custom `theme` overrides, and optional `react-dewix` `DewixProvider` integration.

3. **Platform-Independent `@dewix/theme`**
   Zero React, DOM, Tailwind, or CSS dependencies — ready for web and future React Native integrations. Ships ESM, CJS, and TypeScript declarations.

4. **42 Production-Ready Component Directories**
   All components use consistent single-component / data-driven APIs, `dewixTheme` defaults, shared direct styling props, accessibility semantics, SSR/StrictMode safety, and React 18 & 19 peer dependency compatibility.

## Known Limitations
- Arbitrary JIT Tailwind class syntax (e.g. `bg-[#123456]`, `p-[13px]`) is not dynamically compiled at runtime. Use direct styling props (`background="#123456"`, `padding="13px"`), inline `style`, or install Tailwind CSS in your app if you need unlimited arbitrary JIT syntax.

## Manual Publishing Order
1. `pnpm --filter @dewix/theme publish --no-git-checks`
2. `pnpm --filter @dewix/ui publish --no-git-checks`
