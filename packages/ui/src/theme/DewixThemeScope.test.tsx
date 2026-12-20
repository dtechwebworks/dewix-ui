import { createTheme, darkTheme, dewixTheme, lightTheme } from "@dewix/theme";
import { act, cleanup, render, screen } from "@testing-library/react";
import { createDewix, createThemeManager } from "dewixjs";
import { DewixProvider } from "react-dewix";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../components/button/Button.js";
import { Input } from "../components/input/Input.js";
import { themeToCssVariables } from "../styles/css-variables.js";
import { toDewixThemeDefinition } from "./adapter.js";
import { DewixThemeScope } from "./DewixThemeScope.js";

afterEach(() => {
  cleanup();
});

describe("DewixThemeScope and themeToCssVariables", () => {
  it("generates CSS variables for dewixTheme, lightTheme, darkTheme, custom themes, and ThemeDefinition", () => {
    const dewixVars = themeToCssVariables(dewixTheme);
    expect(dewixVars["--dewix-color-primary"]).toBe("#000000");
    expect(dewixVars["--dewix-color-text"]).toBe("#0f172b");
    expect(dewixVars["--dewix-color-text-muted"]).toBe("#475569");

    const lightVars = themeToCssVariables(lightTheme);
    expect(lightVars["--dewix-color-primary"]).toBe("#2563eb");

    const darkVars = themeToCssVariables(darkTheme);
    expect(darkVars["--dewix-color-primary"]).toBe("#3b82f6");
    expect(darkVars["--dewix-color-background"]).toBe("#0f172a");

    const custom = createTheme({
      name: "crimson",
      colors: { primary: "#be123c" }
    });
    const customVars = themeToCssVariables(custom);
    expect(customVars["--dewix-color-primary"]).toBe("#be123c");

    const coreDef = toDewixThemeDefinition(dewixTheme);
    const coreVars = themeToCssVariables(coreDef);
    expect(coreVars["--dewix-color-primary"]).toBe("#000000");
    expect(coreVars["--dewix-radius-xl"]).toBe("16px");
    expect(coreVars["--dewix-z-modal"]).toBe("1300");
  });

  it("syncs with DewixProvider and updates CSS variables on setTheme, setThemeValue, and updateTheme without touching documentElement", () => {
    const app = createDewix({
      theme: toDewixThemeDefinition(dewixTheme),
      themes: [
        toDewixThemeDefinition(lightTheme),
        toDewixThemeDefinition(darkTheme)
      ]
    });

    render(
      <DewixProvider app={app}>
        <DewixThemeScope data-testid="app-scope">
          <Button>Brand Action</Button>
          <Input label="Email" placeholder="you@example.com" />
        </DewixThemeScope>
      </DewixProvider>
    );

    const scope = screen.getByTestId("app-scope");
    expect(scope.getAttribute("data-dewix-theme")).toBe("dewix");
    expect(scope.style.getPropertyValue("--dewix-color-primary")).toBe("#000000");
    expect(
      document.documentElement.style.getPropertyValue("--dewix-color-primary")
    ).toBe("");

    act(() => {
      app.theme.set("dark");
    });
    expect(scope.getAttribute("data-dewix-theme")).toBe("dark");
    expect(scope.getAttribute("data-dewix-mode")).toBe("dark");
    expect(scope.style.getPropertyValue("--dewix-color-primary")).toBe("#3b82f6");

    act(() => {
      app.theme.setThemeValue("colors.primary", "#7c3aed");
    });
    expect(scope.style.getPropertyValue("--dewix-color-primary")).toBe("#7c3aed");

    act(() => {
      app.theme.updateTheme({ colors: { background: "#111827" } });
    });
    expect(scope.style.getPropertyValue("--dewix-color-background")).toBe(
      "#111827"
    );

    app.destroy();
  });

  it("supports explicit ThemeManager, direct theme prop, and isolated sibling scopes without console errors", () => {
    const standalone = createThemeManager({
      initialTheme: "dewix",
      themes: [toDewixThemeDefinition(dewixTheme), toDewixThemeDefinition(darkTheme)]
    });

    const consoleErrorSpy = vi.spyOn(console, "error");

    try {
      render(
        <div>
          <DewixThemeScope data-testid="direct-dewix" theme={dewixTheme}>
            <Button>Direct DEWIX</Button>
          </DewixThemeScope>
          <DewixThemeScope data-testid="managed-scope" manager={standalone}>
            <Button>Managed</Button>
          </DewixThemeScope>
          <DewixThemeScope data-testid="direct-dark" theme={darkTheme}>
            <Button>Direct Dark</Button>
          </DewixThemeScope>
        </div>
      );

      expect(consoleErrorSpy).not.toHaveBeenCalled();
    } finally {
      consoleErrorSpy.mockRestore();
    }

    const directDewix = screen.getByTestId("direct-dewix");
    const managedScope = screen.getByTestId("managed-scope");
    const directDark = screen.getByTestId("direct-dark");

    expect(directDewix.getAttribute("data-dewix-theme")).toBe("dewix");
    expect(directDewix.style.getPropertyValue("--dewix-color-primary")).toBe(
      "#000000"
    );
    expect(managedScope.style.getPropertyValue("--dewix-color-primary")).toBe(
      "#000000"
    );
    expect(directDark.style.getPropertyValue("--dewix-color-primary")).toBe(
      "#3b82f6"
    );

    act(() => {
      standalone.set("dark");
    });
    expect(managedScope.style.getPropertyValue("--dewix-color-primary")).toBe(
      "#3b82f6"
    );
    // Sibling direct scope stays isolated
    expect(directDewix.style.getPropertyValue("--dewix-color-primary")).toBe(
      "#000000"
    );
  });

  it("falls back to dewixTheme when rendered without DewixProvider, theme, or manager", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <DewixThemeScope data-testid="fallback-scope">
        <Button>Independent</Button>
      </DewixThemeScope>
    );
    spy.mockRestore();

    const scope = screen.getByTestId("fallback-scope");
    expect(scope.getAttribute("data-dewix-theme")).toBe("dewix");
    expect(scope.style.getPropertyValue("--dewix-color-primary")).toBe("#000000");
  });

  it("supports mode='light'/'dark', external state toggle without remount, precedence, nested scopes, and SSR", () => {
    const custom = createTheme({ name: "violet", colors: { primary: "#7c3aed" } });
    let mounts = 0;
    function CounterChild() {
      const [n] = useState(() => {
        mounts += 1;
        return mounts;
      });
      return <span data-testid="mount-count">{n}</span>;
    }

    function ControlledApp() {
      const [mode, setMode] = useState<"light" | "dark">("light");
      return (
        <DewixThemeScope data-testid="mode-scope" mode={mode}>
          <CounterChild />
          <DewixThemeScope data-testid="nested-inherit">
            <span>Inherited</span>
          </DewixThemeScope>
          <DewixThemeScope data-testid="nested-override" mode="dark" theme={custom}>
            <span>Custom wins over mode</span>
          </DewixThemeScope>
          <Button onClick={() => setMode((m) => (m === "light" ? "dark" : "light"))}>
            Toggle
          </Button>
        </DewixThemeScope>
      );
    }

    render(<ControlledApp />);
    const scope = screen.getByTestId("mode-scope");
    const inherited = screen.getByTestId("nested-inherit");
    const overridden = screen.getByTestId("nested-override");

    expect(scope.getAttribute("data-dewix-mode")).toBe("light");
    expect(scope.style.getPropertyValue("--dewix-color-primary")).toBe("#2563eb");
    expect(scope.className).not.toContain("dark");
    expect(inherited.getAttribute("data-dewix-mode")).toBe("light");
    expect(overridden.getAttribute("data-dewix-theme")).toBe("violet");
    expect(overridden.style.getPropertyValue("--dewix-color-primary")).toBe("#7c3aed");

    act(() => {
      screen.getByRole("button", { name: "Toggle" }).click();
    });

    expect(scope.getAttribute("data-dewix-mode")).toBe("dark");
    expect(scope.style.getPropertyValue("--dewix-color-primary")).toBe("#3b82f6");
    expect(scope.className).toContain("dark");
    expect(inherited.getAttribute("data-dewix-mode")).toBe("dark");
    // Child was NOT remounted when toggling mode
    expect(screen.getByTestId("mount-count").textContent).toBe("1");

    const ssrHtml = renderToString(
      <DewixThemeScope mode="dark">
        <Button>SSR Dark</Button>
      </DewixThemeScope>
    );
    expect(ssrHtml).toContain('data-dewix-mode="dark"');
    expect(ssrHtml).toContain("SSR Dark");
  });
});
