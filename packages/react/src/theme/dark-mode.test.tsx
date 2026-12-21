import { darkTheme, dewixTheme, createTheme } from "@dewix/theme";
import { cleanup, render, screen } from "@testing-library/react";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { Popover } from "../components/popover/Popover.js";
import { Tooltip } from "../components/tooltip/Tooltip.js";
import { DewixThemeScope } from "./DewixThemeScope.js";

afterEach(() => {
  cleanup();
});

describe("dark mode: portaled overlays", () => {
  it("re-applies the full scope theme (not a whitelisted subset) inside portaled content", () => {
    render(
      <DewixThemeScope theme={darkTheme}>
        <Popover
          defaultOpen
          trigger={<button type="button">Open</button>}
          content={<span data-testid="inside-popover">Hello</span>}
        />
      </DewixThemeScope>
    );

    const portal = screen
      .getByTestId("inside-popover")
      .closest<HTMLElement>("[data-dewix-portal]");

    expect(portal).not.toBeNull();
    // portal content lives outside the scope element...
    expect(portal!.closest("[data-dewix-theme]:not([data-dewix-portal])")).toBeNull();
    expect(portal!.getAttribute("data-dewix-mode")).toBe("dark");
    expect(portal!.style.colorScheme).toBe("dark");
    expect(portal!.style.display).toBe("contents");
    // ...and still sees every semantic color, including ones the per-component
    // whitelists never copied (success / warning / accent / secondary / error).
    for (const [name, value] of [
      ["--dewix-color-background", darkTheme.colors.background],
      ["--dewix-color-text", darkTheme.colors.text],
      ["--dewix-color-success", darkTheme.colors.success],
      ["--dewix-color-warning", darkTheme.colors.warning],
      ["--dewix-color-accent", darkTheme.colors.accent],
      ["--dewix-color-secondary", darkTheme.colors.secondary],
      ["--dewix-color-error", darkTheme.colors.error]
    ] as const) {
      expect(portal!.style.getPropertyValue(name)).toBe(value);
    }
  });

  it("supports custom dark themes whose name is not 'dark'", () => {
    const midnight = createTheme({
      name: "midnight",
      mode: "dark",
      colors: { primary: "#a78bfa" }
    });

    render(
      <DewixThemeScope theme={midnight}>
        <Tooltip open content={<span data-testid="tip">Tip</span>}>
          <button type="button">Hover</button>
        </Tooltip>
      </DewixThemeScope>
    );

    const portal = screen.getByTestId("tip").closest<HTMLElement>("[data-dewix-portal]");
    expect(portal?.getAttribute("data-dewix-theme")).toBe("midnight");
    expect(portal?.getAttribute("data-dewix-mode")).toBe("dark");
    expect(portal?.style.getPropertyValue("--dewix-color-primary")).toBe("#a78bfa");
  });

  it("follows the nearest scope when scopes are nested", () => {
    render(
      <DewixThemeScope theme={darkTheme}>
        <DewixThemeScope theme={dewixTheme}>
          <Popover
            defaultOpen
            trigger={<button type="button">Open</button>}
            content={<span data-testid="nested">Nested</span>}
          />
        </DewixThemeScope>
      </DewixThemeScope>
    );

    const portal = screen.getByTestId("nested").closest<HTMLElement>("[data-dewix-portal]");
    expect(portal?.getAttribute("data-dewix-mode")).toBe("light");
    expect(portal?.style.getPropertyValue("--dewix-color-background")).toBe(
      dewixTheme.colors.background
    );
  });

  it("adds no wrapper when there is no scope (behaves like FloatingPortal)", () => {
    render(
      <Popover
        defaultOpen
        trigger={<button type="button">Open</button>}
        content={<span data-testid="plain">Plain</span>}
      />
    );
    expect(screen.getByTestId("plain").closest("[data-dewix-portal]")).toBeNull();
  });
});

describe("dark mode: compiled stylesheet", () => {
  let css = "";
  let outDir = "";

  beforeAll(() => {
    // Compile the real entry stylesheet so the Tailwind `@theme` semantics are exercised;
    // jsdom cannot evaluate CSS custom-property inheritance, so assert on the output.
    outDir = mkdtempSync(join(tmpdir(), "dewix-css-"));
    const out = join(outDir, "styles.css");
    execFileSync(
      resolve(process.cwd(), "node_modules/.bin/tailwindcss"),
      ["-i", "src/styles/dewix.css", "-o", out],
      { stdio: "pipe" }
    );
    css = readFileSync(out, "utf8");
    return () => rmSync(outDir, { recursive: true, force: true });
  }, 60_000);

  it("compiles color utilities against --dewix-* so scoped/dark overrides reach them", () => {
    // Before the fix these compiled to var(--color-*), which is frozen at :root.
    expect(css).toMatch(/\.text-text\s*\{\s*color:\s*var\(--dewix-color-text\)/);
    expect(css).toMatch(/\.bg-background\s*\{\s*background-color:\s*var\(--dewix-color-background\)/);
    expect(css).not.toMatch(/var\(--color-(primary|text|background|surface|border|secondary|accent)\b/);
  });

  it("applies the dark palette by theme name, by mode, and by .dark class", () => {
    expect(css).toMatch(
      /\[data-dewix-theme=["']?dark["']?\]\s*,\s*\[data-dewix-mode=["']?dark["']?\]\s*,\s*\.dark\s*\{[^}]*--dewix-color-background:\s*#0f172a/
    );
    expect(css).toMatch(/color-scheme:\s*dark/);
  });
});
