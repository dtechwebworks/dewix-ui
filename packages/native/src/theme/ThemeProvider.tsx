import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useColorScheme } from "react-native";
import {
  darkTheme,
  lightTheme,
  type Theme,
  type ThemeMode,
} from "@dewix/theme";

export type ColorMode = ThemeMode | "system";

export interface DewixThemeContextValue {
  theme: Theme;
  mode: ColorMode;
  resolvedMode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ColorMode) => void;
}

const DewixThemeContext = createContext<DewixThemeContextValue | null>(null);

export interface DewixNativeProviderProps {
  children: ReactNode;
  initialMode?: ColorMode;
  mode?: ColorMode;
  light?: Theme;
  dark?: Theme;
}

export function DewixNativeProvider({
  children,
  initialMode = "system",
  mode: controlledMode,
  light = lightTheme,
  dark = darkTheme,
}: DewixNativeProviderProps) {
  const systemScheme = useColorScheme();
  const [internalMode, setInternalMode] = useState<ColorMode>(initialMode);
  const mode = controlledMode ?? internalMode;

  const value = useMemo<DewixThemeContextValue>(() => {
    const resolvedMode: ThemeMode =
      mode === "system" ? (systemScheme === "dark" ? "dark" : "light") : mode;
    const isDark = resolvedMode === "dark";

    return {
      theme: isDark ? dark : light,
      mode,
      resolvedMode,
      isDark,
      setMode: setInternalMode,
    };
  }, [mode, systemScheme, light, dark]);

  return (
    <DewixThemeContext.Provider value={value}>
      {children}
    </DewixThemeContext.Provider>
  );
}

export function useDewixTheme(
  override?: ThemeMode | Theme
): DewixThemeContextValue {
  const ctx = useContext(DewixThemeContext);
  const systemScheme = useColorScheme();

  if (override && typeof override === "object") {
    return {
      theme: override,
      mode: override.mode,
      resolvedMode: override.mode,
      isDark: override.mode === "dark",
      setMode: ctx?.setMode ?? (() => {}),
    };
  }

  if (ctx && !override) {
    return ctx;
  }

  const resolvedMode: ThemeMode =
    override ?? (systemScheme === "dark" ? "dark" : "light");
  const isDark = resolvedMode === "dark";

  return {
    theme: isDark ? darkTheme : lightTheme,
    mode: override ?? "system",
    resolvedMode,
    isDark,
    setMode: ctx?.setMode ?? (() => {}),
  };
}