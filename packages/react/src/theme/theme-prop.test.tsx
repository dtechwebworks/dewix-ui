import { createTheme, darkTheme, registerTheme, unregisterTheme } from "@dewix/theme";
import { act, cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as UI from "../index.js";
import { Button, ColorModeProvider, Popover, Select, useColorMode } from "../index.js";

afterEach(() => cleanup());

function mockMatchMedia(initialDark: boolean) {
  let dark = initialDark;
  const listeners = new Set<() => void>();
  vi.stubGlobal("matchMedia", (q: string) => ({
    get matches() { return q.includes("dark") ? dark : false; },
    media: q,
    addEventListener: (_: string, l: () => void) => listeners.add(l),
    removeEventListener: (_: string, l: () => void) => listeners.delete(l)
  }));
  return (next: boolean) => { dark = next; listeners.forEach((l) => l()); };
}

describe("theme prop on components", () => {
  it("adds no wrapper without theme and forwards refs", () => {
    const ref = createRef<HTMLButtonElement>();
    const { container } = render(<Button ref={ref}>Plain</Button>);
    expect(container.firstElementChild).toBe(ref.current);
    expect(container.querySelector("[data-dewix-theme]")).toBeNull();
  });

  it("applies a theme object, a theme name and keeps layout neutral", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref} theme={darkTheme}>Dark</Button>);
    const scope = screen.getByText("Dark").closest<HTMLElement>("[data-dewix-theme]")!;
    expect(scope.getAttribute("data-dewix-mode")).toBe("dark");
    expect(scope.style.display).toBe("contents");
    expect(scope.style.getPropertyValue("--dewix-color-background")).toBe(darkTheme.colors.background);
    expect(ref.current).toBe(screen.getByText("Dark").closest("button"));

    cleanup();
    render(<Button theme="light">Light</Button>);
    expect(screen.getByText("Light").closest("[data-dewix-theme]")?.getAttribute("data-dewix-theme")).toBe("light");
  });

  it("resolves custom registered names and warns then falls back for unknown names", () => {
    registerTheme(createTheme({ name: "brand", mode: "dark", colors: { primary: "#f43f5e" } }));
    render(<Button theme="brand">Brand</Button>);
    const scope = screen.getByText("Brand").closest<HTMLElement>("[data-dewix-theme]")!;
    expect(scope.style.getPropertyValue("--dewix-color-primary")).toBe("#f43f5e");
    unregisterTheme("brand");
    cleanup();

    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Button theme="missing">Fallback</Button>);
    expect(warn).toHaveBeenCalled();
    expect(screen.getByText("Fallback").closest("[data-dewix-theme]")?.getAttribute("data-dewix-theme")).toBe("dewix");
    warn.mockRestore();
  });

  it('follows the OS with theme="system" and reacts to changes', () => {
    const setDark = mockMatchMedia(false);
    render(<Button theme="system">Sys</Button>);
    const get = () => screen.getByText("Sys").closest("[data-dewix-theme]")!.getAttribute("data-dewix-mode");
    expect(get()).toBe("light");
    act(() => setDark(true));
    expect(get()).toBe("dark");
    vi.unstubAllGlobals();
  });

  it("themes portaled content of a component through its own theme prop", () => {
    render(
      <Popover
        defaultOpen
        theme="dark"
        trigger={<button type="button">T</button>}
        content={<span data-testid="pop">Hi</span>}
      />
    );
    const portal = screen.getByTestId("pop").closest<HTMLElement>("[data-dewix-portal]");
    expect(portal?.getAttribute("data-dewix-mode")).toBe("dark");
  });

  it("wraps every component export and keeps display names", () => {
    const names = ["Accordion","Autocomplete","Avatar","AvatarGroup","Badge","Breadcrumb","Button","Choice","ColorPicker","Combobox","CommandPalette","ContextMenu","DataTable","DatePicker","Dialog","Drawer","DropdownMenu","FileUpload","Form","Input","MegaMenu","MenuBar","Navbar","NumberInput","OTPInput","Pagination","Popover","Progress","RadioGroup","Rating","Select","Separator","Sidebar","Skeleton","SkeletonGroup","Slider","Spinner","SpinnerOverlay","Stepper","Switch","Tabs","Textarea","TimePicker","Tooltip"];
    for (const n of names) {
      const c = (UI as unknown as Record<string, { displayName?: string }>)[n];
      expect(c, n).toBeTruthy();
      expect(c!.displayName, n).toBe(n);
    }
    expect(Select.displayName).toBe("Select");
  });
});

describe("ColorModeProvider", () => {
  function Probe() {
    const { mode, resolvedMode, toggle, setMode } = useColorMode();
    return (
      <>
        <span data-testid="state">{mode}:{resolvedMode}</span>
        <button onClick={toggle}>toggle</button>
        <button onClick={() => setMode("system")}>sys</button>
      </>
    );
  }

  it("toggles, persists, and syncs the document", () => {
    window.localStorage.clear();
    render(
      <ColorModeProvider defaultMode="light" storageKey="m" syncDocument data-testid="cm">
        <Probe />
      </ColorModeProvider>
    );
    expect(screen.getByTestId("state").textContent).toBe("light:light");
    act(() => screen.getByText("toggle").click());
    expect(screen.getByTestId("state").textContent).toBe("dark:dark");
    expect(screen.getByTestId("cm").getAttribute("data-dewix-mode")).toBe("dark");
    expect(window.localStorage.getItem("m")).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("follows the system preference", () => {
    const setDark = mockMatchMedia(true);
    window.localStorage.clear();
    render(<ColorModeProvider><Probe /></ColorModeProvider>);
    expect(screen.getByTestId("state").textContent).toBe("system:dark");
    act(() => setDark(false));
    expect(screen.getByTestId("state").textContent).toBe("system:light");
    vi.unstubAllGlobals();
  });

  it("throws outside a provider", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow(/ColorModeProvider/);
    err.mockRestore();
  });
});
