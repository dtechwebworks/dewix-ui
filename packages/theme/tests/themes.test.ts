import { describe, expect, it } from "vitest";
import {
  createTheme,
  darkTheme,
  dewixTheme,
  extendTheme,
  lightTheme
} from "../src/index.js";

describe("@dewix/theme", () => {
  it("exports dewixTheme with the monochromatic DEWIX brand identity", () => {
    expect(dewixTheme.name).toBe("dewix");
    expect(dewixTheme.mode).toBe("light");
    expect(dewixTheme.colors.primary).toBe("#000000");
    expect(dewixTheme.colors.primaryForeground).toBe("#ffffff");
    expect(dewixTheme.colors.background).toBe("#ffffff");
    expect(dewixTheme.colors.text).toBe("#0f172b");
    expect(dewixTheme.colors.textMuted).toBe("#475569");
  });

  it("preserves lightTheme and darkTheme exports", () => {
    expect(lightTheme.name).toBe("light");
    expect(lightTheme.mode).toBe("light");
    expect(lightTheme.colors.primary).toBe("#2563eb");

    expect(darkTheme.name).toBe("dark");
    expect(darkTheme.mode).toBe("dark");
    expect(darkTheme.colors.primary).toBe("#3b82f6");
  });

  it("uses dewixTheme by default in createTheme() when mode is omitted and respects explicit modes", () => {
    const brandCustom = createTheme({
      name: "brand-custom",
      colors: { accent: "#111827" }
    });
    expect(brandCustom.name).toBe("brand-custom");
    expect(brandCustom.mode).toBe("light");
    expect(brandCustom.colors.primary).toBe("#000000");
    expect(brandCustom.colors.accent).toBe("#111827");

    const lightCustom = createTheme({ name: "ocean", mode: "light" });
    expect(lightCustom.colors.primary).toBe("#2563eb");

    const darkCustom = createTheme({ name: "midnight", mode: "dark" });
    expect(darkCustom.colors.primary).toBe("#3b82f6");

    const extended = extendTheme(dewixTheme, {
      name: "dewix-extended",
      spacing: { md: 20 }
    });
    expect(extended.colors.primary).toBe("#000000");
    expect(extended.spacing.md).toBe(20);
    expect(dewixTheme.spacing.md).toBe(16);
  });
});

import {
  createDarkTheme,
  createLightTheme,
  getTheme,
  hasTheme,
  isDarkTheme,
  listThemes,
  oppositeMode,
  registerTheme,
  unregisterTheme
} from "../src/index.js";

describe("theme registry", () => {
  it("resolves built-in themes by name", () => {
    expect(getTheme("dark")).toBe(darkTheme);
    expect(getTheme("light")).toBe(lightTheme);
    expect(getTheme("dewix")).toBe(dewixTheme);
    expect(getTheme("nope")).toBeUndefined();
    expect(listThemes()).toEqual(expect.arrayContaining(["dewix", "light", "dark"]));
  });

  it("registers and unregisters custom themes but protects built-ins", () => {
    const brand = createTheme({ name: "brand", mode: "dark", colors: { primary: "#f43f5e" } });
    registerTheme(brand);
    expect(hasTheme("brand")).toBe(true);
    expect(getTheme("brand")).toBe(brand);
    expect(unregisterTheme("brand")).toBe(true);
    expect(getTheme("brand")).toBeUndefined();
    expect(unregisterTheme("dark")).toBe(false);
    expect(getTheme("dark")).toBe(darkTheme);
  });

  it("creates light/dark themes and mode helpers", () => {
    expect(createDarkTheme({ colors: { primary: "#111111" } }).mode).toBe("dark");
    expect(createLightTheme().mode).toBe("light");
    expect(isDarkTheme(darkTheme)).toBe(true);
    expect(isDarkTheme(lightTheme)).toBe(false);
    expect(oppositeMode("dark")).toBe("light");
  });
});
