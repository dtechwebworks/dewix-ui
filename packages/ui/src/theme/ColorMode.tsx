import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { darkTheme, lightTheme } from "@dewix/theme";
import { DewixThemeScope, type DewixThemeScopeProps } from "./DewixThemeScope.js";
import { resolveThemeInput, usePrefersDark, type ThemeInput } from "./resolve.js";

export type ColorMode = "light" | "dark" | "system";

export interface ColorModeContextValue {
  /** The selected mode (may be `"system"`). */
  mode: ColorMode;
  /** The mode actually applied: `"light"` or `"dark"`. */
  resolvedMode: "light" | "dark";
  setMode: (mode: ColorMode) => void;
  /** Switches between light and dark (leaves `"system"`). */
  toggle: () => void;
}

const ColorModeContext = createContext<ColorModeContextValue | null>(null);

export interface ColorModeProviderProps
  extends Omit<DewixThemeScopeProps, "theme" | "manager" | "defaultValue"> {
  /** Controlled mode. */
  mode?: ColorMode;
  /** Initial mode when uncontrolled. Defaults to `"system"`. */
  defaultMode?: ColorMode;
  onModeChange?: (mode: ColorMode) => void;
  /** Theme used for light mode. Defaults to `lightTheme`. */
  lightTheme?: ThemeInput;
  /** Theme used for dark mode. Defaults to `darkTheme`. */
  darkTheme?: ThemeInput;
  /** Persist the choice in `localStorage` under this key. */
  storageKey?: string;
  /** Also set `class="dark"`, `data-dewix-mode` and `color-scheme` on `<html>`. */
  syncDocument?: boolean;
}

function readStored(key: string | undefined): ColorMode | undefined {
  if (!key) return undefined;
  try {
    const v = window.localStorage.getItem(key);
    return v === "light" || v === "dark" || v === "system" ? v : undefined;
  } catch {
    return undefined;
  }
}

/** Light/dark/system switching with an app-wide `DewixThemeScope`. */
export function ColorModeProvider({
  mode: controlled,
  defaultMode = "system",
  onModeChange,
  lightTheme: light = lightTheme,
  darkTheme: dark = darkTheme,
  storageKey,
  syncDocument = false,
  children,
  ...rest
}: ColorModeProviderProps) {
  const [internal, setInternal] = useState<ColorMode>(defaultMode);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = readStored(storageKey);
    if (stored) setInternal(stored);
    setHydrated(true);
  }, [storageKey]);

  const mode = controlled ?? internal;
  const prefersDark = usePrefersDark(mode === "system");
  const resolvedMode: "light" | "dark" =
    mode === "system" ? (prefersDark ? "dark" : "light") : mode;

  const setMode = useCallback(
    (next: ColorMode) => {
      if (controlled === undefined) setInternal(next);
      onModeChange?.(next);
      if (storageKey) {
        try { window.localStorage.setItem(storageKey, next); } catch { /* ignore */ }
      }
    },
    [controlled, onModeChange, storageKey]
  );

  const toggle = useCallback(
    () => setMode(resolvedMode === "dark" ? "light" : "dark"),
    [resolvedMode, setMode]
  );

  useEffect(() => {
    if (!syncDocument || !hydrated) return;
    const root = document.documentElement;
    root.classList.toggle("dark", resolvedMode === "dark");
    root.setAttribute("data-dewix-mode", resolvedMode);
    root.style.colorScheme = resolvedMode;
  }, [syncDocument, hydrated, resolvedMode]);

  const value = useMemo(
    () => ({ mode, resolvedMode, setMode, toggle }),
    [mode, resolvedMode, setMode, toggle]
  );
  const chosen = resolveThemeInput(resolvedMode === "dark" ? dark : light, resolvedMode === "dark");

  return (
    <ColorModeContext.Provider value={value}>
      <DewixThemeScope theme={chosen} {...rest}>
        {children}
      </DewixThemeScope>
    </ColorModeContext.Provider>
  );
}

/** Reads and changes the mode set by the nearest `ColorModeProvider`. */
export function useColorMode(): ColorModeContextValue {
  const ctx = useContext(ColorModeContext);
  if (!ctx) {
    throw new Error("useColorMode must be used within <ColorModeProvider>.");
  }
  return ctx;
}

