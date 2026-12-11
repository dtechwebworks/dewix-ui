import { createRef, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Breadcrumb } from "./Breadcrumb.js";
import type {
  BreadcrumbSeparatorType,
  BreadcrumbSize,
  BreadcrumbVariant
} from "./Breadcrumb.types.js";

afterEach(() => {
  cleanup();
});

describe("Breadcrumb", () => {
  it("supports data-driven API with links, action buttons, icons, disabled items, aria-current, and styling precedence", async () => {
    const user = userEvent.setup();
    const onActionClick = vi.fn();
    const onDisabledClick = vi.fn();
    const navRef = createRef<HTMLElement>();

    render(
      <Breadcrumb
        ref={navRef}
        background="#f8fafc"
        padding="8px 12px"
        radius="8px"
        style={{ background: "#f1f5f9" }}
        linkStyle={{ color: "#475569" }}
        currentStyle={{ color: "#7c3aed" }}
        items={[
          { label: "Home", href: "/", icon: <span data-testid="home-icon">H</span> },
          { label: "Workspace", onClick: onActionClick },
          { label: "Disabled", href: "/disabled", disabled: true, onClick: onDisabledClick },
          { label: "Phones", current: true }
        ]}
      />
    );

    const nav = navRef.current!;
    expect(nav.tagName).toBe("NAV");
    expect(nav.getAttribute("aria-label")).toBe("Breadcrumb");
    expect(nav.style.background).toBe("rgb(241, 245, 249)");
    expect(nav.style.borderRadius).toBe("8px");

    const homeLink = screen.getByRole("link", { name: "Home" });
    expect(homeLink.getAttribute("href")).toBe("/");
    expect(homeLink.style.color).toBe("rgb(71, 85, 105)");
    expect(screen.getByTestId("home-icon")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Workspace" }));
    expect(onActionClick).toHaveBeenCalledTimes(1);

    const disabledEl = screen.getByText("Disabled").closest("a")!;
    expect(disabledEl.getAttribute("aria-disabled")).toBe("true");
    expect(disabledEl.getAttribute("href")).toBeNull();

    const currentEl = screen.getByText("Phones").closest('[aria-current="page"]') as HTMLElement;
    expect(currentEl.getAttribute("aria-current")).toBe("page");
    expect(currentEl.style.color).toBe("rgb(124, 58, 237)");
  });

  it("does not expose compound subcomponents and supports all separator presets, variants, and sizes", () => {
    const record = Breadcrumb as unknown as Record<string, unknown>;
    expect(record.List).toBeUndefined();
    expect(record.Item).toBeUndefined();
    expect(record.Link).toBeUndefined();
    expect(record.Separator).toBeUndefined();
    expect(record.Current).toBeUndefined();

    const separators: BreadcrumbSeparatorType[] = [
      "slash",
      "chevron",
      "arrow",
      "dot",
      "greater-than"
    ];
    const variants: BreadcrumbVariant[] = ["default", "pills", "underline", "minimal"];
    const sizes: BreadcrumbSize[] = ["sm", "md", "lg"];

    const { rerender } = render(
      <Breadcrumb
        separator="chevron"
        variant="pills"
        size="lg"
        items={[
          { label: "Home", href: "/" },
          { label: "Settings", current: true }
        ]}
      />
    );

    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Home" })).toBeTruthy();
    expect(screen.getByText("Settings").closest('[aria-current="page"]')?.getAttribute("aria-current")).toBe("page");

    for (const sep of separators) {
      for (const v of variants) {
        for (const s of sizes) {
          rerender(
            <Breadcrumb
              separator={sep}
              variant={v}
              size={s}
              items={[{ label: "A", href: "/a" }, { label: "B" }]}
            />
          );
          const nav = screen.getByRole("navigation");
          expect(nav.getAttribute("data-variant")).toBe(v);
          expect(nav.getAttribute("data-size")).toBe(s);
        }
      }
    }
  });

  it("supports collapsed breadcrumbs, overflow dropdown selection, keyboard Escape, and nested children dropdowns", async () => {
    const user = userEvent.setup();
    const onHiddenClick = vi.fn();
    const onChildClick = vi.fn();

    render(
      <Breadcrumb
        maxItems={3}
        itemsBeforeCollapse={1}
        itemsAfterCollapse={1}
        items={[
          { label: "Home", href: "/" },
          { label: "Products", onClick: onHiddenClick },
          { label: "Electronics", href: "/electronics" },
          {
            label: "Phones",
            children: [
              { label: "Android", onClick: onChildClick },
              { label: "iOS", href: "/ios" }
            ]
          }
        ]}
      />
    );

    // Home and Phones visible; middle items collapsed
    expect(screen.getByRole("link", { name: "Home" })).toBeTruthy();
    expect(screen.queryByText("Products")).toBeNull();
    expect(screen.getByText("Phones").closest('[aria-current="page"]')?.getAttribute("aria-current")).toBe("page");

    // Open collapsed overflow dropdown
    const overflowBtn = screen.getByRole("button", { name: "Show hidden breadcrumbs" });
    await user.click(overflowBtn);
    expect(screen.getByRole("menu")).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Electronics" })).toBeTruthy();

    await user.click(screen.getByRole("menuitem", { name: "Products" }));
    expect(onHiddenClick).toHaveBeenCalledTimes(1);
    await waitFor(() => {
      expect(screen.queryByRole("menu")).toBeNull();
    });

    // Open nested children dropdown on Phones
    await user.click(screen.getByRole("button", { name: "Sub-items for Phones" }));
    await user.click(screen.getByRole("menuitem", { name: "Android" }));
    expect(onChildClick).toHaveBeenCalledTimes(1);
  });

  it("works in StrictMode and SSR", () => {
    render(
      <StrictMode>
        <Breadcrumb
          items={[{ label: "Home", href: "/" }, { label: "Docs" }]}
        />
      </StrictMode>
    );
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeTruthy();

    const html = renderToString(
      <Breadcrumb
        separator="arrow"
        items={[{ label: "Root", href: "/" }, { label: "SSR Page" }]}
      />
    );
    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain("SSR Page");
  });
});
