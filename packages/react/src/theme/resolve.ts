import { dewixTheme, getTheme, type ThemeName } from "@dewix/theme";
import { useSyncExternalStore } from "react";
import type { DewixThemeSource } from "../styles/css-variables.js";

/**
 * Everything the `theme` prop accepts: a theme object (`@dewix/theme` `Theme`,
 * `dewixjs` `ThemeDefinition` or `react-dewix` `ThemeSnapshot`), a registered theme
 * name (`"light"`, `"dark"`, `"dewix"`, or one added with `registerTheme`), or
 * `"system"` to follow the operating system's light/dark preference.
 */
export type ThemeInput = DewixThemeSource | ThemeName | "system";

const QUERY = "(prefers-color-scheme: dark)";

function subscribe(enabled: boolean) {
  return (onChange: () => void) => {
    if (!enabled || typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return () => {};
    }
    const mq = window.matchMedia(QUERY);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  };
}

function getSnapshot(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(QUERY).matches
  );
}

/** `true` when the OS prefers dark. Only subscribes while `enabled`. SSR-safe (`false`). */
export function usePrefersDark(enabled = true): boolean {
  return useSyncExternalStore(subscribe(enabled), getSnapshot, () => false);
}

/** Resolves a `ThemeInput` to a theme object. Unknown names fall back to `dewixTheme`. */
export function resolveThemeInput(
  input: ThemeInput,
  prefersDark: boolean
): DewixThemeSource {
  if (typeof input !== "string") {
    return input;
  }
  const name = input === "system" ? (prefersDark ? "dark" : "light") : input;
  const found = getTheme(name);
  if (!found) {
    if (typeof console !== "undefined") {
      console.warn(`[@dewix/react] Unknown theme "${input}". Falling back to "dewix". Register it with registerTheme().`);
    }
    return dewixTheme;
  }
  return found;
}
