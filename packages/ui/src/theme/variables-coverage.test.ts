import { darkTheme, dewixTheme, lightTheme } from "@dewix/theme";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { themeToCssVariables } from "../styles/css-variables.js";

// Optional per-component overrides that intentionally have no theme-level value.
const OPTIONAL = new Set([
  "--dewix-tooltip-dark-bg",
  "--dewix-tooltip-dark-fg",
  "--dewix-tooltip-light-bg",
  "--dewix-tooltip-light-fg"
]);

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return sourceFiles(p);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.|\.types\./.test(name) ? [p] : [];
  });
}

describe("dark mode: theme variable coverage", () => {
  const provided = new Set<string>();
  for (const t of [dewixTheme, lightTheme, darkTheme]) {
    Object.keys(themeToCssVariables(t)).forEach((k) => provided.add(k));
  }
  readFileSync(resolve(process.cwd(), "src/styles/dewix.css"), "utf8")
    .match(/--dewix-[a-z0-9-]+(?=\s*:)/g)
    ?.forEach((k) => provided.add(k));

  it("every --dewix-* variable read by a component is provided by the theme", () => {
    const missing = new Map<string, Set<string>>();
    for (const file of sourceFiles(resolve(process.cwd(), "src/components"))) {
      for (const m of readFileSync(file, "utf8").matchAll(/var\(\s*(--dewix-[a-z0-9-]+)/g)) {
        const name = m[1]!;
        if (!provided.has(name) && !OPTIONAL.has(name)) {
          (missing.get(name) ?? missing.set(name, new Set()).get(name)!).add(file.split("components/")[1]!);
        }
      }
    }
    expect(Object.fromEntries([...missing].map(([k, v]) => [k, [...v]]))).toEqual({});
  });

  it("derived tokens follow the theme (hover surface, danger, shadows)", () => {
    for (const t of [lightTheme, darkTheme]) {
      const v = themeToCssVariables(t);
      expect(v["--dewix-color-danger"]).toBe("var(--dewix-color-error)");
      expect(v["--dewix-color-surface-hover"]).toContain("var(--dewix-color-surface)");
      expect(v["--dewix-shadow-xs"]).toBeTruthy();
      expect(v["--dewix-shadow-xl"]).toBeTruthy();
    }
  });
});
