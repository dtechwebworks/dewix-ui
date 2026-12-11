import { defaultBorders } from "../borders/index.js";
import { defaultBreakpoints } from "../breakpoints/index.js";
import { darkColors, dewixColors, lightColors } from "../colors/index.js";
import { defaultRadius } from "../radius/index.js";
import { darkShadows, lightShadows } from "../shadows/index.js";
import { defaultSpacing } from "../spacing/index.js";
import type { Theme, ThemeOverrides } from "../types/index.js";
import { defaultTypography } from "../typography/index.js";
import { defaultZIndex } from "../z-index/index.js";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepMerge<T extends Record<string, unknown>>(
  base: T,
  overrides?: Record<string, unknown>
): T {
  if (!overrides) {
    return { ...base };
  }

  const result: Record<string, unknown> = { ...base };
  for (const key of Object.keys(overrides)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") {
      continue;
    }
    const nextVal = overrides[key];
    if (nextVal === undefined) {
      continue;
    }
    const prevVal = result[key];
    result[key] =
      isPlainObject(prevVal) && isPlainObject(nextVal)
        ? deepMerge(prevVal, nextVal)
        : nextVal;
  }

  return result as T;
}

export const dewixTheme: Theme = {
  name: "dewix",
  mode: "light",
  colors: dewixColors,
  typography: defaultTypography,
  spacing: defaultSpacing,
  radius: defaultRadius,
  borders: defaultBorders,
  shadows: lightShadows,
  breakpoints: defaultBreakpoints,
  zIndex: defaultZIndex
};

export const lightTheme: Theme = {
  name: "light",
  mode: "light",
  colors: lightColors,
  typography: defaultTypography,
  spacing: defaultSpacing,
  radius: defaultRadius,
  borders: defaultBorders,
  shadows: lightShadows,
  breakpoints: defaultBreakpoints,
  zIndex: defaultZIndex
};

export const darkTheme: Theme = {
  name: "dark",
  mode: "dark",
  colors: darkColors,
  typography: defaultTypography,
  spacing: defaultSpacing,
  radius: defaultRadius,
  borders: defaultBorders,
  shadows: darkShadows,
  breakpoints: defaultBreakpoints,
  zIndex: defaultZIndex
};

export function createTheme(overrides: ThemeOverrides = {}): Theme {
  const base =
    overrides.mode === "dark"
      ? darkTheme
      : overrides.mode === "light"
        ? lightTheme
        : dewixTheme;
  return deepMerge(
    base as unknown as Record<string, unknown>,
    overrides as unknown as Record<string, unknown>
  ) as unknown as Theme;
}

export function extendTheme(base: Theme, overrides: ThemeOverrides): Theme {
  return deepMerge(
    base as unknown as Record<string, unknown>,
    overrides as unknown as Record<string, unknown>
  ) as unknown as Theme;
}
