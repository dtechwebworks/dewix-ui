# Changelog

All notable changes to the DEWIX UI monorepo are documented in this file.

## [0.1.0] - 2026-12-21

### Added
- **Tailwind-independent consumer utility layer** (`packages/ui/src/styles/consumer-utilities.css`) compiled directly into `@dewix/ui/styles.css` via Tailwind CSS v4 `@source inline(...)`, enabling common utility classes (`bg-purple-600`, `text-white`, `rounded-2xl`, `px-8`, `hover:bg-purple-700`, etc.) with zero consumer Tailwind setup and zero JS runtime overhead (27.4 KB gzipped).
- **`DewixThemeScope` `mode` prop** (`mode="light" | "dark"`) with nested scope inheritance via internal `DewixThemeScopeContext`, `.dark` class synchronization, and deterministic SSR/hydration-safe precedence (`theme` > `mode` > `manager` > `DewixProvider` > parent `DewixThemeScope` > `dewixTheme`).
- **Dual ESM/CJS/DTS builds** for both `@dewix/theme` and `@dewix/ui` via `tsup`, plus compiled CSS (`@dewix/ui/styles.css`).
- **Complete single-component / data-driven public API** across all 42 component directories (`Accordion`, `Autocomplete`, `Avatar`/`AvatarGroup`, `Badge`, `Breadcrumb`, `Button`, `Choice`, `ColorPicker`, `Combobox`, `CommandPalette`, `ContextMenu`, `DataTable`, `DatePicker`, `Dialog`, `Drawer`, `DropdownMenu`, `FileUpload`, `Form`, `Input`, `MegaMenu`, `MenuBar`, `Navbar`, `NumberInput`, `OTPInput`, `Pagination`, `Popover`, `Progress`, `RadioGroup`, `Rating`, `Select`, `Separator`, `Sidebar`, `Skeleton`/`SkeletonGroup`, `Slider`, `Spinner`/`SpinnerOverlay`, `Stepper`, `Switch`, `Tabs`, `Textarea`, `TimePicker`, `Toast`/`ToastProvider`, `Tooltip`).
- **Shared direct styling props** (`extractStyleProps`, `resolveStyleProps`, `DewixStyleProps`) with strict precedence: defaults → variant/size → explicit styling props → consumer `style`.
- **Release metadata & docs**: `README.md`, `LICENSE` (MIT), `publishConfig.access: "public"`, `prepublishOnly` scripts, and `CHANGELOG.md` / `RELEASE_NOTES.md`.

### Fixed
- `CommandPalette`: deferred macOS platform detection into `useEffect` to prevent SSR/client hydration mismatches.
- `Avatar`: added `role="img"` on fallback `<span>` only when an accessible name is present.
- `DataTable`: added unmount and pre-drag cleanup for active column-resize document listeners.
- `Tooltip` & `ContextMenu`: added `forwardRef` merged safely with Floating UI and child refs via `useMergeRefs`.
- `cn()`: extended `tailwind-merge` config with `dewix-none`, `dewix-xl`, `dewix-full` radius and `dewix-none`, `dewix-lg`, `dewix-xl` shadow tokens.
