import { FloatingPortal } from "@floating-ui/react";
import type { ComponentProps } from "react";
import { useDewixScope } from "./scope-context.js";

/**
 * Drop-in replacement for floating-ui's `FloatingPortal`.
 *
 * A portal mounts its children under `document.body`, which is outside any
 * `DewixThemeScope` element, so CSS variables set on that element (e.g. a dark theme)
 * would not reach overlays. When rendered inside a scope, this re-applies the scope's
 * theme to the portaled subtree using a layout-neutral `display: contents` wrapper.
 * Outside a scope it renders exactly like `FloatingPortal`.
 */
export function ThemedPortal({
  children,
  ...props
}: ComponentProps<typeof FloatingPortal>) {
  const scope = useDewixScope();

  if (!scope) {
    return <FloatingPortal {...props}>{children}</FloatingPortal>;
  }

  return (
    <FloatingPortal {...props}>
      <div
        data-dewix-portal=""
        data-dewix-theme={scope.name}
        data-dewix-mode={scope.mode}
        style={{
          ...scope.cssVars,
          display: "contents",
          colorScheme: scope.mode === "dark" ? "dark" : "light",
          color: "var(--dewix-color-text)"
        }}
      >
        {children}
      </div>
    </FloatingPortal>
  );
}
