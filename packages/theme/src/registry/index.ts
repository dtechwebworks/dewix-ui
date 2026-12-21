import { darkTheme, dewixTheme, lightTheme, createTheme } from "../themes/index.js";
import type { Theme, ThemeMode, ThemeOverrides } from "../types/index.js";

/** Names of the built-in themes. */
export type BuiltInThemeName = "dewix" | "light" | "dark";

/** A built-in theme name, or any name added with `registerTheme`. */
export type ThemeName = BuiltInThemeName | (string & {});

const registry = new Map<string, Theme>([
  ["dewix", dewixTheme],
  ["light", lightTheme],
  ["dark", darkTheme]
]);

/** Registers (or replaces) a named theme so it can be referenced as `theme="name"`. */
export function registerTheme(theme: Theme, name: string = theme.name): Theme {
  registry.set(name, theme);
  return theme;
}

/** Removes a custom theme. Built-in themes cannot be removed. Returns whether something was removed. */
export function unregisterTheme(name: string): boolean {
  if (name === "dewix" || name === "light" || name === "dark") {
    return false;
  }
  return registry.delete(name);
}

/** Looks up a theme by name. Returns `undefined` for unknown names. */
export function getTheme(name: ThemeName): Theme | undefined {
  return registry.get(name);
}

/** Whether a theme with this name is registered. */
export function hasTheme(name: string): boolean {
  return registry.has(name);
}

/** Names of all registered themes. */
export function listThemes(): string[] {
  return Array.from(registry.keys());
}

/** Whether a theme is a dark theme. */
export function isDarkTheme(theme: Pick<Theme, "mode">): boolean {
  return theme.mode === "dark";
}

/** The opposite mode. */
export function oppositeMode(mode: ThemeMode): ThemeMode {
  return mode === "dark" ? "light" : "dark";
}

/** Creates a light theme (blue light palette) with optional overrides. */
export function createLightTheme(overrides: Omit<ThemeOverrides, "mode"> = {}): Theme {
  return createTheme({ name: "custom-light", ...overrides, mode: "light" });
}

/** Creates a dark theme with optional overrides. */
export function createDarkTheme(overrides: Omit<ThemeOverrides, "mode"> = {}): Theme {
  return createTheme({ name: "custom-dark", ...overrides, mode: "dark" });
}
