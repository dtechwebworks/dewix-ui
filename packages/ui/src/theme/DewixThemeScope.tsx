import { darkTheme, dewixTheme, lightTheme, type ThemeMode } from "@dewix/theme";
import type { ThemeManager } from "dewixjs";
import {
  createContext,
  useContext,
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
import { cn } from "../utils/cn.js";

const DewixThemeScopeContext = createContext<DewixThemeSource | null>(null);

export interface DewixThemeScopeProps extends HTMLAttributes<HTMLDivElement> {
  /** Explicit `@dewix/theme`, `dewixjs` `ThemeDefinition`, or `ThemeSnapshot` override for this scope. Takes highest precedence. */
  theme?: DewixThemeSource;
  /** Convenience theme mode selector (`"light"` or `"dark"`). Takes precedence over inherited themes and defaults. */
  mode?: ThemeMode;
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
  className,
  style,
  children,
  ...rest
}: ResolvedThemeScopeProps) {
  const cssVars = useMemo(
    () => themeToCssVariables(resolvedTheme) as CSSProperties,
    [resolvedTheme]
  );

  return (
    <DewixThemeScopeContext.Provider value={resolvedTheme}>
      <div
        data-dewix-theme={resolvedTheme.name}
        data-dewix-mode={resolvedTheme.mode}
        className={cn(resolvedTheme.mode === "dark" && "dark", className)}
        style={{ ...cssVars, ...style }}
        {...rest}
      >
        {children}
      </div>
    </DewixThemeScopeContext.Provider>
  );
}

function ManagedThemeScope({
  manager,
  ...rest
}: Omit<DewixThemeScopeProps, "theme" | "mode">) {
  const { theme } = useTheme(manager);
  return <ScopedThemeContainer resolvedTheme={theme} {...rest} />;
}

function OptionalProviderThemeScope(
  props: Omit<DewixThemeScopeProps, "theme" | "mode" | "manager">
) {
  const parentScopeTheme = useContext(DewixThemeScopeContext);
  try {
    const { theme } = useTheme();
    return <ScopedThemeContainer resolvedTheme={theme} {...props} />;
  } catch {
    return (
      <ScopedThemeContainer
        resolvedTheme={parentScopeTheme ?? dewixTheme}
        {...props}
      />
    );
  }
}

/**
 * Applies DEWIX semantic `--dewix-*` CSS custom properties to a scoped container.
 *
 * Precedence:
 * 1. Explicit `theme` prop (`DewixThemeSource`).
 * 2. Explicit `mode` prop (`"light"` → `lightTheme`, `"dark"` → `darkTheme`).
 * 3. Explicit `manager` prop (`react-dewix` `useTheme(manager)`).
 * 4. Nearest `DewixProvider` theme (when mounted).
 * 5. Nearest parent `DewixThemeScope` theme (nested scopes).
 * 6. Default `dewixTheme`.
 */
export function DewixThemeScope({
  theme,
  mode,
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

  if (mode !== undefined) {
    const modeTheme = mode === "dark" ? darkTheme : lightTheme;
    return (
      <ScopedThemeContainer resolvedTheme={modeTheme} {...rest}>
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
