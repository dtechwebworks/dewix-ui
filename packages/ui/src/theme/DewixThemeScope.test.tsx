import { createTheme, darkTheme, dewixTheme, lightTheme } from "@dewix/theme";
import { act, cleanup, render, screen } from "@testing-library/react";
import { createDewix, createThemeManager } from "dewixjs";
import { DewixProvider } from "react-dewix";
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
});
