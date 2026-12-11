import { dewixTheme } from "@dewix/theme";
import type { ThemeManager } from "dewixjs";
import {
  useMemo,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode
} from "react";
import { useTheme } from "react-dewix";
import {
  themeToCssVariables,
  type DewixThemeSource
} from "../styles/css-variables.js";

export interface DewixThemeScopeProps extends HTMLAttributes<HTMLDivElement> {
  /** Explicit `@dewix/theme`, `dewixjs` `ThemeDefinition`, or `ThemeSnapshot` override for this scope. */
  theme?: DewixThemeSource;
  /** Explicit `dewixjs` `ThemeManager` instance (reuses `react-dewix` `useTheme(manager)`). */
  manager?: ThemeManager;
  children: ReactNode;
}

interface ResolvedThemeScopeProps extends HTMLAttributes<HTMLDivElement> {
  resolvedTheme: DewixThemeSource;
  children: ReactNode;
}

function ScopedThemeContainer({
  resolvedTheme,
  style,
  children,
  ...rest
}: ResolvedThemeScopeProps) {
  const cssVars = useMemo(
    () => themeToCssVariables(resolvedTheme) as CSSProperties,
    [resolvedTheme]
  );

  return (
    <div
      data-dewix-theme={resolvedTheme.name}
      data-dewix-mode={resolvedTheme.mode}
      style={{ ...cssVars, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}

function ManagedThemeScope({
  manager,
  ...rest
}: Omit<DewixThemeScopeProps, "theme">) {
  const { theme } = useTheme(manager);
  return <ScopedThemeContainer resolvedTheme={theme} {...rest} />;
}

function OptionalProviderThemeScope(
  props: Omit<DewixThemeScopeProps, "theme" | "manager">
) {
  try {
    const { theme } = useTheme();
    return <ScopedThemeContainer resolvedTheme={theme} {...props} />;
  } catch {
    return <ScopedThemeContainer resolvedTheme={dewixTheme} {...props} />;
  }
}

/**
 * Applies DEWIX semantic `--dewix-*` CSS custom properties to a scoped container.
 *
 * - With `theme`: uses the supplied theme directly without requiring a `DewixProvider`.
 * - With `manager`: subscribes to that `ThemeManager` via `react-dewix` `useTheme(manager)`.
 * - Without `theme` or `manager`: subscribes to the nearest `DewixProvider` via `useTheme()`,
 *   or falls back to `dewixTheme` if no `DewixProvider` is mounted.
 */
export function DewixThemeScope({
  theme,
  manager,
  children,
  ...rest
}: DewixThemeScopeProps) {
  if (theme !== undefined) {
    return (
      <ScopedThemeContainer resolvedTheme={theme} {...rest}>
        {children}
      </ScopedThemeContainer>
    );
  }

  if (manager !== undefined) {
    return (
      <ManagedThemeScope manager={manager} {...rest}>
        {children}
      </ManagedThemeScope>
    );
  }

  return (
    <OptionalProviderThemeScope {...rest}>
      {children}
    </OptionalProviderThemeScope>
  );
}
